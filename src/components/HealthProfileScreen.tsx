import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Heart, Scale, Ruler, Activity, Save, Loader2 } from 'lucide-react';
import { saveHealthProfile, db, auth } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

interface HealthProfileScreenProps {
  onBack: () => void;
}

export default function HealthProfileScreen({ onBack }: HealthProfileScreenProps) {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    weight: '',
    height: '',
    age: '',
    activityLevel: 'moderate',
    goals: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const profileRef = doc(db, "users", user.uid, "profile", "health");
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          setFormData(snap.data() as any);
        }
      } catch (error) {
        console.error("Failed to fetch health profile:", error);
      } finally {
        setFetching(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await saveHealthProfile(formData);
      onBack();
    } catch (error) {
      console.error("Failed to save profile:", error);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="fixed inset-0 z-[100] bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: "100%" }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: "100%" }}
      className="fixed inset-0 z-[100] overflow-y-auto bg-background p-6"
    >
      <div className="atmosphere-glow" />
      <div className="max-w-lg mx-auto pb-32 relative z-10">
        <div className="flex items-center gap-6 mb-12 pt-4">
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onBack} 
            className="w-12 h-12 flex items-center justify-center text-white bg-white/5 border border-white/5 rounded-2xl transition-all shadow-lg"
          >
            <ArrowLeft size={24} />
          </motion.button>
          <h2 className="text-2xl font-headline font-extrabold text-white tracking-tight text-glow">Health Profile</h2>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-[2rem] p-8 border border-white/5 mb-12 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-white/60 mb-6 border border-white/5 shadow-inner">
            <Heart size={28} />
          </div>
          <h3 className="text-lg font-headline font-bold text-white mb-2 tracking-tight">Personal Vitals</h3>
          <p className="text-[10px] italic font-bold text-on-surface-variant uppercase tracking-[0.2em]">Physical metrics</p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] ml-1">Weight (kg)</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-0.5 transition-all focus-within:ring-1 focus-within:ring-primary-container/50">
                <div className="flex items-center px-5 py-4 gap-4">
                  <Scale size={20} className="text-white/20" />
                  <input 
                    type="number" 
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: e.target.value})}
                    placeholder="70" 
                    className="bg-transparent border-none text-white placeholder:text-white/10 focus:ring-0 w-full p-0 font-headline font-bold text-lg"
                  />
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] ml-1">Height (cm)</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-0.5 transition-all focus-within:ring-1 focus-within:ring-primary-container/50">
                <div className="flex items-center px-5 py-4 gap-4">
                  <Ruler size={20} className="text-white/20" />
                  <input 
                    type="number" 
                    value={formData.height}
                    onChange={(e) => setFormData({...formData, height: e.target.value})}
                    placeholder="175" 
                    className="bg-transparent border-none text-white placeholder:text-white/10 focus:ring-0 w-full p-0 font-headline font-bold text-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] ml-1">Activity Level</label>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-0.5 transition-all focus-within:ring-1 focus-within:ring-primary-container/50">
              <div className="flex items-center px-5 py-4 gap-4">
                <Activity size={20} className="text-white/20" />
                <select 
                  value={formData.activityLevel}
                  onChange={(e) => setFormData({...formData, activityLevel: e.target.value})}
                  className="bg-transparent border-none text-white focus:ring-0 w-full p-0 appearance-none font-headline font-bold text-lg cursor-pointer"
                >
                  <option value="sedentary" className="bg-[#0f172a] text-white">Sedentary</option>
                  <option value="light" className="bg-[#0f172a] text-white">Lightly Active</option>
                  <option value="moderate" className="bg-[#0f172a] text-white">Moderately Active</option>
                  <option value="very" className="bg-[#0f172a] text-white">Very Active</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] ml-1">Health Goals</label>
            <div className="bg-white/5 border border-white/10 rounded-[2rem] p-0.5 transition-all focus-within:ring-1 focus-within:ring-primary-container/50">
              <textarea 
                value={formData.goals}
                onChange={(e) => setFormData({...formData, goals: e.target.value})}
                placeholder="What are you working towards?" 
                rows={4}
                className="bg-transparent border-none text-white placeholder:text-white/10 focus:ring-0 w-full p-6 resize-none font-body font-bold text-base leading-relaxed"
              />
            </div>
          </div>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-white disabled:opacity-50 disabled:cursor-not-allowed py-5 rounded-[2rem] text-background font-headline font-extrabold text-sm uppercase tracking-[0.2em] shadow-2xl transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : (
              <span className="text-glow-dark">Save Profile</span>
            )}
          </motion.button>
        </form>
      </div>
    </motion.div>
  );
}
