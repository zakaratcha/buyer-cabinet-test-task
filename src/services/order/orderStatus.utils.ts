import { formatPositions, pluralize } from '../util/format.utils';
import type { Order, OrderStatusText, OrderSummary } from './order.models';
import { summarizeItems } from './order.utils';

const PAY_ACTION = 'Проверьте подобранные товары, скачайте счёт и оплатите его.';

function describePending(count: number): string {
  return count === 1 ? 'Для одной позиции ещё ищем товар.' : `Ещё подбираем ${formatPositions(count, 'accusative')}.`;
}

function describeMatching(order: Order, summary: OrderSummary): OrderStatusText {
  const { matchedCount, pendingItems, totalCount } = summary;
  const invoiced = formatPositions(order.invoice?.itemIds.length ?? 0, 'accusative');
  const pending = describePending(pendingItems.length);
  const next = 'Если найдём товар, покажем цену и подготовим отдельный счёт. Если не найдём, сообщим здесь.';

  if (order.shipping === 'shipped') {
    return {
      title: `Отгрузили ${invoiced}, подбор продолжается`,
      description: `Все оплаченные товары отгружены. ${pending}`,
      next
    };
  }

  if (order.paymentStatus === 'paid') {
    return {
      title: `Оплата получена, собираем ${invoiced}`,
      description: `Отгрузим их в указанные сроки. ${pending} Оплаченные товары этого не ждут.`,
      next
    };
  }

  if (order.paymentStatus === 'awaiting') {
    return {
      title: `Подобрали ${matchedCount} из ${formatPositions(totalCount, 'genitive')}`,
      description: `${pending} Подобранное можно оплатить сейчас, ждать остальное не нужно.`,
      next: 'После оплаты отгрузим подобранные товары. На то, что найдём позже, подготовим отдельный счёт.',
      action: PAY_ACTION
    };
  }

  return {
    title: 'Подбираем товары',
    description: `Готово ${matchedCount} из ${totalCount}. Ищем у поставщиков остальное.`,
    next: 'Подготовим счёт на подобранные товары.'
  };
}

function describeMissing(count: number): string {
  if (count === 0) {
    return 'Все товары подобраны.';
  }

  return `Для ${formatPositions(count, 'genitive')} товар не нашли, в счёт ${pluralize(count, ['она не входит', 'они не входят', 'они не входят'])}.`;
}

/** Чтобы ненайденная позиция не оставалась тупиком. */
function describeMissingAction(count: number): string {
  const missing = pluralize(count, ['Недостающий товар', 'Недостающие товары', 'Недостающие товары']);

  return `${missing} можно купить отдельно или заказать новой заявкой.`;
}

function describeMatched(order: Order, summary: OrderSummary): OrderStatusText {
  const invoiced = formatPositions(order.invoice?.itemIds.length ?? 0, 'accusative');
  const missingCount = summary.unavailableItems.length;
  const missing = describeMissing(missingCount);

  if (order.shipping === 'shipped') {
    return {
      title: 'Заказ отгружен',
      description: `Отгрузили ${invoiced}. ${missing} Заявка выполнена.`,
      next: missingCount > 0 ? describeMissingAction(missingCount) : 'Больше шагов нет. Заявка и счёт останутся здесь.'
    };
  }

  if (order.paymentStatus === 'paid') {
    return {
      title: 'Готовим заказ к отгрузке',
      description: `Оплата получена, собираем ${invoiced}. ${missing}`,
      next: 'Отгрузим товары. Срок каждой позиции указан в списке ниже.'
    };
  }

  if (order.paymentStatus === 'awaiting') {
    return {
      title: 'Подбор завершён, счёт ждёт оплаты',
      description: `${missing} Сумма окончательная.`,
      next: 'После оплаты соберём товары и отгрузим их в указанные сроки.',
      action: PAY_ACTION
    };
  }

  return { title: 'Подбор завершён', description: missing, next: 'Подготовим счёт.' };
}

/** Что сейчас с заявкой и что делать покупателю. Зависит от данных заявки, а не от сценария демонстрации. */
export function describeOrder(order: Order): OrderStatusText {
  const summary = summarizeItems(order.items);

  switch (order.matching) {
    case 'notStarted': {
      return {
        title: 'Заявка принята',
        description: `Получили ваш список, в нём ${formatPositions(summary.totalCount)}. Начинаем искать товары у поставщиков.`,
        next: 'Покажем подобранные товары с ценами и сроками и подготовим счёт.'
      };
    }
    case 'inProgress': {
      return describeMatching(order, summary);
    }
    case 'done': {
      return describeMatched(order, summary);
    }
  }
}
