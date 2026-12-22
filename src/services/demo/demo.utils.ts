import type { MatchingStatus, Order, OrderItem } from '../order/order.models';
import { DEFAULT_SCENARIO, DEMO_PATHS, DEMO_SCENARIOS, type DemoPath, type DemoScenario } from './demo.models';

const SCENARIO_PARAM = 'state';

function applyMatching(item: OrderItem, matching: MatchingStatus): OrderItem {
  const { id, clientName, quantity, unit } = item;

  if (matching === 'notStarted') {
    return { id, clientName, quantity, unit, status: 'pending' };
  }

  if (matching === 'done' && item.status === 'pending') {
    return { id, clientName, quantity, unit, status: 'unavailable' };
  }

  return item;
}

/** Сценарий меняет только статусы. Товары, цены, счёт и реквизиты всегда из учебных данных. */
export function applyScenario(order: Order, scenario: DemoScenario): Order {
  const { matching, paymentStatus, shipping } = scenario;

  return {
    ...order,
    matching,
    paymentStatus,
    shipping,
    invoice: paymentStatus === 'notIssued' ? undefined : order.invoice,
    items: order.items.map(item => applyMatching(item, matching))
  };
}

export function findScenario(id: string | null): DemoScenario {
  return DEMO_SCENARIOS.find(scenario => scenario.id === id) ?? DEFAULT_SCENARIO;
}

/** Соседнее состояние того же пути. Для общих состояний это первый путь. */
export function getSiblingScenario(id: string, offset: -1 | 1): DemoScenario | undefined {
  const scenarios = DEMO_PATHS.find(path => path.scenarios.some(scenario => scenario.id === id))?.scenarios ?? [];

  return scenarios[scenarios.findIndex(scenario => scenario.id === id) + offset];
}

export type DemoOption = {
  readonly scenario: DemoScenario;
  readonly position: number;
};

/** Пункты списка для пути. Общее состояние показываем один раз, но номер каждого берём из полного пути. */
export function getPathOptions(path: DemoPath): readonly DemoOption[] {
  const previousPaths = DEMO_PATHS.slice(0, DEMO_PATHS.indexOf(path));

  return path.scenarios
    .map((scenario, index) => ({ scenario, position: index + 1 }))
    .filter(({ scenario }) => !previousPaths.some(({ scenarios }) => scenarios.includes(scenario)));
}

/** Учебный PDF один. Предупреждаем, когда его текст расходится с выбранным состоянием. */
export function getInvoiceWarning(scenario: DemoScenario): string | undefined {
  const same = scenario.paymentStatus === 'awaiting' && scenario.matching === 'inProgress';

  return same ? undefined : 'В прототипе PDF один на все состояния: в нём счёт не оплачен, а позиция 10 ещё в подборе.';
}

export function getScenarioFromSearch(search: string): DemoScenario {
  return findScenario(new URLSearchParams(search).get(SCENARIO_PARAM));
}

export function getScenarioSearch(scenario: DemoScenario): string {
  return `?${new URLSearchParams({ [SCENARIO_PARAM]: scenario.id }).toString()}`;
}
