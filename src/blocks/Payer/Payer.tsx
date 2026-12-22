import './Payer.scss';

import { cn } from '@bem-react/classname';
import type { FC } from 'react';

import type { Payer as PayerData } from '../../services/order/order.models';

const cnPayer = cn('Payer');

type PayerProps = {
  readonly payer: PayerData;
};

export const Payer: FC<PayerProps> = ({ payer }) => {
  const fields = [
    { title: 'Организация', value: payer.name },
    { title: 'ИНН', value: payer.inn },
    { title: 'КПП', value: payer.kpp },
    { title: 'Адрес', value: payer.address },
    { title: 'Почта', value: payer.email }
  ];

  return (
    <section aria-labelledby='payer-title' className={cnPayer()}>
      <h2 className={cnPayer('Title')} id='payer-title'>
        Покупатель и плательщик
      </h2>
      <p className={cnPayer('Note')}>На эти реквизиты выставляется счёт. {payer.note}</p>
      <dl className={cnPayer('Fields')}>
        {fields.map(({ title, value }) => (
          <div key={title}>
            <dt className={cnPayer('Name')}>{title}</dt>
            <dd className={cnPayer('Value')}>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
