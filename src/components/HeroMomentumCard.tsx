import React from 'react';
import { motion } from 'motion/react';
import { Zap } from 'lucide-react';

interface HeroMomentumCardProps {
  momentum: number;
}

export default function HeroMomentumCard({ momentum }: HeroMomentumCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative w-full aspect-square max-w-[320px] mx-auto flex flex-col items-center justify-center"
    >
      {/* Background Glow */}
      <div className="absolute inset-0 bg-primary-container/20 rounded-full blur-[60px] animate-pulse" />
      
      {/* Momentum Circle */}
      <div className="relative w-full h-full rounded-full border-2 border-white/10 flex flex-col items-center justify-center glass-panel shadow-2xl">
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
          className="absolute inset-4 rounded-full border border-primary-container/30"
        />
        
        <div className="flex flex-col items-center text-center px-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 mb-2"
          >
            <Zap className="w-4 h-4 text-primary-container fill-primary-container" />
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant">Momentum</span>
          </motion.div>
          
          <h1 className="text-8xl font-headline font-extrabold tracking-tighter text-glow leading-none mb-2">
            {momentum}
          </h1>
          
          <div className="px-4 py-1 rounded-full bg-primary-container text-on-primary-container text-[10px] font-bold uppercase tracking-widest">
            {momentum >= 80 ? 'Elite' : momentum >= 50 ? 'High' : momentum >= 20 ? 'Active' : 'Dormant'}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
