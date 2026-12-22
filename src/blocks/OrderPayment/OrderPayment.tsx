import './OrderPayment.scss';

import { cn } from '@bem-react/classname';
import type { FC } from 'react';

import type { Order } from '../../services/order/order.models';
import { summarizeItems } from '../../services/order/order.utils';
import { InvoiceCard } from '../InvoiceCard/InvoiceCard';

const cnOrderPayment = cn('OrderPayment');

type OrderPaymentProps = {
  readonly order: Order;
};

export const OrderPayment: FC<OrderPaymentProps> = ({ order: { invoices, items } }) => {
  const { pendingItems, totalCount } = summarizeItems(items);
  const cards = invoices.map((invoice, index) => ({
    invoice,
    title: invoices.length > 1 ? `Оплата, счёт ${index + 1}` : 'Оплата'
  }));
  // Сначала то, что нужно оплатить.
  const sorted = cards.toSorted(
    (a, b) => Number(b.invoice.status === 'awaiting') - Number(a.invoice.status === 'awaiting')
  );

  return (
    <div className={cnOrderPayment()}>
      {sorted.length === 0 && <InvoiceCard pendingCount={0} title='Оплата' totalCount={totalCount} />}
      {sorted.map(({ invoice, title }) => (
        <InvoiceCard
          invoice={invoice}
          key={invoice.number}
          pendingCount={pendingItems.length}
          title={title}
          totalCount={totalCount}
        />
      ))}
    </div>
  );
};
