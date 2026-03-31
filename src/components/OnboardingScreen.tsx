import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowLeft, Check, Loader2, Sparkles, Target, User as UserIcon, Zap } from 'lucide-react';
import Logo from './Logo';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { doc, setDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface OnboardingScreenProps {
  onComplete: () => void;
}

type Step = 'welcome' | 'profile' | 'first-track' | 'success';

const CATEGORIES = ['Learning', 'Health', 'Career', 'Relationships', 'Creativity', 'Other'];
const COLORS = ['blue', 'indigo', 'purple', 'pink', 'emerald', 'amber'] as const;

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState<Step>('welcome');
  const [loading, setLoading] = useState(false);
  
  // Profile State
  const [name, setName] = useState(auth.currentUser?.displayName || '');
  const [focus, setFocus] = useState('');
  
  // Track State
  const [trackName, setTrackName] = useState('');
  const [category, setCategory] = useState('Learning');
  const [color, setColor] = useState<typeof COLORS[number]>('indigo');

  const handleProfileSubmit = async () => {
    setStep('first-track');
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    const user = auth.currentUser;
    if (!user) return;

    try {
      // 1. Save Profile
      await setDoc(doc(db, "users", user.uid), {
        onboardingCompleted: true,
        displayName: name,
        focus: focus,
        onboardedAt: serverTimestamp(),
      }, { merge: true });

      // 2. Create First Track
      await addDoc(collection(db, "users", user.uid, "tracks"), {
        name: trackName.trim(),
        category,
        color,
        mva: "Just show up",
        targetEffort: 1000,
        decayFactor: 0.92,
        description: `Initial track created during onboarding for ${focus}`,
        createdAt: serverTimestamp(),
        momentum: 0,
        totalEffort: 0,
        streakCount: 0,
        lastCompleted: null,
      });

      setStep('success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[300] bg-background text-on-surface flex flex-col overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://picsum.photos/seed/tide-onboarding-new/1920/1080" 
          alt="Background" 
          className="w-full h-full object-cover opacity-20 mix-blend-luminosity"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/40 to-background" />
      </div>

      <div className="atmosphere-glow" />
      
      <AnimatePresence mode="wait">
        {step === 'welcome' && (
          <motion.div 
            key="welcome"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="flex-1 flex flex-col items-center justify-center px-8 text-center space-y-8 relative"
          >
            {/* Hero Background Image for Welcome Step */}
            <div className="absolute inset-0 -z-10 overflow-hidden">
              <img 
                src="https://picsum.photos/seed/tide-welcome-new/1920/1080" 
                alt="Welcome Background" 
                className="w-full h-full object-cover opacity-30 scale-110 blur-sm"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40" />
            </div>

            <div className="w-24 h-24 bg-primary/20 rounded-3xl flex items-center justify-center border border-primary/20 shadow-2xl shadow-primary/20">
              <Logo size={60} />
            </div>
            <div className="space-y-4">
              <h1 className="text-5xl font-headline font-extrabold tracking-tight italic text-glow">
                Welcome to Tide
              </h1>
              <p className="text-lg text-white/90 max-w-xs mx-auto leading-relaxed drop-shadow-md">
                Master your momentum. Visualize your growth. Build habits that compound.
              </p>
            </div>
            <button 
              onClick={() => setStep('profile')}
              className="group flex items-center gap-3 bg-white text-background px-8 py-4 rounded-2xl font-headline font-bold text-lg hover:opacity-90 active:scale-95 transition-all shadow-xl shadow-white/10"
            >
              Begin Journey
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        )}

        {step === 'profile' && (
          <motion.div 
            key="profile"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex-1 flex flex-col px-8 pt-20 pb-10 max-w-md mx-auto w-full space-y-10"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <UserIcon size={16} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Step 1 of 2</span>
              </div>
              <h2 className="text-4xl font-headline font-bold italic text-white">Who are you?</h2>
              <p className="text-white/80 text-sm font-medium">Let's personalize your experience.</p>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/70 uppercase tracking-widest ml-1">Your Name</label>
                <div className="glass-panel ghost-border rounded-2xl p-0.5 bg-black/20">
                  <input 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full bg-transparent border-none p-4 text-white placeholder:text-white/40 focus:ring-0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/70 uppercase tracking-widest ml-1">Main Focus</label>
                <div className="glass-panel ghost-border rounded-2xl p-0.5 bg-black/20">
                  <input 
                    value={focus}
                    onChange={(e) => setFocus(e.target.value)}
                    placeholder="e.g. Physical Health, Career Growth"
                    className="w-full bg-transparent border-none p-4 text-white placeholder:text-white/40 focus:ring-0"
                  />
                </div>
              </div>
            </div>

            <div className="mt-auto flex gap-4">
              <button 
                onClick={() => setStep('welcome')}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors"
              >
                <ArrowLeft size={24} />
              </button>
              <button 
                disabled={!name.trim() || !focus.trim()}
                onClick={handleProfileSubmit}
                className="flex-1 bg-white text-background rounded-2xl font-headline font-bold text-lg disabled:opacity-50 flex items-center justify-center gap-2"
              >
                Next
                <ArrowRight size={20} />
              </button>
            </div>
          </motion.div>
        )}

        {step === 'first-track' && (
          <motion.div 
            key="track"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex-1 flex flex-col px-8 pt-20 pb-10 max-w-md mx-auto w-full space-y-10"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Target size={16} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Step 2 of 2</span>
              </div>
              <h2 className="text-4xl font-headline font-bold italic text-white">Your First Track</h2>
              <p className="text-white/80 text-sm font-medium">What's the one thing you want to build momentum in right now?</p>
            </div>

            <div className="space-y-6 overflow-y-auto no-scrollbar pr-1">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/70 uppercase tracking-widest ml-1">Track Name</label>
                <div className="glass-panel ghost-border rounded-2xl p-0.5 bg-black/20">
                  <input 
                    value={trackName}
                    onChange={(e) => setTrackName(e.target.value)}
                    placeholder="e.g. Morning Run, Deep Work"
                    className="w-full bg-transparent border-none p-4 text-white placeholder:text-white/40 focus:ring-0"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-white/70 uppercase tracking-widest ml-1">Category</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all ${
                        category === cat 
                          ? 'bg-white border-white text-background' 
                          : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-white/70 uppercase tracking-widest ml-1">Color Identity</label>
                <div className="flex gap-4">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-8 h-8 rounded-full transition-all ${
                        color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-background scale-110' : 'opacity-40'
                      }`}
                      style={{ backgroundColor: `var(--color-${c})` }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-auto flex gap-4">
              <button 
                onClick={() => setStep('profile')}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors"
              >
                <ArrowLeft size={24} />
              </button>
              <button 
                disabled={!trackName.trim() || loading}
                onClick={handleFinalSubmit}
                className="flex-1 bg-white text-background rounded-2xl font-headline font-bold text-lg disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : 'Finalize'}
                {!loading && <Check size={20} />}
              </button>
            </div>
          </motion.div>
        )}

        {step === 'success' && (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center px-8 text-center space-y-10"
          >
            <div className="relative">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-primary/20 rounded-full blur-3xl"
              />
              <div className="w-32 h-32 bg-white text-background rounded-full flex items-center justify-center shadow-2xl relative z-10">
                <Sparkles size={60} />
              </div>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-5xl font-headline font-extrabold italic text-white tracking-tight">You're Ready.</h2>
              <p className="text-white/90 max-w-xs mx-auto font-medium drop-shadow-md">
                Your first track is set. Your profile is ready. It's time to build your tide.
              </p>
            </div>

            <button 
              onClick={onComplete}
              className="w-full max-w-xs bg-white text-background py-5 rounded-2xl font-headline font-bold text-xl hover:opacity-90 active:scale-95 transition-all shadow-xl shadow-white/10"
            >
              Enter Tide
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
