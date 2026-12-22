import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import rawOrder from '../../../public/materials/order.json';
import { applyScenario, findScenario } from '../../services/demo/demo.utils';
import type { OrderData } from '../../services/order/order.models';
import { toOrder } from '../../services/order/order.utils';
import { OrderStages } from './OrderStages';

function render(scenarioId: string): string {
  const order = applyScenario(toOrder(rawOrder as OrderData), findScenario(scenarioId));

  return renderToStaticMarkup(createElement(OrderStages, { order }));
}

describe('текущий этап для программ чтения с экрана', () => {
  it('один активный этап отмечен как текущий шаг', () => {
    expect(render('matching').match(/aria-current="step"/g)).toHaveLength(1);
  });

  it('при двух активных этапах остаются только подписи', () => {
    const html = render('matching-paid');

    expect(html).not.toContain('aria-current');
    expect(html.match(/Сейчас/g)).toHaveLength(2);
  });
});
