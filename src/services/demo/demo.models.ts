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

/** Состояния внутри пути идут по порядку, одно следует из другого. */
export type DemoPath = {
  readonly title: string;
  readonly scenarios: readonly DemoScenario[];
};

export const DEFAULT_SCENARIO: DemoScenario = {
  id: 'matching',
  title: 'Подобрано 9 из 10, счёт ждёт оплаты',
  matching: 'inProgress',
  paymentStatus: 'awaiting',
  shipping: 'notStarted'
};

export const DEMO_PATHS: readonly DemoPath[] = [
  {
    title: 'Счёт оплатили сразу, не дожидаясь десятой позиции',
    scenarios: [
      {
        id: 'received',
        title: 'Заявка принята, подбор не начат',
        matching: 'notStarted',
        paymentStatus: 'notIssued',
        shipping: 'notStarted'
      },
      DEFAULT_SCENARIO,
      {
        id: 'matching-paid',
        title: 'Счёт оплачен: 9 собираем, одну ищем',
        matching: 'inProgress',
        paymentStatus: 'paid',
        shipping: 'preparing'
      },
      {
        id: 'matching-shipped',
        title: 'Оплаченное отгрузили, одну ещё ищем',
        matching: 'inProgress',
        paymentStatus: 'paid',
        shipping: 'shipped'
      },
      {
        id: 'shipped',
        title: 'Подбор завершён, заказ отгружен',
        matching: 'done',
        paymentStatus: 'paid',
        shipping: 'shipped'
      }
    ]
  },
  {
    title: 'Счёт оплатили после завершения подбора',
    scenarios: [
      {
        id: 'matched',
        title: 'Подбор завершён, счёт ждёт оплаты',
        matching: 'done',
        paymentStatus: 'awaiting',
        shipping: 'notStarted'
      },
      {
        id: 'preparing',
        title: 'Оплачено, готовим к отгрузке',
        matching: 'done',
        paymentStatus: 'paid',
        shipping: 'preparing'
      }
    ]
  }
];

export const DEMO_SCENARIOS: readonly DemoScenario[] = DEMO_PATHS.flatMap(path => path.scenarios);
