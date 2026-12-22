import type { Invoice, Order, OrderItem } from '../order/order.models';
import { getMatchingStatus } from '../order/order.utils';
import {
  DEFAULT_SCENARIO,
  DEMO_INVOICE,
  DEMO_OFFER,
  DEMO_PATHS,
  DEMO_SCENARIOS,
  type DemoMatching,
  type DemoPath,
  type DemoScenario
} from './demo.models';

const SCENARIO_PARAM = 'state';
const INVOICE_WARNING =
  'В прототипе этот PDF один на все состояния: в нём счёт не оплачен, а позиция 10 ещё в подборе.';

function applyMatching(item: OrderItem, matching: DemoMatching): OrderItem {
  const { id, clientName, quantity, unit } = item;
  const base = { id, clientName, quantity, unit };

  if (matching === 'notStarted') {
    return { ...base, status: 'pending' };
  }

  if (item.status !== 'pending' || matching === 'pending') {
    return item;
  }

  return matching === 'found' ? { ...base, status: 'matched', offer: DEMO_OFFER } : { ...base, status: 'unavailable' };
}

/** Учебный PDF не меняется. Предупреждаем, когда его текст расходится с выбранным состоянием. */
function getInvoiceNote(note: string, scenario: DemoScenario): string {
  return scenario === DEFAULT_SCENARIO ? note : `${note} ${INVOICE_WARNING}`;
}

function getInvoices(order: Order, scenario: DemoScenario): readonly Invoice[] {
  const [firstStatus, secondStatus] = scenario.invoices;
  if (firstStatus === undefined) {
    return [];
  }

  const invoices = order.invoices.map(invoice => ({
    ...invoice,
    status: firstStatus,
    note: getInvoiceNote(invoice.note, scenario)
  }));
  if (secondStatus === undefined) {
    return invoices;
  }

  const itemIds = order.items.filter(item => item.status === 'pending').map(item => item.id);

  return [...invoices, { ...DEMO_INVOICE, status: secondStatus, totalKopecks: DEMO_OFFER.lineTotalKopecks, itemIds }];
}

/** Сценарий меняет статусы. Всё остальное из учебных данных, кроме предложения и счёта на десятую позицию. */
export function applyScenario(order: Order, scenario: DemoScenario): Order {
  const items = order.items.map(item => applyMatching(item, scenario.matching));

  return { ...order, items, matching: getMatchingStatus(items), invoices: getInvoices(order, scenario) };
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

export function getScenarioFromSearch(search: string): DemoScenario {
  return findScenario(new URLSearchParams(search).get(SCENARIO_PARAM));
}

export function getScenarioSearch(scenario: DemoScenario): string {
  return `?${new URLSearchParams({ [SCENARIO_PARAM]: scenario.id }).toString()}`;
}
