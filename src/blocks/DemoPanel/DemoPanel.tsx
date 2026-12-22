import './DemoPanel.scss';

import { cn } from '@bem-react/classname';
import { type ChangeEvent, type FC, useCallback } from 'react';

import { DEMO_PATHS, type DemoScenario } from '../../services/demo/demo.models';
import { findScenario, getPathOptions, getSiblingScenario } from '../../services/demo/demo.utils';

const cnDemoPanel = cn('DemoPanel');

type DemoPanelProps = {
  readonly scenario: DemoScenario;
  onChange(scenario: DemoScenario): void;
};

export const DemoPanel: FC<DemoPanelProps> = ({ scenario, onChange }) => {
  const previous = getSiblingScenario(scenario.id, -1);
  const next = getSiblingScenario(scenario.id, 1);

  const handleSelect = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      onChange(findScenario(event.currentTarget.value));
    },
    [onChange]
  );

  const handlePrevious = useCallback(() => {
    if (previous !== undefined) {
      onChange(previous);
    }
  }, [onChange, previous]);

  const handleNext = useCallback(() => {
    if (next !== undefined) {
      onChange(next);
    }
  }, [onChange, next]);

  return (
    <aside aria-label='Управление прототипом' className={cnDemoPanel()}>
      <div className={cnDemoPanel('Inner')}>
        <label className={cnDemoPanel('Label')} htmlFor='demo-scenario'>
          Прототип: посмотрите заявку в разных состояниях
        </label>
        <div className={cnDemoPanel('Controls')}>
          <button
            aria-label='Предыдущее состояние'
            className={cnDemoPanel('Step')}
            disabled={previous === undefined}
            onClick={handlePrevious}
            type='button'
          >
            ←
          </button>
          <select className={cnDemoPanel('Select')} id='demo-scenario' onChange={handleSelect} value={scenario.id}>
            {DEMO_PATHS.map(path => (
              <optgroup key={path.title} label={path.title}>
                {getPathOptions(path).map(({ scenario: { id, title }, position }) => (
                  <option key={id} value={id}>
                    {position}. {title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <button
            aria-label='Следующее состояние'
            className={cnDemoPanel('Step')}
            disabled={next === undefined}
            onClick={handleNext}
            type='button'
          >
            →
          </button>
        </div>
      </div>
    </aside>
  );
};
