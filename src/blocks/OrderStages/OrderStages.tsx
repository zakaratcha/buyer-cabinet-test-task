import './OrderStages.scss';

import { cn } from '@bem-react/classname';
import type { FC } from 'react';

import type { Order, OrderStage, ProcessingStage, StageProgress } from '../../services/order/order.models';
import { getOrderStages } from '../../services/order/orderStages.utils';
import { formatPositions } from '../../services/util/format.utils';

const cnOrderStages = cn('OrderStages');

const STAGE_TITLES: Record<ProcessingStage, string> = {
  received: 'Заявка принята',
  matching: 'Подбираем товары',
  matched: 'Подбор завершён',
  preparing: 'Готовим к отгрузке',
  shipped: 'Отгружено'
};

const PROGRESS_TITLES: Record<StageProgress, string> = {
  done: 'Пройдено',
  current: 'Сейчас',
  upcoming: 'Впереди'
};

function getProgressText({ progress, itemCount }: OrderStage): string {
  const title = PROGRESS_TITLES[progress];

  return itemCount === undefined || progress === 'upcoming' ? title : `${title}: ${formatPositions(itemCount)}`;
}

type OrderStagesProps = {
  readonly order: Order;
};

export const OrderStages: FC<OrderStagesProps> = ({ order }) => {
  const stages = getOrderStages(order);
  // `aria-current` допустим только у одного элемента набора. Параллельные этапы различаются подписью «Сейчас».
  const single = stages.filter(stage => stage.progress === 'current').length === 1;

  return (
    <section aria-labelledby='stages-title' className={cnOrderStages()}>
      <h2 className={cnOrderStages('Title')} id='stages-title'>
        Обработка заявки
      </h2>
      <ol className={cnOrderStages('List')}>
        {stages.map(stage => (
          <li
            aria-current={single && stage.progress === 'current' ? 'step' : undefined}
            className={cnOrderStages('Stage', { [stage.progress]: true })}
            key={stage.id}
          >
            <span className={cnOrderStages('Name')}>{STAGE_TITLES[stage.id]}</span>
            <span className={cnOrderStages('Progress')}>{getProgressText(stage)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};
