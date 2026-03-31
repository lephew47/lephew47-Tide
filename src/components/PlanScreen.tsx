import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Trash2, 
  Clock, 
  Zap,
  ArrowLeft
} from 'lucide-react';
import { 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  format, 
  isSameDay, 
  isToday, 
  addMonths, 
  subMonths,
  startOfWeek,
  endOfWeek
} from 'date-fns';
import { auth, db, logActivity, handleFirestoreError, OperationType } from '../firebase';
import { 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp 
} from 'firebase/firestore';

interface CalendarEvent {
  id: string;
  date: string; // yyyy-MM-dd
  title: string;
  description?: string;
}

interface PlanScreenProps {
  onBack: () => void;
}

export default function PlanScreen({ onBack }: PlanScreenProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(collection(db, "users", user.uid, "plans"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const eventsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CalendarEvent[];
      setEvents(eventsData);
    });

    return () => unsubscribe();
  }, []);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const days = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const changeMonth = (offset: number) => {
    setCurrentMonth(prev => offset > 0 ? addMonths(prev, offset) : subMonths(prev, -offset));
  };

  const handleDayPress = (day: Date) => {
    setSelectedDay(day);
    setModalVisible(true);
  };

  const handleAddEvent = async () => {
    if (!selectedDay || !eventTitle.trim()) return;

    const user = auth.currentUser;
    if (!user) return;

    setIsSubmitting(true);
    try {
      const path = `users/${user.uid}/plans`;
      await addDoc(collection(db, "users", user.uid, "plans"), {
        date: format(selectedDay, 'yyyy-MM-dd'),
        title: eventTitle.trim(),
        description: eventDesc.trim() || "",
        createdAt: serverTimestamp(),
      });
      await logActivity('plan_added', `Scheduled plan: ${eventTitle.trim()}`, { title: eventTitle.trim(), date: format(selectedDay, 'yyyy-MM-dd') });
      setModalVisible(false);
      setEventTitle('');
      setEventDesc('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/plans`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const planToDelete = events.find(e => e.id === id);
      const path = `users/${user.uid}/plans/${id}`;
      await deleteDoc(doc(db, "users", user.uid, "plans", id));
      if (planToDelete) {
        await logActivity('plan_deleted', `Removed scheduled plan: ${planToDelete.title}`, { title: planToDelete.title });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/plans/${id}`);
    }
  };

  const dayEvents = (day: Date) =>
    events.filter((e) => e.date === format(day, 'yyyy-MM-dd'));

  return (
    <motion.div 
      initial={{ opacity: 0, y: "100%" }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed inset-0 z-[100] overflow-y-auto bg-background p-6 pb-32"
    >
      <div className="atmosphere-glow" />
      <div className="max-w-lg mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-10 pt-4">
          <button onClick={onBack} className="p-2 text-white hover:bg-white/10 rounded-xl transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-2xl font-headline font-extrabold text-white tracking-tight text-glow">Timeline</h2>
          <div className="w-10" />
        </div>

        <div className="text-center mb-10">
          <p className="text-on-surface-variant text-[10px] uppercase tracking-[0.3em] font-bold mb-6">Every dot is an investment in yourself</p>
          
          <div className="flex items-center justify-center gap-6 bg-white/5 border border-white/10 backdrop-blur-xl rounded-full py-3 px-6 w-fit mx-auto shadow-xl">
            <button onClick={() => changeMonth(-1)} className="text-white/60 hover:text-white hover:scale-110 transition-all">
              <ChevronLeft size={20} />
            </button>
            <span className="text-white font-headline font-extrabold text-sm min-w-[140px] uppercase tracking-widest">
              {format(currentMonth, 'MMMM yyyy')}
            </span>
            <button onClick={() => changeMonth(1)} className="text-white/60 hover:text-white hover:scale-110 transition-all">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="glass-panel rounded-[3rem] p-8 border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          
          <div className="grid grid-cols-7 gap-1 mb-6">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center text-[9px] font-bold text-on-surface-variant uppercase tracking-widest">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-3">
            {days.map((day) => {
              const isCurrentMonth = isSameDay(startOfMonth(day), monthStart);
              const today = isToday(day);
              const eventsOnDay = dayEvents(day);

              return (
                <motion.button
                  key={day.toISOString()}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDayPress(day)}
                  className={`aspect-[1/1.2] rounded-2xl border p-1 flex flex-col items-center justify-between transition-all relative ${
                    isCurrentMonth ? 'opacity-100' : 'opacity-20'
                  } ${
                    today 
                      ? 'bg-primary-container/20 border-primary-container shadow-[0_0_20px_rgba(133,173,255,0.2)]' 
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <span className={`text-[10px] font-extrabold mt-1 ${today ? 'text-primary-container' : 'text-white/70'}`}>
                    {format(day, 'd')}
                  </span>
                  
                  <div className="flex flex-wrap justify-center gap-1 mb-1.5">
                    {eventsOnDay.slice(0, 4).map((e) => (
                      <div key={e.id} className="w-1 h-1 rounded-full bg-secondary-container shadow-[0_0_5px_rgba(144,147,255,0.5)]" />
                    ))}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-2 gap-4 mt-8">
          <div className="glass-panel rounded-[2rem] p-6 border border-white/10 shadow-xl">
            <Clock className="text-primary-container mb-4" size={24} />
            <h4 className="text-white font-headline font-bold text-xs uppercase tracking-widest mb-2">Future Intentions</h4>
            <p className="text-on-surface-variant text-[10px] leading-relaxed font-body">
              Tap any date to plan ahead. We'll remind you to keep the momentum flowing.
            </p>
          </div>

          <div className="glass-panel rounded-[2rem] p-6 border border-white/10 shadow-xl">
            <Zap className="text-secondary-container mb-4" size={24} />
            <h4 className="text-white font-headline font-bold text-xs uppercase tracking-widest mb-2">Visual Guidance</h4>
            <div className="space-y-3 mt-4">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-primary-container shadow-[0_0_10px_rgba(133,173,255,0.4)]" />
                <span className="text-[9px] font-bold text-on-surface-variant uppercase tracking-widest">Past Effort</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-secondary-container shadow-[0_0_10px_rgba(144,147,255,0.4)]" />
                <span className="text-[9px] font-bold text-on-surface-variant uppercase tracking-widest">Scheduled Plans</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Plan Modal */}
      <AnimatePresence>
        {modalVisible && (
          <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/60 backdrop-blur-md p-4">
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="w-full max-w-lg bg-[#0f172a]/90 backdrop-blur-3xl rounded-t-[3rem] p-8 pb-12 shadow-2xl border-t border-white/10 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-xl font-headline font-extrabold text-white tracking-tight">
                  Plan for {selectedDay ? format(selectedDay, 'MMM d, yyyy') : ''}
                </h3>
                <button onClick={() => setModalVisible(false)} className="p-2 text-white/40 hover:text-white transition-colors">
                  <X size={24} />
                </button>
              </div>

              {/* Existing plans */}
              <div className="space-y-3 mb-10 max-h-48 overflow-y-auto no-scrollbar">
                {selectedDay && dayEvents(selectedDay).map((e) => (
                  <div key={e.id} className="flex items-center justify-between bg-white/5 border border-white/10 p-5 rounded-2xl group hover:bg-white/10 transition-all">
                    <div className="flex flex-col">
                      <span className="text-white font-bold text-sm">{e.title}</span>
                      {e.description && <span className="text-on-surface-variant text-[10px] mt-1">{e.description}</span>}
                    </div>
                    <button onClick={() => handleDeleteEvent(e.id)} className="text-red-400/40 hover:text-red-400 p-2 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                {selectedDay && dayEvents(selectedDay).length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-on-surface-variant text-[10px] uppercase tracking-widest font-bold">No plans scheduled for this day</p>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] ml-1">Plan Title</label>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-0.5 focus-within:ring-1 focus-within:ring-primary-container/50">
                    <input
                      type="text"
                      placeholder="e.g. Morning run, Deep work session"
                      value={eventTitle}
                      onChange={(e) => setEventTitle(e.target.value)}
                      className="w-full bg-transparent border-none rounded-2xl p-4 text-white placeholder:text-white/20 focus:ring-0 transition-all font-body font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] ml-1">Notes (Optional)</label>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-0.5 focus-within:ring-1 focus-within:ring-primary-container/50">
                    <textarea
                      placeholder="Add reminders or details..."
                      value={eventDesc}
                      onChange={(e) => setEventDesc(e.target.value)}
                      className="w-full bg-transparent border-none rounded-2xl p-4 text-white placeholder:text-white/20 focus:ring-0 transition-all h-24 resize-none font-body"
                    />
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddEvent}
                  disabled={!eventTitle.trim() || isSubmitting}
                  className="w-full bg-white disabled:opacity-50 py-5 rounded-[2rem] text-background font-headline font-extrabold text-sm uppercase tracking-widest shadow-2xl transition-all"
                >
                  {isSubmitting ? 'Scheduling...' : 'Schedule Plan'}
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
