import { formatPositions, pluralize } from '../util/format.utils';
import type { Invoice, Order, OrderStatusText, OrderSummary } from './order.models';
import { summarizeItems } from './order.utils';

const PAY_ACTION = 'Проверьте подобранные товары, скачайте счёт и оплатите его.';
const PAY_NEXT_ACTION = 'Проверьте новое предложение, скачайте второй счёт и оплатите его.';

function describePending(count: number): string {
  return count === 1 ? 'Для одной позиции ещё ищем товар.' : `Ещё подбираем ${formatPositions(count, 'accusative')}.`;
}

function describeMatching(order: Order, summary: OrderSummary): OrderStatusText {
  const { matchedCount, pendingItems, totalCount } = summary;
  const invoice = order.invoices.at(-1);
  const invoiced = formatPositions(invoice?.itemIds.length ?? 0, 'accusative');
  const pending = describePending(pendingItems.length);
  const next = 'Если найдём товар, покажем цену и подготовим отдельный счёт. Если не найдём, сообщим здесь.';

  if (invoice?.status === 'shipped') {
    return {
      title: `Отгрузили ${invoiced}, подбор продолжается`,
      description: `Все оплаченные товары отгружены. ${pending}`,
      next
    };
  }

  if (invoice?.status === 'preparing') {
    return {
      title: `Оплата получена, собираем ${invoiced}`,
      description: `Отгрузим их в указанные сроки. ${pending} Оплаченные товары этого не ждут.`,
      next
    };
  }

  if (invoice?.status === 'awaiting') {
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

/** Всё найдено, но часть товаров — позже остальных: на них выставлен ещё один счёт. */
function describeNextInvoice(invoice: Invoice, missing: string): OrderStatusText {
  const invoiced = formatPositions(invoice.itemIds.length, 'accusative');

  return {
    title: 'Нашли оставшийся товар, второй счёт ждёт оплаты',
    description: `Выставили отдельный счёт на ${invoiced}. Первый счёт оплачен и не изменился. ${missing}`,
    next: 'После оплаты соберём и отгрузим новый товар. На этом заявка будет выполнена.',
    action: PAY_NEXT_ACTION
  };
}

function describeMatched(order: Order, summary: OrderSummary): OrderStatusText {
  const { invoices } = order;
  const missingCount = summary.unavailableItems.length;
  const missing = describeMissing(missingCount);
  const awaiting = invoices.find(invoice => invoice.status === 'awaiting');
  const invoicedCount = invoices.reduce((count, invoice) => count + invoice.itemIds.length, 0);

  if (awaiting !== undefined) {
    return invoices.length > 1
      ? describeNextInvoice(awaiting, missing)
      : {
          title: 'Подбор завершён, счёт ждёт оплаты',
          description: `${missing} Сумма окончательная.`,
          next: 'После оплаты соберём товары и отгрузим их в указанные сроки.',
          action: PAY_ACTION
        };
  }

  const preparing = invoices.filter(invoice => invoice.status === 'preparing');
  if (preparing.length > 0) {
    const count = preparing.reduce((sum, invoice) => sum + invoice.itemIds.length, 0);

    return {
      title: 'Готовим заказ к отгрузке',
      description: `Оплата получена, собираем ${formatPositions(count, 'accusative')}. ${missing}`,
      next: 'Отгрузим товары. Срок каждой позиции указан в списке ниже.'
    };
  }

  if (invoices.length > 0) {
    return {
      title: 'Заказ отгружен',
      description: `Отгрузили ${formatPositions(invoicedCount, 'accusative')}. ${missing} Заявка выполнена.`,
      next: missingCount > 0 ? describeMissingAction(missingCount) : 'Больше шагов нет. Заявка и счета останутся здесь.'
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
