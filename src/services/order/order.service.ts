import { fetchOrder } from './order.client';
import type { OrderData } from './order.models';
import { isOrderData } from './order.typeguards';

export async function loadOrder(signal: AbortSignal): Promise<OrderData> {
  const data = await fetchOrder(signal);
  if (!isOrderData(data)) {
    throw new Error('Заявка пришла в неизвестном формате');
  }

  return data;
}
