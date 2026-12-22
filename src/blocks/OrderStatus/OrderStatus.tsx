import './OrderStatus.scss';

import { cn } from '@bem-react/classname';
import type { FC } from 'react';

import type { Order } from '../../services/order/order.models';
import { describeOrder } from '../../services/order/orderStatus.utils';
import { SUPPLIER } from '../../services/supplier/supplier.models';

const cnOrderStatus = cn('OrderStatus');

type OrderStatusProps = {
  readonly order: Order;
};

export const OrderStatus: FC<OrderStatusProps> = ({ order }) => {
  const { title, description, next, action } = describeOrder(order);

  return (
    <section className={cnOrderStatus()}>
      <h1 className={cnOrderStatus('Number')}>Заявка № {order.number}</h1>
      <div aria-live='polite'>
        <h2 className={cnOrderStatus('Title')}>{title}</h2>
        <p className={cnOrderStatus('Description')}>{description}</p>
        <dl className={cnOrderStatus('Steps')}>
          <div className={cnOrderStatus('Step', { active: action !== undefined })}>
            <dt className={cnOrderStatus('StepTitle')}>Что нужно от вас</dt>
            <dd className={cnOrderStatus('StepText')}>{action ?? 'Сейчас ничего.'}</dd>
            {action !== undefined && (
              <dd className={cnOrderStatus('Contact')}>
                Товар не подходит? Не оплачивайте счёт, напишите менеджеру:{' '}
                <a className={cnOrderStatus('Link')} href={`mailto:${SUPPLIER.managerEmail}`}>
                  {SUPPLIER.managerEmail}
                </a>{' '}
                (учебный адрес).
              </dd>
            )}
          </div>
          <div className={cnOrderStatus('Step')}>
            <dt className={cnOrderStatus('StepTitle')}>Что будет дальше</dt>
            <dd className={cnOrderStatus('StepText')}>{next}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
};
