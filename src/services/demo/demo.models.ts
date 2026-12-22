import type { MatchingStatus, PaymentStatus, ShippingStatus } from '../order/order.models';

/**
 * `matching` определяет и список товаров:
 * - `notStarted` — ни одного предложения;
 * - `inProgress` — как в учебных данных, 9 из 10;
 * - `done` — оставшееся не нашли.
 */
export type DemoScenario = {
  readonly id: string;
  readonly title: string;
  readonly matching: MatchingStatus;
  readonly paymentStatus: PaymentStatus;
  readonly shipping: ShippingStatus;
};

/** Состояния внутри пути идут по порядку, одно следует из другого. Начало и конец у путей общие. */
export type DemoPath = {
  readonly title: string;
  readonly scenarios: readonly DemoScenario[];
};

const RECEIVED: DemoScenario = {
  id: 'received',
  title: 'Заявка принята',
  matching: 'notStarted',
  paymentStatus: 'notIssued',
  shipping: 'notStarted'
};

/** Совпадает с учебными данными. */
export const DEFAULT_SCENARIO: DemoScenario = {
  id: 'matching',
  title: 'Подобрано 9 из 10',
  matching: 'inProgress',
  paymentStatus: 'awaiting',
  shipping: 'notStarted'
};

const SHIPPED: DemoScenario = {
  id: 'shipped',
  title: 'Заказ отгружен',
  matching: 'done',
  paymentStatus: 'paid',
  shipping: 'shipped'
};

export const DEMO_PATHS: readonly DemoPath[] = [
  {
    title: 'Оплатили, не дожидаясь десятой позиции',
    scenarios: [
      RECEIVED,
      DEFAULT_SCENARIO,
      {
        id: 'matching-paid',
        title: 'Оплачено, одну ищем',
        matching: 'inProgress',
        paymentStatus: 'paid',
        shipping: 'preparing'
      },
      {
        id: 'matching-shipped',
        title: '9 отгружено, одну ищем',
        matching: 'inProgress',
        paymentStatus: 'paid',
        shipping: 'shipped'
      },
      SHIPPED
    ]
  },
  {
    title: 'Другой путь: оплатили после подбора',
    scenarios: [
      RECEIVED,
      DEFAULT_SCENARIO,
      {
        id: 'matched',
        title: 'Подбор завершён',
        matching: 'done',
        paymentStatus: 'awaiting',
        shipping: 'notStarted'
      },
      {
        id: 'preparing',
        title: 'Оплачено, собираем',
        matching: 'done',
        paymentStatus: 'paid',
        shipping: 'preparing'
      },
      SHIPPED
    ]
  }
];

export const DEMO_SCENARIOS: readonly DemoScenario[] = [...new Set(DEMO_PATHS.flatMap(path => path.scenarios))];
