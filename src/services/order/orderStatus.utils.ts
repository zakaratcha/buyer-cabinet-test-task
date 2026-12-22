import { formatPositions, pluralize } from '../util/format.utils';
import type { Order, OrderStatusText, OrderSummary } from './order.models';
import { summarizeItems } from './order.utils';

function describeMatching(order: Order, summary: OrderSummary): OrderStatusText {
  const { matchedCount, pendingItems, totalCount } = summary;
  const pending = formatPositions(pendingItems.length);
  const lastItem = pendingItems.length === 1;

  if (order.paymentStatus === 'paid') {
    return {
      title: lastItem ? 'Оплата получена, ищем последнюю позицию' : 'Оплата получена, подбор продолжается',
      description: `Оплаченные товары (${formatPositions(matchedCount)}) отгрузим в указанные сроки. Подбор остальных их не задержит.`,
      next: `Если найдём оставшееся (${pending}), покажем цену и подготовим отдельный счёт.`
    };
  }

  if (order.paymentStatus === 'awaiting') {
    return {
      title: `Подобрали ${matchedCount} из ${formatPositions(totalCount, 'genitive')}`,
      description: `${lastItem ? 'Для одной позиции ещё ищем товар' : `Ещё подбираем: ${pending}`}. Подобранное можно оплатить сейчас, ждать остальное не нужно.`,
      next: 'После оплаты отгрузим подобранные товары. На то, что найдём позже, подготовим отдельный счёт.',
      action: 'Проверьте подобранные товары, скачайте счёт и оплатите его.'
    };
  }

  return {
    title: 'Подбираем товары',
    description: `Готово ${matchedCount} из ${totalCount}. Ищем у поставщиков остальное.`,
    next: 'Подготовим счёт на подобранные товары.'
  };
}

function describeMatched(order: Order, summary: OrderSummary): OrderStatusText {
  const count = summary.unavailableItems.length;
  const missing =
    count === 0
      ? 'Все товары подобраны.'
      : `Для ${formatPositions(count, 'genitive')} товар не нашли, в счёт ${pluralize(count, ['она не входит', 'они не входят', 'они не входят'])}.`;

  if (order.paymentStatus === 'awaiting') {
    return {
      title: 'Подбор завершён, счёт ждёт оплаты',
      description: `${missing} Сумма окончательная.`,
      next: 'После оплаты соберём товары и отгрузим их в указанные сроки.',
      action: 'Проверьте подобранные товары, скачайте счёт и оплатите его.'
    };
  }

  return {
    title: 'Подбор завершён',
    description: missing,
    next: order.paymentStatus === 'paid' ? 'Начнём готовить товары к отгрузке.' : 'Подготовим счёт.'
  };
}

/** Что сейчас с заявкой и что делать покупателю. Зависит от этапа и оплаты, а не от сценария демонстрации. */
export function describeOrder(order: Order): OrderStatusText {
  const summary = summarizeItems(order.items);
  const matched = formatPositions(summary.matchedCount, 'accusative');

  switch (order.stage) {
    case 'received': {
      return {
        title: 'Заявка принята',
        description: `Получили ваш список, в нём ${formatPositions(summary.totalCount)}. Начинаем искать товары у поставщиков.`,
        next: 'Покажем подобранные товары с ценами и сроками и подготовим счёт.'
      };
    }
    case 'matching': {
      return describeMatching(order, summary);
    }
    case 'matched': {
      return describeMatched(order, summary);
    }
    case 'preparing': {
      return {
        title: 'Готовим заказ к отгрузке',
        description: `Оплата получена, собираем ${matched}.`,
        next: 'Отгрузим товары. Срок каждой позиции указан в списке ниже.'
      };
    }
    case 'shipped': {
      return {
        title: 'Заказ отгружен',
        description: `Отгрузили ${matched}. Заявка выполнена.`,
        next: 'Больше шагов нет. Заявка и счёт останутся здесь.'
      };
    }
  }
}
