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

const INVOICE_ORDER = ['awaiting', 'preparing', 'shipped'];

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
    expect(order.invoices[0]?.totalKopecks).toBe(13_178_600);
    expect(order.invoices[0]?.itemIds).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(summary.pendingItems.map(item => item.id)).toEqual([10]);
  });

  it('основное состояние совпадает с учебными данными', () => {
    expect(getOrder(DEFAULT_SCENARIO.id)).toEqual(toOrder(getData()));
  });

  it('пока ничего не подобрано, счёта нет', () => {
    const data = getData();
    const order = toOrder({ ...data, items: data.items.filter(item => item.status === 'pending') });

    expect(order.invoices).toEqual([]);
  });

  it('ссылки на счета ведут на PDF из папки public', () => {
    const files = Object.keys(import.meta.glob('/public/**/*.pdf'));

    for (const { url } of getOrder('found').invoices) {
      expect(files).toContain(`/public${url}`);
    }
  });

  it('оплаченный счёт из данных сразу в сборке', () => {
    expect(toOrder({ ...getData(), paymentStatus: 'paid' }).invoices[0]?.status).toBe('preparing');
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
    expect(order.invoices).toEqual([]);
  });

  it('после завершения подбора позиций в ожидании нет, а итог прежний', () => {
    const summary = summarizeItems(getOrder('matched').items);

    expect(summary.pendingItems).toHaveLength(0);
    expect(summary.unavailableItems.map(item => item.id)).toEqual([10]);
    expect(summary.totalKopecks).toBe(13_178_600);
  });

  it('найденная позиция увеличивает итог, но не меняет первый счёт', () => {
    const { invoices, items } = getOrder('found');
    const added = items.find(item => item.id === 10);

    expect(invoices.map(({ totalKopecks, itemIds }) => [totalKopecks, itemIds.length])).toEqual([
      [13_178_600, 9],
      [580_000, 1]
    ]);
    expect(summarizeItems(items).totalKopecks).toBe(13_758_600);
    expect(added?.status === 'matched' && added.offer.unitPriceKopecks * added.quantity).toBe(580_000);
  });

  it.each(DEMO_PATHS)('$title: счета не откатываются назад', ({ scenarios }) => {
    for (const index of [0, 1]) {
      const steps = scenarios.map(({ invoices }) => INVOICE_ORDER.indexOf(invoices[index] ?? ''));

      expect(steps).toEqual(steps.toSorted((a, b) => a - b));
    }
  });

  it('стрелки ведут по своему пути в обе стороны', () => {
    expect(getSiblingScenario('matched', -1)).toBe(DEFAULT_SCENARIO);
    expect(getSiblingScenario('shipped', -1)?.id).toBe('preparing');
    expect(getSiblingScenario('completed', -1)?.id).toBe('found');
    expect(getSiblingScenario('received', -1)).toBeUndefined();
    expect(getSiblingScenario('shipped', 1)).toBeUndefined();
    expect(getSiblingScenario('completed', 1)).toBeUndefined();
  });

  it('каждое состояние есть в списке один раз, номер взят из полного пути', () => {
    const options = DEMO_PATHS.map(path =>
      getPathOptions(path).map(({ scenario, position }) => `${position} ${scenario.id}`)
    );

    expect(options).toEqual([
      ['1 received', '2 matching', '3 matching-paid', '4 matching-shipped', '5 found', '6 completed'],
      ['3 matched', '4 preparing', '5 shipped']
    ]);
  });

  it.each(DEMO_SCENARIOS)('$id: действие требуется, только когда счёт ждёт оплаты', scenario => {
    expect(describeOrder(getOrder(scenario.id)).action !== undefined).toBe(scenario.invoices.includes('awaiting'));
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
    ['found', ['100% 10 позиций', '100% Нашли 10 из 10', '90% 9 из 10', '90% 9 из 10']],
    ['completed', ['100% 10 позиций', '100% Нашли 10 из 10', '100% 10 позиций', '100% 10 позиций']],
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
