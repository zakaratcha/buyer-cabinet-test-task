import type {
  MatchedItem,
  MatchingStatus,
  Order,
  OrderData,
  OrderItem,
  OrderItemData,
  OrderSummary,
  PaymentStatus,
  UnpricedItem
} from './order.models';

function toOrderItem(data: OrderItemData): OrderItem {
  const { id, clientName, quantity, unit, supplierName, supplierSku, unitPriceKopecks, lineTotalKopecks } = data;
  const base = { id, clientName, quantity, unit };

  if (
    data.status === 'pending' ||
    supplierName === null ||
    supplierSku === null ||
    unitPriceKopecks === null ||
    lineTotalKopecks === null
  ) {
    return { ...base, status: 'pending' };
  }

  return {
    ...base,
    status: 'matched',
    offer: {
      name: supplierName,
      sku: supplierSku,
      unitPriceKopecks,
      lineTotalKopecks,
      shippingEta: data.shippingEta ?? undefined
    }
  };
}

export function summarizeItems(items: readonly OrderItem[]): OrderSummary {
  const matched = items.filter((item): item is MatchedItem => item.status === 'matched');
  const unpriced = items.filter((item): item is UnpricedItem => item.status !== 'matched');

  return {
    matchedCount: matched.length,
    pendingItems: unpriced.filter(item => item.status === 'pending'),
    unavailableItems: unpriced.filter(item => item.status === 'unavailable'),
    totalCount: items.length,
    totalKopecks: matched.reduce((sum, item) => sum + item.offer.lineTotalKopecks, 0)
  };
}

function getMatchingStatus({ matchedCount, pendingItems }: OrderSummary): MatchingStatus {
  if (pendingItems.length === 0) {
    return 'done';
  }

  return matchedCount > 0 ? 'inProgress' : 'notStarted';
}

const PAYMENT_STATUSES: Record<OrderData['paymentStatus'], PaymentStatus> = {
  unpaid: 'awaiting',
  paid: 'paid'
};

/** Переводит данные учётной системы в заявку для покупателя. Отгрузки в учебных данных нет. */
export function toOrder(data: OrderData): Order {
  const items = data.items.map(toOrderItem);
  const itemIds = items.filter(item => item.status === 'matched').map(item => item.id);
  const issued = itemIds.length > 0;

  return {
    number: data.number,
    matching: getMatchingStatus(summarizeItems(items)),
    paymentStatus: issued ? PAYMENT_STATUSES[data.paymentStatus] : 'notIssued',
    shipping: 'notStarted',
    payer: data.payer,
    invoice: issued ? { ...data.invoice, totalKopecks: data.totalKopecks, itemIds } : undefined,
    items
  };
}
