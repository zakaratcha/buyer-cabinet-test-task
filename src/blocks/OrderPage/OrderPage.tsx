import './OrderPage.scss';

import { cn } from '@bem-react/classname';
import { observer, useLocalObservable } from 'mobx-react-lite';
import { type FC, useCallback, useEffect } from 'react';

import type { DemoScenario } from '../../services/demo/demo.models';
import {
  applyScenario,
  findScenario,
  getInvoiceWarning,
  getScenarioFromSearch,
  getScenarioSearch
} from '../../services/demo/demo.utils';
import type { Order } from '../../services/order/order.models';
import { loadOrder } from '../../services/order/order.service';
import { Button } from '../Button/Button';
import { DemoPanel } from '../DemoPanel/DemoPanel';
import { Header } from '../Header/Header';
import { Notice } from '../Notice/Notice';
import { OrderItems } from '../OrderItems/OrderItems';
import { OrderPayment } from '../OrderPayment/OrderPayment';
import { OrderStages } from '../OrderStages/OrderStages';
import { OrderStatus } from '../OrderStatus/OrderStatus';
import { Payer } from '../Payer/Payer';

const cnOrderPage = cn('OrderPage');

type OrderPageState = {
  data?: Order;
  failed: boolean;
  attempt: number;
  scenarioId: string;
  readonly scenario: DemoScenario;
  readonly order?: Order;
  setData(data: Order): void;
  setFailed(): void;
  retry(): void;
  setScenario(scenario: DemoScenario): void;
};

export const OrderPage: FC = observer(() => {
  const state = useLocalObservable<OrderPageState>(() => ({
    data: undefined,
    failed: false,
    attempt: 0,
    scenarioId: getScenarioFromSearch(globalThis.location.search).id,
    get scenario() {
      return findScenario(this.scenarioId);
    },
    get order() {
      return this.data && applyScenario(this.data, this.scenario);
    },
    setData(data) {
      this.data = data;
    },
    setFailed() {
      this.failed = true;
    },
    retry() {
      this.failed = false;
      this.attempt += 1;
    },
    setScenario(scenario) {
      this.scenarioId = scenario.id;
    }
  }));

  const { order, failed, attempt, scenario } = state;

  useEffect(() => {
    const controller = new AbortController();

    loadOrder(controller.signal).then(state.setData, (error: unknown) => {
      if (!controller.signal.aborted) {
        console.error(error);
        state.setFailed();
      }
    });

    return () => {
      controller.abort();
    };
  }, [state, attempt]);

  const handleScenarioChange = useCallback(
    (value: DemoScenario) => {
      state.setScenario(value);
      globalThis.history.replaceState(null, '', getScenarioSearch(value));
    },
    [state]
  );

  return (
    <>
      <DemoPanel onChange={handleScenarioChange} scenario={scenario} />
      <div className={cnOrderPage()}>
        <Header />
        <main>
          {order !== undefined && (
            <>
              <div className={cnOrderPage('Top')}>
                <OrderStatus order={order} />
                <OrderPayment order={order} warning={getInvoiceWarning(scenario)} />
              </div>
              <OrderStages order={order} />
              <OrderItems order={order} />
              <Payer payer={order.payer} />
            </>
          )}
          {order === undefined && !failed && <Notice role='status'>Загружаем заявку…</Notice>}
          {failed && (
            <Notice role='alert'>
              Не получилось загрузить заявку. Проверьте интернет и попробуйте ещё раз.
              <Button onClick={state.retry}>Загрузить снова</Button>
            </Notice>
          )}
        </main>
      </div>
    </>
  );
});
