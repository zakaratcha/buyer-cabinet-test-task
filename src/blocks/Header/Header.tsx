import './Header.scss';

import { cn } from '@bem-react/classname';
import type { FC } from 'react';

const cnHeader = cn('Header');

export const Header: FC = () => (
  <header className={cnHeader()}>
    <span className={cnHeader('Company')}>ООО Учебный поставщик</span>
    <span className={cnHeader('Title')}>Кабинет покупателя</span>
  </header>
);
