'use client';

import { BarChart3, CircleDollarSign, Clock, Target, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Tab } from '@/lib/types';

interface BottomNavProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

// All items except the central one
const navItems: { id: Tab; icon: React.ElementType; label: string }[] = [
  { id: 'shift', icon: Clock, label: 'Turno' },
  { id: 'goals', icon: Target, label: 'Metas' },
  { id: 'reports', icon: BarChart3, label: 'Relatórios' },
  { id: 'profile', icon: User, label: 'Perfil' },
];

const NavItem = ({ item, activeTab, setActiveTab }: { item: typeof navItems[0], activeTab: Tab, setActiveTab: (tab: Tab) => void }) => {
  const isActive = activeTab === item.id;
  return (
    <button
      onClick={() => setActiveTab(item.id)}
      className={cn(
        'flex flex-col items-center justify-center w-full h-full transition-colors duration-300',
        'gap-1 text-muted-foreground hover:text-primary',
        isActive ? 'text-accent font-semibold' : 'font-medium'
      )}
      aria-current={isActive ? 'page' : undefined}
    >
      <item.icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 2} />
      <span className="text-xs">{item.label}</span>
    </button>
  );
};

export default function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  const leftItems = navItems.slice(0, 2);
  const rightItems = navItems.slice(2, 4);

  return (
    <nav className="relative h-16 bg-secondary/80 backdrop-blur-md shadow-2xl shadow-primary/20">
      <div className="flex justify-around items-center h-full w-full">
        <div className="flex justify-around w-2/5 h-full">
            {leftItems.map((item) => (
              <NavItem key={item.id} item={item} activeTab={activeTab} setActiveTab={setActiveTab} />
            ))}
        </div>
        
        {/* Placeholder for the central button */}
        <div className="w-1/5" /> 

        <div className="flex justify-around w-2/5 h-full">
            {rightItems.map((item) => (
              <NavItem key={item.id} item={item} activeTab={activeTab} setActiveTab={setActiveTab} />
            ))}
        </div>
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[calc(50%+0.5rem)]">
         <button
            onClick={() => setActiveTab('finance')}
            className={cn(
                "inline-flex items-center justify-center whitespace-nowrap font-medium transition-all",
                "w-16 h-16 rounded-full shadow-lg hover:scale-105",
                "bg-gradient-to-r from-primary to-accent text-primary-foreground",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
                activeTab === 'finance' ? 'border-4 border-background' : ''
            )}
            aria-label="Financeiro"
            aria-current={activeTab === 'finance' ? 'page' : undefined}
          >
            <CircleDollarSign className="w-9 h-9" />
            <span className="sr-only">Financeiro</span>
          </button>
      </div>
    </nav>
  );
}
