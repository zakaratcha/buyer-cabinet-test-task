import type { Order, OrderData, OrderItem, OrderItemData } from '../order/order.models';
import { toOrderItem } from '../order/order.utils';
import { DEFAULT_SCENARIO, DEMO_SCENARIOS, type DemoMatching, type DemoScenario } from './demo.models';

const SCENARIO_PARAM = 'state';

function applyMatching(data: OrderItemData, matching: DemoMatching): OrderItem {
  const item = toOrderItem(data);
  const { id, clientName, quantity, unit } = item;

  if (matching === 'none') {
    return { id, clientName, quantity, unit, status: 'pending' };
  }

  if (matching === 'closed' && item.status === 'pending') {
    return { id, clientName, quantity, unit, status: 'unavailable' };
  }

  return item;
}

/** Сценарий меняет только статусы. Товары, цены и реквизиты всегда из учебных данных. */
export function applyScenario(data: OrderData, scenario: DemoScenario): Order {
  return {
    number: data.number,
    stage: scenario.stage,
    paymentStatus: scenario.paymentStatus,
    payer: data.payer,
    invoice: data.invoice,
    items: data.items.map(item => applyMatching(item, scenario.matching))
  };
}

export function findScenario(id: string | null): DemoScenario {
  return DEMO_SCENARIOS.find(scenario => scenario.id === id) ?? DEFAULT_SCENARIO;
}

export function getScenarioFromSearch(search: string): DemoScenario {
  return findScenario(new URLSearchParams(search).get(SCENARIO_PARAM));
}

export function getScenarioSearch(scenario: DemoScenario): string {
  return `?${new URLSearchParams({ [SCENARIO_PARAM]: scenario.id }).toString()}`;
}
