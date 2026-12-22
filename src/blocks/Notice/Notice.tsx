import './Notice.scss';

import { cn } from '@bem-react/classname';
import type { FC, ReactNode } from 'react';

const cnNotice = cn('Notice');

type NoticeProps = {
  readonly children: ReactNode;
  readonly role?: 'alert' | 'status';
};

export const Notice: FC<NoticeProps> = ({ children, role }) => (
  <div className={cnNotice()} role={role}>
    {children}
  </div>
);
