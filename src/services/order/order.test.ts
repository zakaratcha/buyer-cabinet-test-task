import { describe, expect, it } from 'vitest';

import rawOrder from '../../../public/materials/order.json';
import { DEFAULT_SCENARIO, DEMO_SCENARIOS } from '../demo/demo.models';
import { applyScenario, findScenario, getScenarioFromSearch, getScenarioSearch } from '../demo/demo.utils';
import type { OrderData } from './order.models';
import { isOrderData } from './order.typeguards';
import { summarizeItems } from './order.utils';
import { describeOrder } from './orderStatus.utils';

function getData(): OrderData {
  const data: unknown = rawOrder;
  if (!isOrderData(data)) {
    throw new Error('order.json не прошёл проверку формата');
  }

  return data;
}

describe('учебные данные', () => {
  it('сумма строки равна цене, умноженной на количество', () => {
    for (const item of getData().items) {
      if (item.unitPriceKopecks !== null) {
        expect(item.lineTotalKopecks).toBe(item.quantity * item.unitPriceKopecks);
      }
    }
  });

  it('итог по 9 подобранным позициям равен 131 786 ₽', () => {
    const summary = summarizeItems(applyScenario(getData(), DEFAULT_SCENARIO).items);

    expect(summary.totalKopecks).toBe(13_178_600);
    expect(summary.totalKopecks).toBe(getData().totalKopecks);
    expect(summary.matchedCount).toBe(9);
    expect(summary.pendingItems.map(item => item.id)).toEqual([10]);
  });

  it('позиция без цены у подобранного товара не проходит проверку формата', () => {
    const [first, ...rest] = getData().items;

    expect(isOrderData({ ...getData(), items: [{ ...first, unitPriceKopecks: null }, ...rest] })).toBe(false);
  });
});

describe('сценарии демонстрации', () => {
  it('до подбора нет ни одной цены', () => {
    const summary = summarizeItems(applyScenario(getData(), findScenario('received')).items);

    expect(summary.matchedCount).toBe(0);
    expect(summary.pendingItems).toHaveLength(10);
  });

  it('после завершения подбора позиций в ожидании нет, а итог прежний', () => {
    const summary = summarizeItems(applyScenario(getData(), findScenario('matched')).items);

    expect(summary.pendingItems).toHaveLength(0);
    expect(summary.unavailableItems.map(item => item.id)).toEqual([10]);
    expect(summary.totalKopecks).toBe(13_178_600);
  });

  it.each(DEMO_SCENARIOS)('$id: действие требуется, только когда счёт ждёт оплаты', scenario => {
    const status = describeOrder(applyScenario(getData(), scenario));

    expect(status.action !== undefined).toBe(scenario.paymentStatus === 'awaiting');
  });

  it.each(DEMO_SCENARIOS)('$id: восстанавливается из адреса', scenario => {
    expect(getScenarioFromSearch(getScenarioSearch(scenario))).toBe(scenario);
  });

  it('неизвестное состояние в адресе открывает основное', () => {
    expect(getScenarioFromSearch('?state=unknown')).toBe(DEFAULT_SCENARIO);
  });
});
