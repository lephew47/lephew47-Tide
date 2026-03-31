import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Activity as ActivityIcon, 
  Clock, 
  Calendar, 
  PlusCircle, 
  MinusCircle, 
  Edit, 
  CheckCircle2,
  Filter,
  Search,
  ChevronRight
} from 'lucide-react';
import { format, startOfDay, isSameDay } from 'date-fns';
import { auth, db } from '../firebase';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot,
  limit,
  where
} from 'firebase/firestore';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

interface ActivityLog {
  id: string;
  type: string;
  description: string;
  createdAt: any;
  metadata?: any;
}

interface StatsScreenProps {
  onBack: () => void;
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'path_created': return <PlusCircle className="text-emerald-400" size={18} />;
    case 'plan_added': return <Calendar className="text-blue-400" size={18} />;
    case 'plan_deleted': return <MinusCircle className="text-red-400" size={18} />;
    case 'reflection_added': return <CheckCircle2 className="text-primary" size={18} />;
    case 'reflection_updated': return <Edit className="text-amber-400" size={18} />;
    case 'reflection_deleted': return <TrashIcon className="text-red-400" size={18} />;
    case 'path_completed': return <ZapIcon className="text-yellow-400" size={18} />;
    default: return <ActivityIcon className="text-white/40" size={18} />;
  }
};

const TrashIcon = ({ className, size }: { className?: string, size?: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size || 24} 
    height={size || 24} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
  </svg>
);

const ZapIcon = ({ className, size }: { className?: string, size?: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size || 24} 
    height={size || 24} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
  </svg>
);

interface Path {
  id: string;
  name: string;
  momentum: number;
  totalEffort: number;
}

export default function StatsScreen({ onBack }: StatsScreenProps) {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [paths, setPaths] = useState<Path[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Fetch Activities
    const qActivities = query(
      collection(db, 'users', user.uid, 'activities'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubActivities = onSnapshot(qActivities, (snap) => {
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as ActivityLog[];
      setActivities(data);
    });

    // Fetch Paths for P_total
    const qPaths = collection(db, 'users', user.uid, 'paths');
    const unsubPaths = onSnapshot(qPaths, (snap) => {
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Path[];
      setPaths(data);
      setLoading(false);
    });

    return () => {
      unsubActivities();
      unsubPaths();
    };
  }, []);

  const totalLifetimeProgress = paths.reduce((sum, t) => sum + (t.totalEffort || 0), 0);
  const averageMomentum = paths.length > 0 
    ? paths.reduce((sum, t) => sum + (t.momentum || 0), 0) / paths.length 
    : 0;

  // Process data for the momentum chart
  const chartData = useMemo(() => {
    if (activities.length === 0 || paths.length === 0) return { data: [], paths: [] };

    // Filter for path completions and sort by date ascending
    const completions = activities
      .filter(a => a.type === 'path_completed' && a.createdAt)
      .sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis());

    if (completions.length === 0) return [];

    // Group by date to avoid too many points if multiple actions in a day
    // But for momentum, we might want to see every step.
    // Let's group by day for a cleaner trend line.
    const dailyData: { [key: string]: any } = {};
    const pathNames = new Set<string>();

    completions.forEach(activity => {
      const date = format(activity.createdAt.toDate(), 'MMM d');
      const pathName = activity.metadata?.pathName || 'Unknown Path';
      const momentum = activity.metadata?.momentum || 0;
      pathNames.add(pathName);

      if (!dailyData[date]) {
        dailyData[date] = { date };
      }
      // If multiple completions in a day, take the last one (most recent momentum)
      dailyData[date][pathName] = momentum;
    });

    // Fill in gaps for paths that weren't completed on a specific day
    // (Carry forward the last known momentum)
    const sortedDates = Object.keys(dailyData);
    const result = sortedDates.map((date, index) => {
      const entry = dailyData[date];
      if (index > 0) {
        const prevEntry = dailyData[sortedDates[index - 1]];
        pathNames.forEach(name => {
          if (entry[name] === undefined) {
            entry[name] = prevEntry[name] || 0;
          }
        });
      }
      return entry;
    });

    return { data: result, paths: Array.from(pathNames) };
  }, [activities, paths]);

  const filteredActivities = filter === 'all' 
    ? activities 
    : activities.filter(a => a.type.startsWith(filter));

  return (
    <motion.div 
      initial={{ opacity: 0, x: "100%" }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed inset-0 z-[100] overflow-y-auto p-6 pb-32 relative"
    >
      <div className="atmosphere-glow" />
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <button onClick={onBack} className="p-2 text-white hover:bg-white/10 rounded-xl transition-colors">
            <ArrowLeft size={28} />
          </button>
          <h2 className="text-2xl font-headline font-bold text-white tracking-tight italic">Activity Nexus</h2>
          <div className="w-11" />
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="glass-card rounded-3xl p-6 border border-white/10">
            <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest block mb-2">Lifetime Progress</span>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-headline font-bold text-white italic">{totalLifetimeProgress.toFixed(0)}</span>
              <span className="text-[10px] font-bold text-white/40 mb-1.5 uppercase tracking-widest">Units</span>
            </div>
          </div>
          <div className="glass-card rounded-3xl p-6 border border-white/10">
            <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest block mb-2">Avg Momentum</span>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-headline font-bold text-white italic">{averageMomentum.toFixed(1)}</span>
              <span className="text-[10px] font-bold text-white/40 mb-1.5 uppercase tracking-widest">Score</span>
            </div>
          </div>
        </div>

        {/* Momentum Trend Chart */}
        {chartData.data && chartData.data.length > 0 && (
          <div className="glass-card rounded-3xl p-6 border border-white/10 mb-10 overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest block mb-1">Momentum Trend</span>
                <h3 className="text-sm font-bold text-white italic">Growth Velocity</h3>
              </div>
              <ActivityIcon size={16} className="text-primary/60" />
            </div>
            
            <div className="h-[200px] w-full -ml-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.data}>
                  <defs>
                    {chartData.paths.map((path, i) => (
                      <linearGradient key={`grad-${i}`} id={`color-${i}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={`hsl(${i * 137.5 % 360}, 70%, 60%)`} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={`hsl(${i * 137.5 % 360}, 70%, 60%)`} stopOpacity={0}/>
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 'bold' }}
                    dy={10}
                  />
                  <YAxis 
                    hide 
                    domain={[0, 'auto']}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 15, 15, 0.9)', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      color: '#fff'
                    }}
                    itemStyle={{ color: '#fff' }}
                    cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
                  />
                  {chartData.paths.map((path, i) => (
                    <Area
                      key={path}
                      type="monotone"
                      dataKey={path}
                      stroke={`hsl(${i * 137.5 % 360}, 70%, 60%)`}
                      fillOpacity={1}
                      fill={`url(#color-${i})`}
                      strokeWidth={2}
                      dot={{ r: 3, fill: `hsl(${i * 137.5 % 360}, 70%, 60%)`, strokeWidth: 0 }}
                      activeDot={{ r: 5, strokeWidth: 0 }}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
            
            <div className="flex flex-wrap gap-3 mt-4">
              {chartData.paths.map((path, i) => (
                <div key={path} className="flex items-center gap-1.5">
                  <div 
                    className="w-1.5 h-1.5 rounded-full" 
                    style={{ backgroundColor: `hsl(${i * 137.5 % 360}, 70%, 60%)` }} 
                  />
                  <span className="text-[9px] font-bold text-white/40 uppercase tracking-tighter">{path}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar mb-8 pb-2">
          {[
            { id: 'all', label: 'All Activity' },
            { id: 'path', label: 'Paths' },
            { id: 'plan', label: 'Plans' },
            { id: 'reflection', label: 'Journal' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all whitespace-nowrap ${
                filter === item.id 
                  ? 'bg-white border-white text-background shadow-lg shadow-white/10' 
                  : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Activity Log */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin" />
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="text-center py-20">
              <ActivityIcon size={48} className="text-white/10 mx-auto mb-4" />
              <p className="text-white/40 font-bold italic">No activities recorded yet.</p>
            </div>
          ) : (
            filteredActivities.map((activity) => (
              <motion.div 
                key={activity.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-5 border border-white/5 flex items-start gap-4 hover:border-white/10 transition-all group"
              >
                <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0 border border-white/5 group-hover:bg-white/10 transition-all text-white/60">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">
                      {activity.type.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-1.5 text-white/20">
                      <Clock size={10} />
                      <span className="text-[10px] font-bold">
                        {activity.createdAt ? format(activity.createdAt.toDate(), 'MMM d, HH:mm') : '...'}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-white/80 font-medium leading-relaxed">
                    {activity.description}
                  </p>
                  {activity.metadata?.category && (
                    <span className="inline-block mt-2 px-2 py-0.5 bg-white/5 rounded text-[9px] font-bold text-white/40 uppercase tracking-tighter">
                      {activity.metadata.category}
                    </span>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
}
