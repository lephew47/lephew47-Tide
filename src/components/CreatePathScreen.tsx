import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ChevronRight, ArrowRight, Loader2 } from 'lucide-react';
import { auth, db, logActivity, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

type Category = 'Learning' | 'Health' | 'Career' | 'Relationships' | 'Creativity' | 'Other';

const CATEGORIES: Category[] = [
  'Learning', 'Health', 'Career', 'Relationships', 'Creativity', 'Other'
];

export const COLOR_PALETTE = {
  blue:    { bg: '#60a5fa', text: '#1e40af' },
  indigo:  { bg: '#a78bfa', text: '#4c1d95' },
  purple:  { bg: '#c084fc', text: '#6b21a8' },
  pink:    { bg: '#f472b6', text: '#831843' },
  emerald: { bg: '#34d399', text: '#065f46' },
  amber:   { bg: '#fbbf24', text: '#92400e' },
} as const;

export const CATEGORY_DEFAULTS: Record<Category, keyof typeof COLOR_PALETTE> = {
  Learning: 'indigo',
  Health: 'emerald',
  Career: 'blue',
  Relationships: 'pink',
  Creativity: 'purple',
  Other: 'amber',
};

interface CreatePathScreenProps {
  onBack: () => void;
}

export default function CreatePathScreen({ onBack }: CreatePathScreenProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Learning');
  const [color, setColor] = useState<keyof typeof COLOR_PALETTE>('indigo');
  const [mva, setMva] = useState('');
  const [targetEffort, setTargetEffort] = useState(1000);
  const [decayFactor, setDecayFactor] = useState(0.92);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSubmitting) return;

    const user = auth.currentUser;
    if (!user) {
      alert("You must be signed in");
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "users", user.uid, "paths"), {
        name: name.trim(),
        category,
        color,
        mva: mva.trim() || "Just show up",
        targetEffort,
        decayFactor,
        description: description.trim(),
        createdAt: serverTimestamp(),
        momentum: 0,
        totalEffort: 0,
        streakCount: 0,
        lastCompleted: null,
      });

      await logActivity('path_created', `Started new growth path: ${name.trim()}`, { name: name.trim(), category });

      onBack();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/paths`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCategoryChange = (newCat: Category) => {
    setCategory(newCat);
    setColor(CATEGORY_DEFAULTS[newCat]);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: "100%" }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed inset-0 z-[100] overflow-y-auto p-6 pb-32 relative"
    >
      <div className="atmosphere-glow" />
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button onClick={onBack} className="p-2 text-white hover:bg-white/10 rounded-xl transition-colors">
            <ArrowLeft size={28} />
          </button>
          <h2 className="text-2xl font-headline font-bold text-white tracking-tight italic">New Growth Path</h2>
          <div className="w-11" />
        </div>

        <div className="glass-card rounded-[2.5rem] p-8 border border-white/20 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          
          <h3 className="text-2xl font-headline font-bold text-white mb-2 italic">Define your next evolution</h3>
          <p className="text-white/50 text-sm mb-8 font-body">What habit or skill will compound into mastery?</p>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Path Name */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] ml-1">Path Name</label>
              <div className="glass-effect ghost-border rounded-2xl p-0.5 transition-all focus-within:ring-1 focus-within:ring-white/30">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Master React Native, Run 5K"
                  className="w-full bg-transparent border-none rounded-2xl p-4 text-white placeholder:text-white/20 focus:ring-0 transition-all font-body"
                  required
                />
              </div>
            </div>

            {/* MVA */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] ml-1">Minimum Viable Action (MVA)</label>
              <div className="glass-effect ghost-border rounded-2xl p-0.5 transition-all focus-within:ring-1 focus-within:ring-white/30">
                <input
                  type="text"
                  value={mva}
                  onChange={(e) => setMva(e.target.value)}
                  placeholder="e.g. Open the code editor"
                  className="w-full bg-transparent border-none rounded-2xl p-4 text-white placeholder:text-white/20 focus:ring-0 transition-all font-body"
                />
              </div>
              <p className="text-[10px] text-white/30 italic ml-1">This counts as a full consistency day</p>
            </div>

            {/* Category */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] ml-1">Category</label>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`flex-none px-6 py-3 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all ${
                      category === cat 
                        ? 'bg-white border-white text-background shadow-lg shadow-white/10' 
                        : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Effort */}
            <div className="space-y-3">
              <div className="flex justify-between items-end ml-1">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">Target Mastery Effort</label>
                <span className="text-2xl font-headline font-bold text-white italic">{targetEffort}</span>
              </div>
              <input
                type="range"
                min="100"
                max="5000"
                step="100"
                value={targetEffort}
                onChange={(e) => setTargetEffort(parseInt(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
              />
              <div className="flex justify-between text-[10px] text-white/30 font-bold uppercase tracking-widest">
                <span>100</span>
                <span>5000</span>
              </div>
            </div>

            {/* Decay Factor */}
            <div className="space-y-3">
              <div className="flex justify-between items-end ml-1">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">Decay Factor (Friction)</label>
                <span className="text-2xl font-headline font-bold text-white italic">{decayFactor.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.85"
                max="0.95"
                step="0.01"
                value={decayFactor}
                onChange={(e) => setDecayFactor(parseFloat(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
              />
              <div className="flex justify-between text-[10px] text-white/30 font-bold uppercase tracking-widest">
                <span>0.85 (High)</span>
                <span>0.95 (Low)</span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] ml-1">Why this path matters</label>
              <div className="glass-effect ghost-border rounded-2xl p-0.5 transition-all focus-within:ring-1 focus-within:ring-white/30">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What will this unlock in your life?"
                  className="w-full bg-transparent border-none rounded-2xl p-4 text-white placeholder:text-white/20 focus:ring-0 transition-all h-32 resize-none font-body"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!name.trim() || isSubmitting}
              className="w-full bg-white hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed py-5 rounded-[2rem] text-background font-headline font-bold text-xl shadow-xl shadow-white/10 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" size={24} />
              ) : (
                <>
                  <span>Create Path</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
