import React from 'react';
import { Bolt, LayoutGrid, BarChart3, BookOpen } from 'lucide-react';

interface BottomNavBarProps {
  onNavigate?: (screen: string) => void;
  currentScreen?: string;
}

export default function BottomNavBar({ onNavigate, currentScreen }: BottomNavBarProps) {
  const navItems = [
    { id: 'home', label: 'Focus', icon: Bolt },
    { id: 'paths', label: 'Paths', icon: LayoutGrid },
    { id: 'stats', label: 'Stats', icon: BarChart3 },
    { id: 'reflect', label: 'Journal', icon: BookOpen },
  ];

  return (
    <nav className="fixed bottom-0 w-full z-50 bg-white/5 backdrop-blur-2xl border-t border-white/10">
      <div className="flex justify-around items-center h-24 px-4 pb-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id || (item.id === 'home' && currentScreen === 'home');
          
          return (
            <button 
              key={item.id}
              onClick={() => onNavigate?.(item.id)}
              className={`flex flex-col items-center justify-center px-5 py-2 transition-all ${
                isActive 
                  ? 'text-white bg-white/10 rounded-2xl transform scale-90' 
                  : 'text-white/40 hover:text-white'
              }`}
            >
              <Icon size={20} fill={isActive ? "currentColor" : "none"} />
              <span className="text-[10px] uppercase tracking-[0.05em] font-bold mt-1">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
