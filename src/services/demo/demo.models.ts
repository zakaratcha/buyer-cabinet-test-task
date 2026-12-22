import type { PaymentStatus, ProcessingStage } from '../order/order.models';

/**
 * Что показать в списке товаров:
 * - `none` — подбор ещё не начат;
 * - `current` — как в учебных данных, 9 из 10;
 * - `closed` — подбор закончен, неподобранное не нашли.
 */
export type DemoMatching = 'none' | 'current' | 'closed';

export type DemoScenario = {
  readonly id: string;
  readonly title: string;
  readonly stage: ProcessingStage;
  readonly paymentStatus: PaymentStatus;
  readonly matching: DemoMatching;
};

export const DEFAULT_SCENARIO: DemoScenario = {
  id: 'matching',
  title: 'Подобрано 9 из 10, счёт ждёт оплаты',
  stage: 'matching',
  paymentStatus: 'awaiting',
  matching: 'current'
};

export const DEMO_SCENARIOS: readonly DemoScenario[] = [
  {
    id: 'received',
    title: 'Заявка принята, подбор не начат',
    stage: 'received',
    paymentStatus: 'notIssued',
    matching: 'none'
  },
  DEFAULT_SCENARIO,
  {
    id: 'matching-paid',
    title: 'Счёт оплачен, подбор продолжается',
    stage: 'matching',
    paymentStatus: 'paid',
    matching: 'current'
  },
  {
    id: 'matched',
    title: 'Подбор завершён, счёт ждёт оплаты',
    stage: 'matched',
    paymentStatus: 'awaiting',
    matching: 'closed'
  },
  {
    id: 'preparing',
    title: 'Оплачено, готовим к отгрузке',
    stage: 'preparing',
    paymentStatus: 'paid',
    matching: 'closed'
  },
  {
    id: 'shipped',
    title: 'Заказ отгружен',
    stage: 'shipped',
    paymentStatus: 'paid',
    matching: 'closed'
  }
];
