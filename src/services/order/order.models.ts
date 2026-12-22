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

export type Invoice = {
  readonly number: string;
  readonly url: string;
  readonly note: string;
};

export type OrderData = {
  readonly number: string;
  readonly totalKopecks: number;
  readonly payer: Payer;
  readonly invoice: Invoice;
  readonly items: readonly OrderItemData[];
};

/** Предложение поставщика: у подобранной позиции известны и товар, и цена. */
export type Offer = {
  readonly name: string;
  readonly sku: string;
  readonly unitPriceKopecks: number;
  readonly lineTotalKopecks: number;
  readonly shippingEta?: string;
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

/** Этапы обработки заявки по порядку. Оплата сюда не входит. */
export const PROCESSING_STAGES = ['received', 'matching', 'matched', 'preparing', 'shipped'] as const;

export type ProcessingStage = (typeof PROCESSING_STAGES)[number];

export type PaymentStatus = 'notIssued' | 'awaiting' | 'paid';

export type Order = {
  readonly number: string;
  readonly stage: ProcessingStage;
  readonly paymentStatus: PaymentStatus;
  readonly payer: Payer;
  readonly invoice: Invoice;
  readonly items: readonly OrderItem[];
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
