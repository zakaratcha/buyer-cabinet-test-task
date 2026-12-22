import { formatPositions } from '../util/format.utils';
import type { Order, OrderStage, OrderSummary } from './order.models';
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

/**
 * Шкала обработки. Товары одной заявки движутся порознь, поэтому полоса этапа показывает долю позиций, которые его прошли.
 * Ненайденные позиции дальше подбора не идут, и сборка с отгрузкой считаются без них.
 */
export function getOrderStages(order: Order): readonly OrderStage[] {
  const { invoice, matching, shipping } = order;
  const summary = summarizeItems(order.items);
  const received = formatPositions(summary.totalCount);
  const invoiceCount = invoice?.itemIds.length ?? 0;
  const expectedCount = summary.totalCount - summary.unavailableItems.length;
  const invoiceShare = expectedCount === 0 ? 0 : invoiceCount / expectedCount;

  const shipped = {
    progress: 'done',
    share: invoiceShare,
    note: invoiceCount < expectedCount ? `${invoiceCount} из ${expectedCount}` : formatPositions(invoiceCount)
  } as const;
  // Товары на этапе, но ещё не прошли его: закрашиваем половину их доли.
  const preparing = {
    progress: 'current',
    share: invoiceShare / 2,
    note: `Сейчас: ${formatPositions(invoiceCount)}`
  } as const;

  return [
    matching === 'notStarted'
      ? { id: 'received', progress: 'current', share: 1, note: `Сейчас: ${received}` }
      : { id: 'received', progress: 'done', share: 1, note: received },
    getMatchingStage(order, summary),
    { id: 'preparing', ...{ notStarted: UPCOMING, preparing, shipped }[shipping] },
    { id: 'shipping', ...(shipping === 'shipped' ? shipped : UPCOMING) }
  ];
}
