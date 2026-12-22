import './OrderPayment.scss';

import { cn } from '@bem-react/classname';
import type { FC } from 'react';

import type { Order, PaymentStatus } from '../../services/order/order.models';
import { summarizeItems } from '../../services/order/order.utils';
import { formatMoney, formatPositions } from '../../services/util/format.utils';
import { Button } from '../Button/Button';

const cnOrderPayment = cn('OrderPayment');

const STATUS_TITLES: Record<PaymentStatus, string> = {
  notIssued: 'Счёт готовится',
  awaiting: 'Ожидает оплаты',
  paid: 'Оплачен'
};

type OrderPaymentProps = {
  readonly order: Order;
};

export const OrderPayment: FC<OrderPaymentProps> = ({ order }) => {
  const { invoice, paymentStatus } = order;
  const { matchedCount, pendingItems, totalCount, totalKopecks } = summarizeItems(order.items);
  const issued = paymentStatus !== 'notIssued';

  return (
    <section aria-labelledby='payment-title' className={cnOrderPayment()}>
      <div className={cnOrderPayment('Header')}>
        <h2 className={cnOrderPayment('Title')} id='payment-title'>
          Оплата
        </h2>
        <span className={cnOrderPayment('Status', { [paymentStatus]: true })}>{STATUS_TITLES[paymentStatus]}</span>
      </div>
      {issued && (
        <>
          <p className={cnOrderPayment('Total')}>{formatMoney(totalKopecks)}</p>
          <p className={cnOrderPayment('Basis')}>
            Счёт {invoice.number} на {formatPositions(matchedCount, 'accusative')} из {totalCount}
          </p>
          {pendingItems.length > 0 && (
            <p className={cnOrderPayment('Pending')}>
              Итог по заявке может вырасти: {formatPositions(pendingItems.length)} ещё без цены. Сумма этого счёта не
              изменится.
            </p>
          )}
          <Button className={cnOrderPayment('Download')} download={`Счёт ${invoice.number}.pdf`} href={invoice.url}>
            Скачать счёт, PDF
          </Button>
          <p className={cnOrderPayment('Note')}>{invoice.note}</p>
        </>
      )}
      {!issued && (
        <p className={cnOrderPayment('Basis')}>
          Сумма появится, когда подберём товары. Тогда же здесь можно будет скачать счёт.
        </p>
      )}
    </section>
  );
};
