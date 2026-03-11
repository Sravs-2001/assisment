import React from 'react';
import { cn } from '../../utils/tw';

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('glass-card text-slate-900 dark:text-slate-100 p-6 relative overflow-hidden', className)}
      {...props}
    >
      <div className="relative z-10">{props.children}</div>
    </div>
  )
);
Card.displayName = 'Card';
