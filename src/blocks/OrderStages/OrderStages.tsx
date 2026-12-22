import './OrderStages.scss';

import { cn } from '@bem-react/classname';
import type { FC } from 'react';

import { PROCESSING_STAGES, type ProcessingStage } from '../../services/order/order.models';

const cnOrderStages = cn('OrderStages');

const STAGE_TITLES: Record<ProcessingStage, string> = {
  received: 'Заявка принята',
  matching: 'Подбираем товары',
  matched: 'Подбор завершён',
  preparing: 'Готовим к отгрузке',
  shipped: 'Отгружено'
};

type StageProgress = 'done' | 'current' | 'upcoming';

const PROGRESS_TITLES: Record<StageProgress, string> = {
  done: 'Пройдено',
  current: 'Сейчас',
  upcoming: 'Впереди'
};

function getProgress(index: number, currentIndex: number): StageProgress {
  const lastStage = currentIndex === PROCESSING_STAGES.length - 1;
  if (index < currentIndex || (lastStage && index === currentIndex)) {
    return 'done';
  }

  return index === currentIndex ? 'current' : 'upcoming';
}

type OrderStagesProps = {
  readonly current: ProcessingStage;
};

export const OrderStages: FC<OrderStagesProps> = ({ current }) => {
  const currentIndex = PROCESSING_STAGES.indexOf(current);

  return (
    <section aria-labelledby='stages-title' className={cnOrderStages()}>
      <h2 className={cnOrderStages('Title')} id='stages-title'>
        Обработка заявки
      </h2>
      <ol className={cnOrderStages('List')}>
        {PROCESSING_STAGES.map((stage, index) => {
          const progress = getProgress(index, currentIndex);

          return (
            <li
              aria-current={index === currentIndex ? 'step' : undefined}
              className={cnOrderStages('Stage', { [progress]: true })}
              key={stage}
            >
              <span className={cnOrderStages('Name')}>{STAGE_TITLES[stage]}</span>
              <span className={cnOrderStages('Progress')}>{PROGRESS_TITLES[progress]}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
