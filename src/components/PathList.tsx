import React from 'react';
import { Activity, BookText, CheckCircle2, Trash2, AlertTriangle } from 'lucide-react';

export interface Path {
  id: string;
  name: string;
  momentum: number;
  category: string;
  color: string;
  mva: string;
}

interface PathListProps {
  paths: Path[];
  onCompletePath?: (id: string, name: string, duration: number, impact: number) => void;
  onRemovePath?: (id: string) => void;
}

export default function PathList({ paths, onCompletePath, onRemovePath }: PathListProps) {
  const [loggingPath, setLoggingPath] = React.useState<{id: string, name: string} | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState<{id: string, name: string} | null>(null);
  const [duration, setDuration] = React.useState(15);
  const [impact, setImpact] = React.useState(1.0);

  const handleLog = () => {
    if (loggingPath) {
      onCompletePath?.(loggingPath.id, loggingPath.name, duration, impact);
      setLoggingPath(null);
      setDuration(15);
      setImpact(1.0);
    }
  };

  const handleDelete = () => {
    if (confirmDelete) {
      onRemovePath?.(confirmDelete.id);
      setConfirmDelete(null);
    }
  };

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <span className="text-[0.6875rem] uppercase tracking-[0.1em] text-white/60 font-bold">Active Paths</span>
        <h3 className="text-2xl font-headline font-bold text-white tracking-tight italic">Consistency</h3>
      </div>
      <div className="space-y-4">
        {paths.map((path) => (
          <div key={path.id} className="p-5 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-between group hover:bg-white/10 transition-all">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-white/10 text-white`}>
                {path.name === 'Fitness' ? <Activity size={24} /> : <BookText size={24} />}
              </div>
              <div>
                <h5 className="text-white font-bold font-headline">{path.name}</h5>
                <p className="text-[0.6875rem] uppercase tracking-wider text-white/50 font-bold">{path.category} • {path.mva}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right mr-2">
                <span className="block text-lg font-headline font-bold text-white">{path.momentum.toFixed(1)}</span>
                <div className="w-16 h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                  <div 
                    className={`h-full bg-white`} 
                    style={{ width: `${Math.min(path.momentum, 100)}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setLoggingPath({id: path.id, name: path.name})}
                  className="w-10 h-10 bg-white/5 hover:bg-white/20 hover:text-white rounded-full flex items-center justify-center transition-all text-white/20"
                  title="Log Action"
                >
                  <CheckCircle2 size={20} />
                </button>

                <button 
                  onClick={() => setConfirmDelete({id: path.id, name: path.name})}
                  className="w-10 h-10 bg-white/5 hover:bg-red-500/20 hover:text-red-400 rounded-full flex items-center justify-center transition-all text-white/10"
                  title="Remove Path"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Log Modal */}
      {loggingPath && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-md p-6">
          <div className="w-full max-w-sm glass-card rounded-[2.5rem] p-8 border border-white/20 shadow-2xl">
            <h3 className="text-xl font-headline font-bold text-white mb-2 italic">Log Action: {loggingPath.name}</h3>
            <p className="text-white/60 text-xs mb-6">How much effort did you invest today?</p>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Duration (Minutes)</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="range" min="1" max="180" step="5" 
                    value={duration} onChange={(e) => setDuration(parseInt(e.target.value))}
                    className="flex-1 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                  />
                  <span className="text-white font-bold w-12 text-right">{duration}m</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Impact Multiplier</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="range" min="0.5" max="2.0" step="0.1" 
                    value={impact} onChange={(e) => setImpact(parseFloat(e.target.value))}
                    className="flex-1 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                  />
                  <span className="text-white font-bold w-12 text-right">{impact.toFixed(1)}x</span>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setLoggingPath(null)}
                  className="flex-1 py-4 rounded-2xl bg-white/5 text-white font-bold hover:bg-white/10 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleLog}
                  className="flex-1 py-4 rounded-2xl bg-white text-background font-headline font-bold shadow-lg shadow-white/10 hover:scale-105 active:scale-95 transition-all"
                >
                  Log Effort
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-md p-6">
          <div className="w-full max-w-sm glass-card rounded-[2.5rem] p-8 border border-white/20 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 flex items-center justify-center text-red-400 mb-6">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-xl font-headline font-bold text-white mb-2 italic">Remove Path?</h3>
            <p className="text-white/60 text-xs mb-8 leading-relaxed">
              Are you sure you want to remove <span className="text-white font-bold">"{confirmDelete.name}"</span>? 
              This will permanently delete the path and all its momentum history.
            </p>
            
            <div className="flex gap-3">
              <button 
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-4 rounded-2xl bg-white/5 text-white font-bold hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete}
                className="flex-1 py-4 rounded-2xl bg-red-500 text-white font-headline font-bold shadow-lg shadow-red-500/20 hover:scale-105 active:scale-95 transition-all"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
