import React, { useState } from 'react';
import { Dumbbell, Flower, Brain, Plus } from 'lucide-react';
import RecommendationModal from './RecommendationModal';
import SetCustomIntentionModal from './SetCustomIntentionModal';
import { motion } from 'motion/react';

interface Intention {
  id: string;
  content: string;
  icon: React.ReactNode;
  color: string;
  description: string;
  bgImage: string;
}

const intentions: Intention[] = [
  { 
    id: "1", 
    content: "Workout", 
    icon: <Dumbbell size={24} />, 
    color: "text-primary", 
    description: "Boost endorphins with a 30min session.",
    bgImage: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1000&auto=format&fit=crop"
  },
  { 
    id: "2", 
    content: "Meditation", 
    icon: <Flower size={24} />, 
    color: "text-secondary", 
    description: "Find your center. 10min mindfulness.",
    bgImage: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1000&auto=format&fit=crop"
  },
  { 
    id: "3", 
    content: "Deep Work", 
    icon: <Brain size={24} />, 
    color: "text-tertiary", 
    description: "Focus on complex tasks without distraction.",
    bgImage: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1000&auto=format&fit=crop"
  },
];

export default function IntentionCarousel() {
  const [selectedIntention, setSelectedIntention] = useState<{ content: string; description: string } | null>(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const handleSetCustom = (value: string) => {
    setIsCustomModalOpen(false);
    setSelectedIntention({
      content: value,
      description: "Custom daily intention set by you."
    });
  };

  return (
    <section className="w-full">
      <div className="flex items-center justify-between px-6 mb-4">
        <h2 className="text-xl font-headline font-bold tracking-tight">My Intentions</h2>
        <button 
          onClick={() => setIsCustomModalOpen(true)}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      
      <div className="flex gap-4 overflow-x-auto px-6 pb-4 no-scrollbar">
        {intentions.map((item) => (
          <motion.button
            key={item.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedIntention(item)}
            className="relative flex-shrink-0 w-40 aspect-[4/5] rounded-3xl overflow-hidden group shadow-xl text-left"
          >
            {/* Background Image */}
            <img 
              src={item.bgImage} 
              alt={item.content}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              referrerPolicy="no-referrer"
            />
            
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            
            {/* Content */}
            <div className="absolute inset-0 p-4 flex flex-col justify-end items-start">
              <div className="p-2 rounded-xl bg-white/20 backdrop-blur-md mb-2">
                {item.icon}
              </div>
              <span className="text-sm font-bold tracking-wide uppercase text-white drop-shadow-md">
                {item.content}
              </span>
            </div>
          </motion.button>
        ))}
      </div>

      <SetCustomIntentionModal 
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onSet={handleSetCustom}
      />

      <RecommendationModal 
        isOpen={!!selectedIntention}
        onClose={() => setSelectedIntention(null)}
        intention={selectedIntention?.content || ''}
        description={selectedIntention?.description || ''}
      />
    </section>
  );
}
