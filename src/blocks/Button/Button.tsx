import './Button.scss';

import { cn } from '@bem-react/classname';
import type { FC, ReactNode } from 'react';

const cnButton = cn('Button');

type ButtonProps = {
  readonly className?: string;
  readonly children: ReactNode;
  readonly secondary?: boolean;
} & (
  | { readonly href: string; readonly download: string; readonly onClick?: never }
  | { readonly href?: never; readonly download?: never; onClick(): void }
);

export const Button: FC<ButtonProps> = ({ className, children, secondary, href, download, onClick }) => {
  if (href !== undefined) {
    return (
      <a className={cnButton({ secondary }, [className])} download={download} href={href}>
        {children}
      </a>
    );
  }

  return (
    <button className={cnButton({ secondary }, [className])} onClick={onClick} type='button'>
      {children}
    </button>
  );
};
