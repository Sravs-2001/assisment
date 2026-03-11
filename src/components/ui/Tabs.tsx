import React, { useState } from 'react';
import { cn } from '../../utils/tw';

export const TabsContext = React.createContext<{ active: string, setActive: (v: string) => void }>({ active: '', setActive: () => {} });

export const Tabs: React.FC<{ defaultValue: string, children: React.ReactNode }> = ({ defaultValue, children }) => {
  const [active, setActive] = useState(defaultValue);
  return <TabsContext.Provider value={{ active, setActive }}>{children}</TabsContext.Provider>;
};

export const TabsList: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
  <div className={cn("flex space-x-1 border-b border-slate-800/60 pb-px mb-6", className)} {...props}>
    {children}
  </div>
);

export const TabsTrigger: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { value: string }> = ({ value, className, children, ...props }) => {
  const { active, setActive } = React.useContext(TabsContext);
  const isActive = active === value;
  return (
    <button
      onClick={() => setActive(value)}
      className={cn(
        "px-4 py-2 text-sm font-medium border-b-2 transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-t-xl",
        isActive 
          ? "border-primary-500 text-primary-400 bg-primary-950/20" 
          : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:border-slate-700 hover:bg-slate-200/80 dark:hover:bg-slate-800/30",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export const TabsContent: React.FC<React.HTMLAttributes<HTMLDivElement> & { value: string }> = ({ value, className, children, ...props }) => {
  const { active } = React.useContext(TabsContext);
  if (active !== value) return null;
  return (
    <div className={cn("animate-in fade-in duration-300 slide-in-from-bottom-2", className)} {...props}>
      {children}
    </div>
  );
};
