import type { Order, OrderStage, StageProgress } from './order.models';
import { summarizeItems } from './order.utils';

function getMatchedProgress({ matching, shipping }: Order): StageProgress {
  if (matching !== 'done') {
    return 'upcoming';
  }

  return shipping === 'notStarted' ? 'current' : 'done';
}

/** Шкала обработки. Во время подбора часть товаров может уже собираться или быть отгружена, тогда активны два этапа. */
export function getOrderStages(order: Order): readonly OrderStage[] {
  const { matching, shipping, items, invoice } = order;
  const split = matching === 'inProgress' && shipping !== 'notStarted';
  const pendingCount = split ? summarizeItems(items).pendingItems.length : undefined;
  const invoiceCount = split ? invoice?.itemIds.length : undefined;

  const matchingProgress: Record<Order['matching'], StageProgress> = {
    notStarted: 'upcoming',
    inProgress: 'current',
    done: 'done'
  };
  const preparingProgress: Record<Order['shipping'], StageProgress> = {
    notStarted: 'upcoming',
    preparing: 'current',
    shipped: 'done'
  };

  return [
    { id: 'received', progress: matching === 'notStarted' ? 'current' : 'done' },
    { id: 'matching', progress: matchingProgress[matching], itemCount: pendingCount },
    { id: 'matched', progress: getMatchedProgress(order) },
    { id: 'preparing', progress: preparingProgress[shipping], itemCount: invoiceCount },
    {
      id: 'shipped',
      progress: shipping === 'shipped' ? 'done' : 'upcoming',
      itemCount: shipping === 'shipped' ? invoiceCount : undefined
    }
  ];
}
