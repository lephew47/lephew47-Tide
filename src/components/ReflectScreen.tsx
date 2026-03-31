import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Plus, 
  X, 
  Trash2, 
  Edit3, 
  BookOpen, 
  AlertCircle,
  ChevronRight,
  History,
  PenTool
} from 'lucide-react';
import { format } from 'date-fns';
import { auth, db, logActivity, handleFirestoreError, OperationType } from '../firebase';
import { COLOR_PALETTE } from './CreatePathScreen';
import { 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  updateDoc
} from 'firebase/firestore';

interface Path {
  id: string;
  name: string;
  color: keyof typeof COLOR_PALETTE;
}

interface Reflection {
  id: string;
  title?: string;
  content: string;
  date: string;
  createdAt: any;
  effortPoints: number;
  pathId?: string;
}

interface ReflectScreenProps {
  onBack: () => void;
}

export default function ReflectScreen({ onBack }: ReflectScreenProps) {
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [paths, setPaths] = useState<Path[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingReflection, setEditingReflection] = useState<Reflection | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedPathId, setSelectedPathId] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(
      collection(db, 'users', user.uid, 'reflections'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Reflection[];
      setReflections(data);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = collection(db, 'users', user.uid, 'paths');
    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Path[];
      setPaths(data);
    });

    return () => unsubscribe();
  }, []);

  const openNewReflection = () => {
    setIsEditing(false);
    setEditingReflection(null);
    setTitle('');
    setContent('');
    setSelectedPathId(undefined);
    setModalVisible(true);
  };

  const openEditReflection = (reflection: Reflection) => {
    setIsEditing(true);
    setEditingReflection(reflection);
    setTitle(reflection.title || '');
    setContent(reflection.content);
    setSelectedPathId(reflection.pathId);
    setModalVisible(true);
  };

  const handleSave = async () => {
    const user = auth.currentUser;
    if (!user) return;
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      const reflectionData = {
        title: title.trim() || 'Untitled Reflection',
        content: content.trim(),
        date: format(new Date(), 'yyyy-MM-dd'),
        createdAt: serverTimestamp(),
        effortPoints: 50,
        pathId: selectedPathId || null,
      };

      if (isEditing && editingReflection) {
        const refDoc = doc(db, 'users', user.uid, 'reflections', editingReflection.id);
        await updateDoc(refDoc, reflectionData);
        await logActivity('reflection_updated', `Updated reflection: ${reflectionData.title}`, { title: reflectionData.title });
      } else {
        const path = `users/${user.uid}/reflections`;
        await addDoc(collection(db, 'users', user.uid, 'reflections'), reflectionData);
        await logActivity('reflection_added', `Recorded new reflection: ${reflectionData.title}`, { title: reflectionData.title });
      }

      setModalVisible(false);
      setTitle('');
      setContent('');
      setSelectedPathId(undefined);
      setIsEditing(false);
      setEditingReflection(null);
    } catch (err) {
      const path = isEditing && editingReflection ? `users/${user.uid}/reflections/${editingReflection.id}` : `users/${user.uid}/reflections`;
      handleFirestoreError(err, isEditing ? OperationType.UPDATE : OperationType.CREATE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const reflectionToDelete = reflections.find(r => r.id === id);
      const path = `users/${user.uid}/reflections/${id}`;
      await deleteDoc(doc(db, 'users', user.uid, 'reflections', id));
      if (reflectionToDelete) {
        await logActivity('reflection_deleted', `Deleted reflection: ${reflectionToDelete.title}`, { title: reflectionToDelete.title });
      }
      setDeleteConfirmId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/reflections/${id}`);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: "100%" }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed inset-0 z-[100] overflow-y-auto bg-background p-6 pb-32"
    >
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button onClick={onBack} className="p-2 text-white hover:bg-white/10 rounded-xl transition-colors">
            <ArrowLeft size={28} />
          </button>
          <h2 className="text-2xl font-black text-white tracking-tight">The Chronicle</h2>
          <div className="w-11" />
        </div>

        <div className="text-center mb-10">
          <p className="text-white/60 text-xs italic font-medium px-4 tracking-wide leading-relaxed">
            a long-term narrative of your personal evolution, one thought at a time.
          </p>
          
          <button 
            onClick={openNewReflection}
            className="mt-8 flex items-center gap-3 bg-white px-10 py-4 rounded-full text-background font-black text-lg shadow-[0_10px_30px_rgba(255,255,255,0.1)] hover:scale-105 active:scale-95 transition-all mx-auto"
          >
            <Edit3 size={24} />
            Write New Reflection
          </button>
        </div>

        {/* Reflections list */}
        <div className="space-y-6">
            {reflections.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-8 border border-white/10">
                <BookOpen size={40} className="text-white/20" />
              </div>
              <h3 className="text-2xl font-black text-white mb-2">The ink is waiting...</h3>
              <p className="text-white/40 text-sm italic max-w-[280px] leading-relaxed">
                "Journaling is like whispering to one's self and listening at the same time."
              </p>
            </div>
          ) : (
            reflections.map((log) => {
              const path = paths.find(t => t.id === log.pathId);
              const pathColor = path ? COLOR_PALETTE[path.color] : null;

              return (
                <div key={log.id} className="glass-card rounded-[2.5rem] p-7 border border-white/10 relative overflow-hidden shadow-xl">
                  <div className="flex items-center gap-4 mb-5">
                    <div className="h-[1px] flex-1 bg-white/10" />
                    <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">
                      {format(new Date(log.date), 'MMMM d, yyyy')}
                    </span>
                    <div className="h-[1px] flex-1 bg-white/10" />
                  </div>

                  <h3 className="text-xl font-black text-white mb-3 tracking-tight">{log.title}</h3>

                  <div className="flex flex-wrap gap-2 mb-5">
                    {path && (
                      <div 
                        className="px-3 py-1 rounded-full border text-[10px] font-bold"
                        style={{ 
                          backgroundColor: `${pathColor?.bg}22`, 
                          borderColor: `${pathColor?.bg}44`,
                          color: pathColor?.bg 
                        }}
                      >
                        {path.name}
                      </div>
                    )}
                    <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
                      <span className="text-[10px] font-bold text-primary">
                        +{log.effortPoints} Effort
                      </span>
                    </div>
                  </div>

                  <div className="bg-white/5 rounded-2xl p-5 mb-6 border border-white/5">
                    <p className="text-white/80 text-sm leading-relaxed italic">
                      "{log.content}"
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div className="flex items-center gap-2 text-white/30">
                      <History size={12} />
                      <span className="text-[10px] font-bold">
                        {log.createdAt ? format(log.createdAt.toDate(), 'h:mm a') : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-5">
                      <button 
                        onClick={() => openEditReflection(log)}
                        className="text-[10px] font-black text-primary uppercase tracking-widest hover:text-primary-container transition-colors"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => setDeleteConfirmId(log.id)}
                        className="text-[10px] font-black text-red-400/70 uppercase tracking-widest hover:text-red-400 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* New/Edit Modal */}
      <AnimatePresence>
        {modalVisible && (
          <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4">
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="w-full max-w-lg bg-surface-container-high/95 backdrop-blur-3xl rounded-t-[3rem] sm:rounded-[3rem] p-8 pb-12 shadow-2xl border-t border-white/10 flex flex-col max-h-[95vh]"
            >
              {/* Drag Handle */}
              <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-8 flex-shrink-0" />

              <div className="flex items-center justify-between mb-8 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                    <PenTool size={20} className="text-primary" />
                  </div>
                  <h3 className="text-2xl font-black text-white tracking-tight">
                    {isEditing ? 'Refine Entry' : 'New Reflection'}
                  </h3>
                </div>
                <button 
                  onClick={() => setModalVisible(false)} 
                  className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6 overflow-y-auto no-scrollbar pr-1">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Title (Optional)</label>
                  <input
                    type="text"
                    placeholder="Capture the essence..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-white/10 border border-white/10 rounded-2xl p-5 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Your Thoughts</label>
                  <textarea
                    placeholder="What insights did you gain today?"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full bg-white/10 border border-white/10 rounded-2xl p-5 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all h-48 resize-none font-medium leading-relaxed"
                  />
                </div>

                {paths.length > 0 && (
                  <div className="py-2">
                    <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-4 ml-1">Link to Growth Path</p>
                    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                      {paths.map((t) => {
                        const tColor = COLOR_PALETTE[t.color];
                        const isSelected = selectedPathId === t.id;
                        return (
                          <button
                            key={t.id}
                            onClick={() => setSelectedPathId(isSelected ? undefined : t.id)}
                            className={`px-5 py-3 rounded-2xl border text-xs font-black whitespace-nowrap transition-all flex items-center gap-2 ${
                              isSelected 
                                ? 'shadow-lg scale-105' 
                                : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'
                            }`}
                            style={isSelected ? { 
                              backgroundColor: tColor.bg, 
                              borderColor: tColor.bg,
                              color: '#070d1f'
                            } : {}}
                          >
                            <div 
                              className={`w-2 h-2 rounded-full ${isSelected ? 'bg-surface' : ''}`} 
                              style={!isSelected ? { backgroundColor: tColor.bg } : {}}
                            />
                            {t.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-8 mt-auto flex-shrink-0">
                <button
                  onClick={handleSave}
                  disabled={!content.trim() || isSubmitting}
                  className="w-full bg-primary hover:bg-primary-container disabled:opacity-50 py-5 rounded-[2rem] text-surface font-black text-xl transition-all active:scale-95 shadow-2xl shadow-primary/20 flex items-center justify-center gap-3"
                >
                  {isSubmitting ? (
                    <div className="w-6 h-6 border-3 border-surface border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <BookOpen size={24} />
                      {isEditing ? 'Update Chronicle' : 'Record Reflection'}
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm glass-card rounded-[2.5rem] p-8 text-center border border-white/10"
            >
              <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={40} className="text-red-400" />
              </div>
              <h3 className="text-2xl font-black text-white mb-3">Remove reflection?</h3>
              <p className="text-white/60 text-sm mb-8">This cannot be undone. Your evolution is permanent, but this record doesn't have to be.</p>
              
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setDeleteConfirmId(null)}
                  className="py-4 rounded-2xl bg-white/5 text-white font-bold hover:bg-white/10 transition-all"
                >
                  Keep It
                </button>
                <button 
                  onClick={() => handleDelete(deleteConfirmId)}
                  className="py-4 rounded-2xl bg-red-500 text-white font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20"
                >
                  Remove
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
