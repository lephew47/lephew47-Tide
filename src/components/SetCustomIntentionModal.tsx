import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, ArrowRight } from 'lucide-react';

interface SetCustomIntentionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSet: (intention: string) => void;
}

export default function SetCustomIntentionModal({ isOpen, onClose, onSet }: SetCustomIntentionModalProps) {
  const [value, setValue] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onSet(value.trim());
      setValue('');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-md bg-white/10 backdrop-blur-3xl border border-white/20 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden"
        >
          <div className="p-8 border-b border-white/10 flex justify-between items-start bg-white/5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-primary">
                <Sparkles size={18} className="drop-shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
                <span className="text-[0.6875rem] uppercase tracking-widest font-bold drop-shadow-sm">Personal Focus</span>
              </div>
              <h2 className="text-2xl font-headline font-bold text-white tracking-tight italic drop-shadow-md">Set Your Intention</h2>
            </div>
            <button 
              onClick={onClose}
              className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-xl transition-all active:scale-90"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="space-y-4">
              <p className="text-sm text-white/70 leading-relaxed font-medium drop-shadow-sm">
                What is your primary focus for today? Tide will help you find the right actions to get there.
              </p>
              <div className="glass-effect ghost-border rounded-2xl p-1 focus-within:ring-2 focus-within:ring-primary/40 transition-all bg-white/5">
                <input 
                  autoFocus
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="e.g., Deep Learning, Self-Care, Creative Flow"
                  className="w-full bg-transparent border-none text-white placeholder:text-white/40 py-4 px-4 focus:ring-0 font-body font-bold text-lg"
                />
              </div>
            </div>

            <button 
              disabled={!value.trim()}
              className="w-full bg-white text-background font-headline font-bold py-4 rounded-2xl shadow-xl shadow-white/10 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-30 disabled:active:scale-100"
              type="submit"
            >
              Generate Insights
              <ArrowRight size={18} />
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
