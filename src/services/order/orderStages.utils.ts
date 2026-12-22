import { formatPositions } from '../util/format.utils';
import type { InvoiceStatus, Order, OrderStage, OrderSummary } from './order.models';
import { summarizeItems } from './order.utils';

const UPCOMING = { progress: 'upcoming', share: 0, note: 'Впереди' } as const;

function getMatchingStage({ matching }: Order, summary: OrderSummary): OrderStage {
  const { matchedCount, pendingItems, totalCount } = summary;

  if (matching === 'notStarted') {
    return { id: 'matching', ...UPCOMING };
  }

  if (matching === 'done') {
    return { id: 'matching', progress: 'done', share: 1, note: `Нашли ${matchedCount} из ${totalCount}` };
  }

  const pending = pendingItems.length === 1 ? 'одну ищем' : `ищем ещё ${pendingItems.length}`;

  return {
    id: 'matching',
    progress: 'current',
    share: matchedCount / totalCount,
    note: `Сейчас: ${matchedCount} из ${totalCount}, ${pending}`
  };
}

function countItems(order: Order, status: InvoiceStatus): number {
  return order.invoices
    .filter(invoice => invoice.status === status)
    .reduce((count, invoice) => count + invoice.itemIds.length, 0);
}

/**
 * Шкала обработки. Товары одной заявки движутся порознь, поэтому полоса этапа показывает долю позиций, которые его прошли.
 * Ненайденные позиции дальше подбора не идут, и сборка с отгрузкой считаются без них.
 */
export function getOrderStages(order: Order): readonly OrderStage[] {
  const summary = summarizeItems(order.items);
  const received = formatPositions(summary.totalCount);
  const expectedCount = summary.totalCount - summary.unavailableItems.length;
  const preparingCount = countItems(order, 'preparing');
  const shippedCount = countItems(order, 'shipped');

  const shipped: Omit<OrderStage, 'id'> =
    shippedCount === 0
      ? UPCOMING
      : {
          progress: 'done',
          share: shippedCount / expectedCount,
          note: shippedCount < expectedCount ? `${shippedCount} из ${expectedCount}` : formatPositions(shippedCount)
        };
  // Товары на этапе, но ещё не прошли его: закрашиваем половину их доли.
  const preparing: Omit<OrderStage, 'id'> =
    preparingCount === 0
      ? shipped
      : {
          progress: 'current',
          share: (shippedCount + preparingCount / 2) / expectedCount,
          note: `Сейчас: ${formatPositions(preparingCount)}`
        };

  return [
    order.matching === 'notStarted'
      ? { id: 'received', progress: 'current', share: 1, note: `Сейчас: ${received}` }
      : { id: 'received', progress: 'done', share: 1, note: received },
    getMatchingStage(order, summary),
    { id: 'preparing', ...preparing },
    { id: 'shipping', ...shipped }
  ];
}
