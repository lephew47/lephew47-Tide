import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Loader2, Sparkles, Clock, BarChart } from 'lucide-react';
import { generateActivities, ActivityRecommendation } from '../services/geminiService';

interface RecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  intention: string;
  description: string;
}

export default function RecommendationModal({ isOpen, onClose, intention, description }: RecommendationModalProps) {
  const [loading, setLoading] = useState(false);
  const [activities, setActivities] = useState<ActivityRecommendation[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && intention) {
      const fetchActivities = async () => {
        setLoading(true);
        setError(null);
        try {
          const result = await generateActivities(intention, description);
          setActivities(result);
        } catch (err: any) {
          setError(err.message || "Failed to generate activities.");
        } finally {
          setLoading(false);
        }
      };
      fetchActivities();
    }
  }, [isOpen, intention, description]);

  if (!isOpen) return null;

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
          className="relative w-full max-w-lg bg-white/10 backdrop-blur-3xl border border-white/20 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col max-h-[80vh]"
        >
          <div className="p-8 border-b border-white/10 flex justify-between items-start bg-white/5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-primary">
                <Sparkles size={18} className="drop-shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
                <span className="text-[0.6875rem] uppercase tracking-widest font-bold drop-shadow-sm">Tide Insights</span>
              </div>
              <h2 className="text-2xl font-headline font-bold text-white tracking-tight italic drop-shadow-md">{intention} Ideas</h2>
              <p className="text-sm text-white/60 font-medium drop-shadow-sm">{description}</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-xl transition-all active:scale-90"
            >
              <X size={24} />
            </button>
          </div>

          <div className="flex-grow overflow-y-auto p-8 no-scrollbar">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <p className="text-white/60 font-bold animate-pulse tracking-widest uppercase text-[10px]">Generating personalized ideas...</p>
              </div>
            ) : error ? (
              <div className="text-center py-12 space-y-4">
                <p className="text-red-400 font-bold drop-shadow-sm">{error}</p>
                <button 
                  onClick={() => onClose()}
                  className="text-primary font-bold hover:underline underline-offset-4"
                >
                  Try again later
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {activities.map((activity, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass-card rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-all group cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-primary transition-colors italic drop-shadow-sm">{activity.title}</h3>
                    <p className="text-sm text-white/70 mb-4 leading-relaxed font-medium drop-shadow-sm">{activity.description}</p>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-1.5 text-[0.6875rem] font-bold text-white/40 uppercase tracking-widest">
                        <Clock size={14} className="text-primary" />
                        {activity.duration}
                      </div>
                      <div className="flex items-center gap-1.5 text-[0.6875rem] font-bold text-white/40 uppercase tracking-widest">
                        <BarChart size={14} className="text-secondary" />
                        {activity.difficulty}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div className="p-8 bg-white/5 border-t border-white/10">
            <button 
              onClick={onClose}
              className="w-full bg-white text-background font-headline font-bold py-4 rounded-2xl shadow-xl shadow-white/10 active:scale-95 transition-all"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
