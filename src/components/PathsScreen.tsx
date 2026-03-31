import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Plus, LayoutGrid, Search, Filter } from 'lucide-react';
import PathList, { Path } from './PathList';

interface PathsScreenProps {
  paths: Path[];
  onBack: () => void;
  onAddPath: () => void;
  onCompletePath: (id: string, name: string, duration: number, impact: number) => void;
  onRemovePath: (id: string) => void;
}

export default function PathsScreen({ paths, onBack, onAddPath, onCompletePath, onRemovePath }: PathsScreenProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: "100%" }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed inset-0 z-[100] overflow-y-auto p-6 pb-32 relative"
    >
      <div className="atmosphere-glow" />
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <button onClick={onBack} className="p-2 text-white hover:bg-white/10 rounded-xl transition-colors">
            <ArrowLeft size={28} />
          </button>
          <h2 className="text-2xl font-headline font-bold text-white tracking-tight italic">Growth Paths</h2>
          <button 
            onClick={onAddPath}
            className="w-11 h-11 bg-white text-background rounded-xl flex items-center justify-center shadow-lg shadow-white/10 active:scale-90 transition-transform"
          >
            <Plus size={24} />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex gap-3 mb-8">
          <div className="flex-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl flex items-center px-4 py-3 gap-3">
            <Search size={18} className="text-white/20" />
            <input 
              type="text" 
              placeholder="Search paths..." 
              className="bg-transparent border-none text-sm text-white placeholder:text-white/20 focus:ring-0 w-full p-0"
            />
          </div>
          <button className="w-12 h-12 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl flex items-center justify-center text-white/40 hover:text-white transition-colors">
            <Filter size={20} />
          </button>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-3 mb-10">
          <div className="glass-card rounded-2xl p-4 border border-white/5">
            <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest block mb-1">Active</span>
            <span className="text-xl font-headline font-bold text-white italic">{paths.length}</span>
          </div>
          <div className="glass-card rounded-2xl p-4 border border-white/5">
            <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest block mb-1">Avg. Mom</span>
            <span className="text-xl font-headline font-bold text-white italic">
              {paths.length > 0 
                ? Math.round(paths.reduce((acc, t) => acc + t.momentum, 0) / paths.length) 
                : 0}%
            </span>
          </div>
          <div className="glass-card rounded-2xl p-4 border border-white/5">
            <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest block mb-1">Max Streak</span>
            <span className="text-xl font-headline font-bold text-white italic">
              {paths.length > 0 
                ? Math.max(...paths.map(t => (t as any).streakCount || 0)) 
                : 0}d
            </span>
          </div>
        </div>

        {/* Paths List */}
        {paths.length === 0 ? (
          <div className="text-center py-20 bg-white/5 backdrop-blur-xl rounded-3xl border border-dashed border-white/10">
            <LayoutGrid size={48} className="text-white/10 mx-auto mb-4" />
            <p className="text-white/40 font-bold italic mb-6">No paths active right now.</p>
            <button 
              onClick={onAddPath}
              className="text-white font-bold text-sm hover:underline underline-offset-4"
            >
              Initialize your first path
            </button>
          </div>
        ) : (
          <PathList paths={paths} onCompletePath={onCompletePath} onRemovePath={onRemovePath} />
        )}
      </div>
    </motion.div>
  );
}
