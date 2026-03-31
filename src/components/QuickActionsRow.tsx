import React from 'react';
import { motion } from 'motion/react';
import { PlusCircle, BookOpen, Calendar } from 'lucide-react';

interface QuickActionsRowProps {
  onAddPath: () => void;
  onPlan: () => void;
  onReflect: () => void;
}

export default function QuickActionsRow({ onAddPath, onPlan, onReflect }: QuickActionsRowProps) {
  const actions = [
    { id: 'paths', label: 'Paths', icon: <PlusCircle className="w-5 h-5" />, onClick: onAddPath },
    { id: 'journal', label: 'Journal', icon: <BookOpen className="w-5 h-5" />, onClick: onReflect },
    { id: 'plan', label: 'Plan', icon: <Calendar className="w-5 h-5" />, onClick: onPlan },
  ];

  return (
    <div className="grid grid-cols-3 gap-4 px-6">
      {actions.map((action) => (
        <motion.button
          key={action.id}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={action.onClick}
          className="flex flex-col items-center justify-center p-4 rounded-3xl glass-panel border border-white/10 shadow-lg"
        >
          <div className="p-3 rounded-2xl bg-white/10 mb-2">
            {action.icon}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            {action.label}
          </span>
        </motion.button>
      ))}
    </div>
  );
}
