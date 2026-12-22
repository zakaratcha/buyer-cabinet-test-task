import { fetchOrder } from './order.client';
import type { Order } from './order.models';
import { isOrderData } from './order.typeguards';
import { toOrder } from './order.utils';

export async function loadOrder(signal: AbortSignal): Promise<Order> {
  const data = await fetchOrder(signal);
  if (!isOrderData(data)) {
    throw new Error('Заявка пришла в неизвестном формате');
  }

  return toOrder(data);
}
