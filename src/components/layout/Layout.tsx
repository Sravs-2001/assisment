import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Activity, Moon, Sun } from 'lucide-react';
import { cn } from '../../utils/tw';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    // Check local storage or system pref
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    }
    return 'dark'; // Default premium look from earlier
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const navItems = [
    { label: 'Campaigns', href: '/', icon: <LayoutDashboard className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row text-slate-900 dark:text-slate-100 selection:bg-primary-500/30 font-sans relative overflow-hidden">
      {/* Sidebar */}
      <aside className="w-full md:w-64 glass border-r border-slate-300/80 dark:border-slate-800/80 z-10 flex flex-col md:h-screen sticky top-0">
        <div className="p-6 border-b border-slate-300/80 dark:border-slate-800/80">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900 dark:text-slate-100">AdNexus</span>
          </Link>
        </div>
        
        <nav className="p-4 flex-grow space-y-2">
          {navItems.map(item => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.label}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium",
                  isActive 
                    ? "bg-primary-50 dark:bg-slate-800 text-primary-700 dark:text-primary-400" 
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent"
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-slate-300/80 dark:border-slate-800/80">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-200/50 dark:bg-slate-900/50 border border-slate-300/80 dark:border-slate-800/80">
            <div className="w-8 h-8 rounded-full bg-slate-300 dark:bg-slate-800 flex items-center justify-center">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">U</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">User Account</p>
              <p className="text-xs text-slate-500 dark:text-slate-500 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
                Online
              </p>
            </div>
            <button 
              onClick={toggleTheme} 
              className="p-2 rounded-lg hover:bg-slate-300/50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 transition-colors"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 z-10 h-screen overflow-y-auto custom-scrollbar">
        {children}
      </main>
    </div>
  );
};
