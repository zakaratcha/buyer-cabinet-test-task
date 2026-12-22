import type { OrderData, OrderItemData } from './order.models';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasStrings(value: unknown, keys: readonly string[]): boolean {
  return isRecord(value) && keys.every(key => typeof value[key] === 'string');
}

function isOrderItemData(value: unknown): value is OrderItemData {
  if (!isRecord(value) || !hasStrings(value, ['clientName', 'unit'])) {
    return false;
  }

  if (typeof value.id !== 'number' || typeof value.quantity !== 'number') {
    return false;
  }

  if (value.status === 'pending') {
    return true;
  }

  return (
    value.status === 'matched' &&
    hasStrings(value, ['supplierName', 'supplierSku']) &&
    typeof value.unitPriceKopecks === 'number' &&
    typeof value.lineTotalKopecks === 'number' &&
    (value.shippingEta === null || typeof value.shippingEta === 'string')
  );
}

export function isOrderData(value: unknown): value is OrderData {
  return (
    isRecord(value) &&
    typeof value.number === 'string' &&
    (value.paymentStatus === 'unpaid' || value.paymentStatus === 'paid') &&
    typeof value.totalKopecks === 'number' &&
    hasStrings(value.payer, ['name', 'inn', 'kpp', 'address', 'email', 'note']) &&
    hasStrings(value.invoice, ['number', 'url', 'note']) &&
    Array.isArray(value.items) &&
    value.items.every(isOrderItemData)
  );
}
