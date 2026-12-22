import type { InvoiceStatus, Offer } from '../order/order.models';

/**
 * Что с подбором:
 * - `notStarted` — ни одного предложения;
 * - `pending` — как в учебных данных, 9 из 10;
 * - `unavailable` — десятую не нашли;
 * - `found` — десятую нашли, на неё есть отдельный счёт.
 */
export type DemoMatching = 'notStarted' | 'pending' | 'unavailable' | 'found';

export type DemoScenario = {
  readonly id: string;
  readonly title: string;
  readonly matching: DemoMatching;
  /** Статусы выставленных счетов по порядку: сначала учебный, затем счёт на десятую позицию. */
  readonly invoices: readonly InvoiceStatus[];
};

/** Состояния внутри пути идут по порядку, одно следует из другого. Начало у путей общее. */
export type DemoPath = {
  readonly title: string;
  readonly scenarios: readonly DemoScenario[];
};

/** Цены на десятую позицию в учебных данных нет. Эта придумана для демонстрации и подписана на странице. */
export const DEMO_OFFER: Offer = {
  name: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
  sku: 'DEMO-010',
  unitPriceKopecks: 145_000,
  lineTotalKopecks: 580_000,
  shippingEta: '5-7 рабочих дней после оплаты',
  note: 'Цена условная, для демонстрации'
};

export const DEMO_INVOICE = {
  number: 'DEMO-853933-2',
  url: '/demo/invoice-demo-2.pdf',
  note: 'Учебный счёт с условной ценой. Не для реальных платежей.'
};

const RECEIVED: DemoScenario = {
  id: 'received',
  title: 'Заявка принята',
  matching: 'notStarted',
  invoices: []
};

/** Совпадает с учебными данными. */
export const DEFAULT_SCENARIO: DemoScenario = {
  id: 'matching',
  title: 'Подобрано 9 из 10',
  matching: 'pending',
  invoices: ['awaiting']
};

export const DEMO_PATHS: readonly DemoPath[] = [
  {
    title: 'Оплатили сразу, десятую нашли позже',
    scenarios: [
      RECEIVED,
      DEFAULT_SCENARIO,
      { id: 'matching-paid', title: 'Оплачено, одну ищем', matching: 'pending', invoices: ['preparing'] },
      { id: 'matching-shipped', title: '9 отгружено, одну ищем', matching: 'pending', invoices: ['shipped'] },
      { id: 'found', title: 'Десятую нашли, второй счёт', matching: 'found', invoices: ['shipped', 'awaiting'] },
      { id: 'completed', title: 'Отгружены все 10', matching: 'found', invoices: ['shipped', 'shipped'] }
    ]
  },
  {
    title: 'Другой путь: десятую не нашли',
    scenarios: [
      RECEIVED,
      DEFAULT_SCENARIO,
      { id: 'matched', title: 'Не нашли, ждём оплату', matching: 'unavailable', invoices: ['awaiting'] },
      { id: 'preparing', title: 'Оплачено, собираем', matching: 'unavailable', invoices: ['preparing'] },
      { id: 'shipped', title: '9 отгружено, заявка закрыта', matching: 'unavailable', invoices: ['shipped'] }
    ]
  }
];

export const DEMO_SCENARIOS: readonly DemoScenario[] = [...new Set(DEMO_PATHS.flatMap(path => path.scenarios))];
