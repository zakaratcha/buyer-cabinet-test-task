/** Позиция в том виде, в каком её отдаёт учётная система. */
export type OrderItemData = {
  readonly id: number;
  readonly clientName: string;
  readonly supplierName: string | null;
  readonly supplierSku: string | null;
  readonly quantity: number;
  readonly unit: string;
  readonly unitPriceKopecks: number | null;
  readonly lineTotalKopecks: number | null;
  readonly shippingEta: string | null;
  readonly status: 'matched' | 'pending';
};

export type Payer = {
  readonly name: string;
  readonly inn: string;
  readonly kpp: string;
  readonly address: string;
  readonly email: string;
  readonly note: string;
};

export type InvoiceData = {
  readonly number: string;
  readonly url: string;
  readonly note: string;
};

export type OrderData = {
  readonly number: string;
  readonly paymentStatus: 'unpaid' | 'paid';
  readonly totalKopecks: number;
  readonly payer: Payer;
  readonly invoice: InvoiceData;
  readonly items: readonly OrderItemData[];
};

/**
 * Оплата и отгрузка идут по счёту. Собирать начинаем только после оплаты, поэтому `preparing` и `shipped` означают
 * оплаченный счёт, а сочетание «отгружен, но не оплачен» записать нельзя.
 */
export type InvoiceStatus = 'awaiting' | 'preparing' | 'shipped';

/** Счёт хранит свою сумму и состав: если в заявке что-то изменится, выставленный счёт останется прежним. */
export type Invoice = InvoiceData & {
  readonly status: InvoiceStatus;
  readonly totalKopecks: number;
  readonly itemIds: readonly number[];
};

/** Предложение поставщика: у подобранной позиции известны и товар, и цена. */
export type Offer = {
  readonly name: string;
  readonly sku: string;
  readonly unitPriceKopecks: number;
  readonly lineTotalKopecks: number;
  readonly shippingEta?: string;
  readonly note?: string;
};

type OrderItemBase = {
  readonly id: number;
  readonly clientName: string;
  readonly quantity: number;
  readonly unit: string;
};

export type MatchedItem = OrderItemBase & { readonly status: 'matched'; readonly offer: Offer };

/** Цены нет в типе, поэтому показать её нулём нельзя. */
export type UnpricedItem = OrderItemBase & { readonly status: 'pending' | 'unavailable' };

export type OrderItem = MatchedItem | UnpricedItem;

export type MatchingStatus = 'notStarted' | 'inProgress' | 'done';

export type Order = {
  readonly number: string;
  readonly matching: MatchingStatus;
  readonly payer: Payer;
  /** Подобранное можно оплатить сразу. На то, что нашли позже, выставляется следующий счёт. */
  readonly invoices: readonly Invoice[];
  readonly items: readonly OrderItem[];
};

export type ProcessingStage = 'received' | 'matching' | 'preparing' | 'shipping';

export type StageProgress = 'done' | 'current' | 'upcoming';

export type OrderStage = {
  readonly id: ProcessingStage;
  readonly progress: StageProgress;
  /** Какая доля позиций прошла этап, от 0 до 1. У следующего этапа она не больше, чем у предыдущего. */
  readonly share: number;
  readonly note: string;
};

export type OrderSummary = {
  readonly matchedCount: number;
  readonly pendingItems: readonly UnpricedItem[];
  readonly unavailableItems: readonly UnpricedItem[];
  readonly totalCount: number;
  readonly totalKopecks: number;
};

export type OrderStatusText = {
  readonly title: string;
  readonly description: string;
  readonly next: string;
  /** Нет значения — от покупателя ничего не требуется. */
  readonly action?: string;
};
