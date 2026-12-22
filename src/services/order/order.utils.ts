import type { MatchedItem, OrderItem, OrderItemData, OrderSummary, UnpricedItem } from './order.models';

export function toOrderItem(data: OrderItemData): OrderItem {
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
