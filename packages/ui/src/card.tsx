import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  footer?: ReactNode;
}

export function Card({ title, footer, className = '', children, ...props }: CardProps) {
  const classes = ['ui-card', className].filter(Boolean).join(' ');

  return (
    <div className={classes} {...props}>
      {title ? <h2 className="ui-card__title">{title}</h2> : null}
      <div className="ui-card__body">{children}</div>
      {footer ? <div className="ui-card__footer">{footer}</div> : null}
    </div>
  );
}
