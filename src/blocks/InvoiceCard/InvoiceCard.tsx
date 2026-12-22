import './InvoiceCard.scss';

import { cn } from '@bem-react/classname';
import type { FC } from 'react';

import type { Invoice, InvoiceStatus } from '../../services/order/order.models';
import { formatMoney, formatPositions } from '../../services/util/format.utils';
import { Button } from '../Button/Button';

const cnInvoiceCard = cn('InvoiceCard');

const STATUS_TITLES: Record<InvoiceStatus, string> = {
  awaiting: 'Ожидает оплаты',
  preparing: 'Оплачен',
  shipped: 'Оплачен'
};

type InvoiceCardProps = {
  readonly title: string;
  /** Нет значения — счёт ещё не выставлен. */
  readonly invoice?: Invoice;
  readonly totalCount: number;
  readonly pendingCount: number;
};

export const InvoiceCard: FC<InvoiceCardProps> = ({ title, invoice, totalCount, pendingCount }) => {
  const titleId = `invoice-${invoice?.number ?? 'none'}`;

  return (
    <section aria-labelledby={titleId} className={cnInvoiceCard()}>
      <div className={cnInvoiceCard('Header')}>
        <h2 className={cnInvoiceCard('Title')} id={titleId}>
          {title}
        </h2>
        <span className={cnInvoiceCard('Status', invoice && { [invoice.status]: true })}>
          {invoice === undefined ? 'Счёта пока нет' : STATUS_TITLES[invoice.status]}
        </span>
      </div>
      {invoice === undefined ? (
        <p className={cnInvoiceCard('Basis')}>
          Сумма появится, когда подберём товары. Тогда же здесь можно будет скачать счёт.
        </p>
      ) : (
        <>
          <p className={cnInvoiceCard('Total')}>{formatMoney(invoice.totalKopecks)}</p>
          <p className={cnInvoiceCard('Basis')}>
            Счёт {invoice.number} на {formatPositions(invoice.itemIds.length, 'accusative')} из {totalCount}
          </p>
          {pendingCount > 0 && (
            <p className={cnInvoiceCard('Pending')}>
              Итог по заявке может вырасти: {formatPositions(pendingCount)} ещё без цены. Сумма этого счёта не
              изменится.
            </p>
          )}
          <Button
            className={cnInvoiceCard('Download')}
            download={`Счёт ${invoice.number}.pdf`}
            href={invoice.url}
            secondary={invoice.status !== 'awaiting'}
          >
            Скачать счёт, PDF
          </Button>
          <p className={cnInvoiceCard('Note')}>{invoice.note}</p>
        </>
      )}
    </section>
  );
};
