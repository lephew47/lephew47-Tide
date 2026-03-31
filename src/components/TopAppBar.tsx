import React, { useState, useRef, useEffect } from 'react';
import { LogOut, User, Heart, ChevronDown } from 'lucide-react';
import { auth } from '../firebase';
import Logo from './Logo';

interface TopAppBarProps {
  onNavigate: (screen: string) => void;
  onLogout: () => void;
}

export default function TopAppBar({ onNavigate, onLogout }: TopAppBarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const user = auth.currentUser;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 w-full z-50 bg-white/5 backdrop-blur-2xl border-b border-white/10">
      <div className="flex items-center justify-between px-6 h-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center border border-primary/20 shadow-lg shadow-primary/10 overflow-hidden">
            <Logo size={28} />
          </div>
          <h1 className="text-2xl font-bold tracking-tighter text-white font-headline italic">Tide</h1>
        </div>
        
        <div className="relative" ref={menuRef}>
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex items-center gap-2 p-1 pl-3 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 transition-all active:scale-95"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-white/20">
              <img 
                alt="User profile" 
                src={user?.photoURL || "https://picsum.photos/seed/user/200/200"}
                referrerPolicy="no-referrer"
              />
            </div>
            <ChevronDown size={16} className={`text-on-surface-variant transition-transform duration-300 ${isMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 mt-3 w-64 bg-white/20 backdrop-blur-3xl border border-white/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="p-4 border-b border-white/20 bg-white/5">
                <p className="text-sm font-bold text-white truncate tracking-tight drop-shadow-sm">{user?.displayName || 'Tide User'}</p>
                <p className="text-[0.6875rem] text-white/70 font-bold uppercase tracking-widest truncate mt-1 drop-shadow-sm">{user?.email}</p>
              </div>
              
              <div className="p-2">
                <button 
                  onClick={() => { onNavigate('health'); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white hover:bg-white/20 rounded-xl transition-all group"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                    <Heart size={16} className="text-white/60 group-hover:text-white transition-colors" />
                  </div>
                  <span className="font-bold italic tracking-tight">Health Profile</span>
                </button>
                
                <button 
                  onClick={() => { onLogout(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-400/10 rounded-xl transition-all group"
                >
                  <div className="w-8 h-8 rounded-lg bg-red-400/10 flex items-center justify-center group-hover:bg-red-400/20 transition-colors">
                    <LogOut size={16} className="text-red-400/60 group-hover:text-red-400 transition-colors" />
                  </div>
                  <span className="font-bold italic tracking-tight">Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
