import './Header.scss';

import { cn } from '@bem-react/classname';
import type { FC } from 'react';

import { SUPPLIER } from '../../services/supplier/supplier.models';

const cnHeader = cn('Header');

export const Header: FC = () => (
  <header className={cnHeader()}>
    <span className={cnHeader('Company')}>{SUPPLIER.name}</span>
    <span className={cnHeader('Title')}>Кабинет покупателя</span>
  </header>
);
