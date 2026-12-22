/** Прототип читает статический файл. С настоящим API поменяются этот адрес и преобразование в `order.utils.ts`. */
const ORDER_URL = '/materials/order.json';

export async function fetchOrder(signal: AbortSignal): Promise<unknown> {
  const response = await fetch(ORDER_URL, { signal });
  if (!response.ok) {
    throw new Error(`Не удалось получить заявку: HTTP ${response.status}`);
  }

  return response.json();
}
