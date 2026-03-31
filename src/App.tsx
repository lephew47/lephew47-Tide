import React, { useState, useEffect } from 'react';
import TopAppBar from './components/TopAppBar';
import BottomNavBar from './components/BottomNavBar';
import HeroMomentumCard from './components/HeroMomentumCard';
import QuickActionsRow from './components/QuickActionsRow';
import IntentionCarousel from './components/IntentionCarousel';
import PathList, { Path } from './components/PathList';
import CreatePathScreen from './components/CreatePathScreen';
import PlanScreen from './components/PlanScreen';
import ReflectScreen from './components/ReflectScreen';
import StatsScreen from './components/StatsScreen';
import AuthScreen from './components/AuthScreen';
import PathsScreen from './components/PathsScreen';
import HealthProfileScreen from './components/HealthProfileScreen';
import { auth, db, signIn, logOut, logActivity, handleFirestoreError, OperationType, completePathAction, deletePath } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<'home' | 'create' | 'plan' | 'reflect' | 'stats' | 'paths' | 'health'>('home');
  const [userPaths, setUserPaths] = useState<Path[]>([]);
  
  const momentum = userPaths.length > 0 
    ? Math.round(userPaths.reduce((acc, t) => acc + t.momentum, 0) / userPaths.length) 
    : 0;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setUserPaths([]);
      return;
    }

    const q = query(
      collection(db, "users", user.uid, "paths"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const pathsData: Path[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Path, "id">),
      }));
      setUserPaths(pathsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/paths`);
    });

    return () => unsubscribe();
  }, [user]);

  const handleCompletePath = async (pathId: string, pathName: string, duration: number, impact: number) => {
    if (!user) return;

    try {
      await completePathAction(pathId, duration, impact);
    } catch (error) {
      // Error handled inside completePathAction
    }
  };

  const handleRemovePath = async (pathId: string) => {
    if (!user) return;

    try {
      await deletePath(pathId);
    } catch (error) {
      // Error handled inside deletePath
    }
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen text-on-surface selection:bg-primary/30 overflow-x-hidden relative">
      <div className="atmosphere-glow" />
      <AnimatePresence mode="wait">
        {currentScreen === 'home' && (
          <motion.div 
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col min-h-screen"
          >
            <TopAppBar onNavigate={(screen) => setCurrentScreen(screen as any)} onLogout={logOut} />
            
            <main className="flex-1 pt-24 pb-32 space-y-10">
              <div className="px-6">
                <HeroMomentumCard momentum={momentum} />
              </div>
              
              <QuickActionsRow 
                onAddPath={() => setCurrentScreen('create')} 
                onPlan={() => setCurrentScreen('plan')}
                onReflect={() => setCurrentScreen('reflect')}
              />
              
              <IntentionCarousel />
              
              <div className="px-6">
                {userPaths.length > 0 ? (
                  <PathList 
                    paths={userPaths} 
                    onCompletePath={handleCompletePath}
                    onRemovePath={handleRemovePath}
                  />
                ) : (
                  <div className="py-12 px-8 rounded-[2.5rem] bg-white/5 border border-dashed border-white/10 text-center">
                    <p className="text-white/40 font-bold italic mb-4">No active paths found.</p>
                    <button 
                      onClick={() => setCurrentScreen('create')}
                      className="text-white font-headline font-bold text-sm bg-white/10 px-6 py-3 rounded-full hover:bg-white/20 transition-all"
                    >
                      Start Your First Path
                    </button>
                  </div>
                )}
              </div>
            </main>

            <BottomNavBar onNavigate={(screen) => setCurrentScreen(screen as any)} currentScreen={currentScreen} />
          </motion.div>
        )}
        {currentScreen === 'create' && (
          <CreatePathScreen onBack={() => setCurrentScreen('home')} />
        )}
        {currentScreen === 'plan' && (
          <PlanScreen onBack={() => setCurrentScreen('home')} />
        )}
        {currentScreen === 'reflect' && (
          <ReflectScreen onBack={() => setCurrentScreen('home')} />
        )}
        {currentScreen === 'stats' && (
          <StatsScreen onBack={() => setCurrentScreen('home')} />
        )}
        {currentScreen === 'paths' && (
          <PathsScreen 
            paths={userPaths} 
            onBack={() => setCurrentScreen('home')} 
            onAddPath={() => setCurrentScreen('create')}
            onCompletePath={handleCompletePath}
            onRemovePath={handleRemovePath}
          />
        )}
        {currentScreen === 'health' && (
          <HealthProfileScreen onBack={() => setCurrentScreen('home')} />
        )}
      </AnimatePresence>
    </div>
  );
}
