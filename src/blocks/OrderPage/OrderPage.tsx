import './OrderPage.scss';

import { cn } from '@bem-react/classname';
import { type FC, useCallback, useEffect, useState } from 'react';

import type { DemoScenario } from '../../services/demo/demo.models';
import {
  applyScenario,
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

export const OrderPage: FC = () => {
  const [data, setData] = useState<Order>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [scenario, setScenario] = useState(() => getScenarioFromSearch(globalThis.location.search));

  const order = data && applyScenario(data, scenario);

  useEffect(() => {
    const controller = new AbortController();

    loadOrder(controller.signal).then(setData, (error: unknown) => {
      if (!controller.signal.aborted) {
        console.error(error);
        setFailed(true);
      }
    });

    return () => {
      controller.abort();
    };
  }, [attempt]);

  const handleRetry = useCallback(() => {
    setFailed(false);
    setAttempt(value => value + 1);
  }, []);

  const handleScenarioChange = useCallback((value: DemoScenario) => {
    setScenario(value);
    globalThis.history.replaceState(null, '', getScenarioSearch(value));
  }, []);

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
              <Button onClick={handleRetry}>Загрузить снова</Button>
            </Notice>
          )}
        </main>
      </div>
    </>
  );
};
