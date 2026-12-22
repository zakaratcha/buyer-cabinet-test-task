import './OrderStages.scss';

import { cn } from '@bem-react/classname';
import type { CSSProperties, FC } from 'react';

import type { Order, OrderStage, ProcessingStage } from '../../services/order/order.models';
import { getOrderStages } from '../../services/order/orderStages.utils';

const cnOrderStages = cn('OrderStages');

const STAGE_TITLES: Record<ProcessingStage, string> = {
  received: 'Заявка принята',
  matching: 'Подбор',
  preparing: 'Сборка',
  shipping: 'Отгрузка'
};

function getStageStyle({ share }: OrderStage): CSSProperties {
  return { '--stage-share': `${share * 100}%` } as CSSProperties;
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
            style={getStageStyle(stage)}
          >
            <span className={cnOrderStages('Name')}>{STAGE_TITLES[stage.id]}</span>
            <span className={cnOrderStages('Progress')}>{stage.note}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};
