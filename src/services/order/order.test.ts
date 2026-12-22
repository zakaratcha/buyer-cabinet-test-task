import { describe, expect, it } from 'vitest';

import rawOrder from '../../../public/materials/order.json';
import { DEFAULT_SCENARIO, DEMO_PATHS, DEMO_SCENARIOS } from '../demo/demo.models';
import {
  applyScenario,
  findScenario,
  getPathOptions,
  getScenarioFromSearch,
  getScenarioSearch,
  getSiblingScenario
} from '../demo/demo.utils';
import type { Order, OrderData } from './order.models';
import { isOrderData } from './order.typeguards';
import { summarizeItems, toOrder } from './order.utils';
import { getOrderStages } from './orderStages.utils';
import { describeOrder } from './orderStatus.utils';

const PAYMENT_ORDER = ['notIssued', 'awaiting', 'paid'];

function getData(): OrderData {
  const data: unknown = rawOrder;
  if (!isOrderData(data)) {
    throw new Error('order.json не прошёл проверку формата');
  }

  return data;
}

function getOrder(scenarioId: string): Order {
  return applyScenario(toOrder(getData()), findScenario(scenarioId));
}

function getStages(scenarioId: string): readonly string[] {
  return getOrderStages(getOrder(scenarioId)).map(({ share, note }) =>
    `${Math.round(share * 100)}% ${note}`.replaceAll('\u00A0', ' ')
  );
}

describe('учебные данные', () => {
  it('сумма строки равна цене, умноженной на количество', () => {
    for (const item of getData().items) {
      if (item.unitPriceKopecks !== null) {
        expect(item.lineTotalKopecks).toBe(item.quantity * item.unitPriceKopecks);
      }
    }
  });

  it('итог по 9 подобранным позициям равен 131 786 ₽ и сумме счёта', () => {
    const order = toOrder(getData());
    const summary = summarizeItems(order.items);

    expect(summary.totalKopecks).toBe(13_178_600);
    expect(order.invoice?.totalKopecks).toBe(13_178_600);
    expect(order.invoice?.itemIds).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(summary.pendingItems.map(item => item.id)).toEqual([10]);
  });

  it('основное состояние совпадает с учебными данными', () => {
    expect(getOrder(DEFAULT_SCENARIO.id)).toEqual(toOrder(getData()));
  });

  it('пока ничего не подобрано, счёта нет', () => {
    const data = getData();
    const order = toOrder({ ...data, items: data.items.filter(item => item.status === 'pending') });

    expect(order.invoice).toBeUndefined();
    expect(order.paymentStatus).toBe('notIssued');
  });

  it('ссылка на счёт ведёт на PDF из папки public', () => {
    const files = Object.keys(import.meta.glob('/public/materials/*.pdf'));

    expect(files).toContain(`/public${getData().invoice.url}`);
  });

  it('подобранная позиция без цены не проходит проверку формата', () => {
    const [first, ...rest] = getData().items;

    expect(isOrderData({ ...getData(), items: [{ ...first, unitPriceKopecks: null }, ...rest] })).toBe(false);
  });
});

describe('сценарии демонстрации', () => {
  it('до подбора нет ни цен, ни счёта', () => {
    const order = getOrder('received');

    expect(summarizeItems(order.items).matchedCount).toBe(0);
    expect(order.invoice).toBeUndefined();
  });

  it('после завершения подбора позиций в ожидании нет, а итог прежний', () => {
    const summary = summarizeItems(getOrder('matched').items);

    expect(summary.pendingItems).toHaveLength(0);
    expect(summary.unavailableItems.map(item => item.id)).toEqual([10]);
    expect(summary.totalKopecks).toBe(13_178_600);
  });

  it.each(DEMO_PATHS)('$title: оплата не откатывается назад', ({ scenarios }) => {
    const steps = scenarios.map(scenario => PAYMENT_ORDER.indexOf(scenario.paymentStatus));

    expect(steps).toEqual(steps.toSorted((a, b) => a - b));
  });

  it('второй путь продолжает общее начало и приходит к общему концу', () => {
    expect(getSiblingScenario('matched', -1)).toBe(DEFAULT_SCENARIO);
    expect(getSiblingScenario('preparing', 1)?.id).toBe('shipped');
    expect(getSiblingScenario('received', -1)).toBeUndefined();
    expect(getSiblingScenario('shipped', 1)).toBeUndefined();
  });

  it('каждое состояние есть в списке один раз, номер взят из полного пути', () => {
    const options = DEMO_PATHS.map(path =>
      getPathOptions(path).map(({ scenario, position }) => `${position} ${scenario.id}`)
    );

    expect(options).toEqual([
      ['1 received', '2 matching', '3 matching-paid', '4 matching-shipped', '5 shipped'],
      ['3 matched', '4 preparing']
    ]);
  });

  it.each(DEMO_SCENARIOS)('$id: действие требуется, только когда счёт ждёт оплаты', scenario => {
    expect(describeOrder(getOrder(scenario.id)).action !== undefined).toBe(scenario.paymentStatus === 'awaiting');
  });

  it.each(DEMO_SCENARIOS)('$id: восстанавливается из адреса', scenario => {
    expect(getScenarioFromSearch(getScenarioSearch(scenario))).toBe(scenario);
  });

  it('неизвестное состояние в адресе открывает основное', () => {
    expect(getScenarioFromSearch('?state=unknown')).toBe(DEFAULT_SCENARIO);
  });
});

describe('шкала обработки', () => {
  it.each([
    ['received', ['100% Сейчас: 10 позиций', '0% Впереди', '0% Впереди', '0% Впереди']],
    ['matching', ['100% 10 позиций', '90% Сейчас: 9 из 10, одну ищем', '0% Впереди', '0% Впереди']],
    ['matching-paid', ['100% 10 позиций', '90% Сейчас: 9 из 10, одну ищем', '45% Сейчас: 9 позиций', '0% Впереди']],
    ['matching-shipped', ['100% 10 позиций', '90% Сейчас: 9 из 10, одну ищем', '90% 9 из 10', '90% 9 из 10']],
    ['matched', ['100% 10 позиций', '100% Нашли 9 из 10', '0% Впереди', '0% Впереди']],
    ['preparing', ['100% 10 позиций', '100% Нашли 9 из 10', '50% Сейчас: 9 позиций', '0% Впереди']],
    ['shipped', ['100% 10 позиций', '100% Нашли 9 из 10', '100% 9 позиций', '100% 9 позиций']]
  ])('%s', (id, expected) => {
    expect(getStages(id)).toEqual(expected);
  });

  it.each(DEMO_SCENARIOS)('$id: следующий этап заполнен не больше предыдущего', ({ id }) => {
    const shares = getOrderStages(getOrder(id)).map(({ share }) => share);

    expect(shares).toEqual(shares.toSorted((a, b) => b - a));
  });
});
