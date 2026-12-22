import './OrderItems.scss';

import { cn } from '@bem-react/classname';
import type { FC } from 'react';

import type { MatchingStatus, Offer, Order, UnpricedItem } from '../../services/order/order.models';
import { summarizeItems } from '../../services/order/order.utils';
import { formatMoney, formatPositions, formatProductName, formatShippingEta } from '../../services/util/format.utils';

const cnOrderItems = cn('OrderItems');

type UnpricedState = 'queued' | UnpricedItem['status'];

const UNPRICED_TEXTS: Record<UnpricedState, { readonly title: string; readonly text?: string }> = {
  queued: { title: 'Ждёт подбора' },
  pending: { title: 'Подбираем товар', text: 'Цена и срок появятся, когда найдём подходящий вариант' },
  unavailable: {
    title: 'Не удалось подобрать',
    text: 'В счёт не входит. Можно купить отдельно или заказать новой заявкой'
  }
};

function getUnpricedState(item: UnpricedItem, matching: MatchingStatus): UnpricedState {
  return matching === 'notStarted' ? 'queued' : item.status;
}

function getShippingText(offer: Offer, shipped: boolean): string {
  if (shipped) {
    return 'Отгружено';
  }

  return offer.shippingEta === undefined ? 'Уточняем' : formatShippingEta(offer.shippingEta);
}

function describeTotal({ invoices, items }: Order): string {
  const { pendingItems } = summarizeItems(items);
  if (pendingItems.length > 0) {
    return `Это ещё не итог всей заявки: ${formatPositions(pendingItems.length)} в подборе. Если найдём товар, сумма вырастет.`;
  }

  const sums = invoices.length > 1 ? ` Счета: ${invoices.map(i => formatMoney(i.totalKopecks)).join(' + ')}.` : '';

  return `Подбор завершён, сумма окончательная.${sums}`;
}

type OrderItemsProps = {
  readonly order: Order;
};

/** Роли указаны явно: на телефоне строки становятся карточками, и без ролей браузер перестаёт считать их таблицей. */
export const OrderItems: FC<OrderItemsProps> = ({ order }) => {
  const { invoices, items, matching } = order;
  const shippedIds = new Set(invoices.filter(({ status }) => status === 'shipped').flatMap(({ itemIds }) => itemIds));
  const { matchedCount, totalCount, totalKopecks } = summarizeItems(items);

  return (
    <section aria-labelledby='items-title' className={cnOrderItems()}>
      <div className={cnOrderItems('Header')}>
        <h2 className={cnOrderItems('Title')} id='items-title'>
          Товары
        </h2>
        <span className={cnOrderItems('Count')}>
          {matching === 'notStarted'
            ? 'Цены и сроки появятся, когда подберём товары'
            : `Подобрано ${matchedCount} из ${totalCount}`}
        </span>
      </div>
      <table aria-labelledby='items-title' className={cnOrderItems('Table')} role='table'>
        <thead className={cnOrderItems('Head')} role='rowgroup'>
          <tr role='row'>
            <th className={cnOrderItems('HeadCell')} role='columnheader' scope='col'>
              №
            </th>
            <th className={cnOrderItems('HeadCell')} role='columnheader' scope='col'>
              Вы просили
            </th>
            <th className={cnOrderItems('HeadCell')} role='columnheader' scope='col'>
              Предлагаем
            </th>
            <th className={cnOrderItems('HeadCell', { number: true })} role='columnheader' scope='col'>
              Кол-во
            </th>
            <th className={cnOrderItems('HeadCell', { number: true })} role='columnheader' scope='col'>
              Цена
            </th>
            <th className={cnOrderItems('HeadCell', { number: true })} role='columnheader' scope='col'>
              Сумма
            </th>
            <th className={cnOrderItems('HeadCell')} role='columnheader' scope='col'>
              Отгрузка
            </th>
          </tr>
        </thead>
        <tbody className={cnOrderItems('Body')} role='rowgroup'>
          {items.map(item => (
            <tr
              className={cnOrderItems('Row', {
                [item.status]: true,
                highlighted: item.status === 'pending' && matchedCount > 0
              })}
              key={item.id}
              role='row'
            >
              <td className={cnOrderItems('Cell', { id: true })} role='cell'>
                {item.id}
              </td>
              <th className={cnOrderItems('Cell', { request: true })} role='rowheader' scope='row'>
                <span className={cnOrderItems('Label')}>Вы просили</span>
                {formatProductName(item.clientName)}
              </th>
              <td className={cnOrderItems('Cell', { offer: true })} role='cell'>
                <span className={cnOrderItems('Label')}>Предлагаем</span>
                {item.status === 'matched' ? (
                  <>
                    <span className={cnOrderItems('Offer')}>{formatProductName(item.offer.name)}</span>
                    <span className={cnOrderItems('Hint')}>Артикул {item.offer.sku}</span>
                    {item.offer.note !== undefined && (
                      <span className={cnOrderItems('OfferNote')}>{item.offer.note}</span>
                    )}
                  </>
                ) : (
                  <span className={cnOrderItems('Unpriced', { [getUnpricedState(item, matching)]: true })}>
                    {UNPRICED_TEXTS[getUnpricedState(item, matching)].title}
                  </span>
                )}
              </td>
              <td className={cnOrderItems('Cell', { number: true, quantity: true })} role='cell'>
                <span className={cnOrderItems('Label')}>Кол-во</span>
                {item.quantity}&nbsp;{item.unit}
              </td>
              {item.status === 'matched' ? (
                <>
                  <td className={cnOrderItems('Cell', { number: true, price: true })} role='cell'>
                    <span className={cnOrderItems('Label')}>Цена</span>
                    {formatMoney(item.offer.unitPriceKopecks)}
                  </td>
                  <td className={cnOrderItems('Cell', { number: true, sum: true })} role='cell'>
                    <span className={cnOrderItems('Label')}>Сумма</span>
                    {formatMoney(item.offer.lineTotalKopecks)}
                  </td>
                  <td className={cnOrderItems('Cell', { shipping: true })} role='cell'>
                    <span className={cnOrderItems('Label')}>Отгрузка</span>
                    {getShippingText(item.offer, shippedIds.has(item.id))}
                  </td>
                </>
              ) : (
                <td className={cnOrderItems('Cell', { explanation: true })} colSpan={3} role='cell'>
                  {UNPRICED_TEXTS[getUnpricedState(item, matching)].text}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {matchedCount > 0 && (
        <div className={cnOrderItems('Footer')}>
          <p className={cnOrderItems('Explanation')}>{describeTotal(order)}</p>
          <p className={cnOrderItems('Total')}>
            <span className={cnOrderItems('TotalLabel')}>Итого за {formatPositions(matchedCount, 'accusative')}</span>
            <strong className={cnOrderItems('TotalValue')}>{formatMoney(totalKopecks)}</strong>
          </p>
        </div>
      )}
    </section>
  );
};
