import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Eye, EyeOff, Chrome, Apple, ArrowRight, Loader2 } from 'lucide-react';
import { signIn, signInWithEmail, signUpWithEmail } from '../firebase';
import Logo from './Logo';

interface AuthScreenProps {
  onClose?: () => void;
}

export default function AuthScreen({ onClose }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmail(email, password);
      } else {
        if (!name.trim()) throw new Error('Please enter your name');
        if (password.length < 6) throw new Error('Password must be at least 6 characters');
        await signUpWithEmail(email, password, name);
      }
    } catch (err: any) {
      let message = err.message || 'An error occurred during authentication';
      
      if (err.code === 'auth/operation-not-allowed') {
        message = 'Email/Password authentication is not enabled in your Firebase project. Please enable it in the Firebase Console.';
      } else if (err.code === 'auth/unauthorized-domain') {
        message = 'This domain is not authorized for Firebase authentication. If you remixed this app, you may need to run the Firebase setup again.';
      } else if (err.code === 'auth/email-already-in-use') {
        message = 'This email is already registered. Try logging in instead.';
      } else if (err.code === 'auth/weak-password') {
        message = 'The password is too weak.';
      } else if (err.code === 'auth/invalid-email') {
        message = 'The email address is not valid.';
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        message = 'Invalid email or password.';
      }
      
      setError(message);
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await signIn();
    } catch (err: any) {
      let message = err.message || 'An error occurred during Google sign in';
      if (err.code === 'auth/popup-blocked') {
        message = 'The sign-in popup was blocked by your browser. Please allow popups for this site.';
      } else if (err.code === 'auth/cancelled-popup-request') {
        message = 'The sign-in process was cancelled.';
      }
      setError(message);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] text-on-surface font-body selection:bg-white/30 min-h-screen flex flex-col overflow-y-auto no-scrollbar relative">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://picsum.photos/seed/tide-auth-new/1920/1080" 
          alt="Background" 
          className="w-full h-full object-cover opacity-20 mix-blend-luminosity blur-sm"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/40 to-background" />
      </div>

      <div className="atmosphere-glow" />
      {/* TopAppBar */}
      <header className="w-full top-0 sticky bg-white/5 backdrop-blur-xl flex items-center justify-between px-6 py-4 z-50 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/20 shadow-lg shadow-primary/10 overflow-hidden">
            <Logo size={22} />
          </div>
          <span className="text-white font-bold tracking-tighter text-2xl font-headline italic">Tide</span>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="text-white hover:opacity-80 transition-opacity active:duration-150 scale-95"
          >
            <X size={24} />
          </button>
        )}
      </header>

      <main className="flex-grow flex flex-col items-center justify-center px-6 py-12 relative">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md space-y-10"
        >
          {/* Welcome Header */}
          <div className="space-y-2 text-center">
            <p className="text-white/80 font-bold text-[0.6875rem] uppercase tracking-[0.05em]">
              {isLogin ? 'Welcome Back' : 'Start Your Journey'}
            </p>
            <h1 className="text-white font-headline text-4xl font-extrabold tracking-tight italic text-glow">
              {isLogin ? 'Accelerate your focus.' : 'Join the flow.'}
            </h1>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {!isLogin && (
                <div className="group">
                  <label className="block text-white/70 font-bold text-[0.6875rem] uppercase tracking-[0.05em] mb-2 ml-1">Full Name</label>
                  <div className="glass-effect ghost-border rounded-xl p-0.5 transition-all focus-within:ring-1 focus-within:ring-white/30 bg-black/20">
                    <input 
                      className="w-full bg-transparent border-none text-white placeholder:text-white/50 focus:ring-0 py-4 px-4 font-body" 
                      placeholder="Your Name" 
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="group">
                <label className="block text-white/70 font-bold text-[0.6875rem] uppercase tracking-[0.05em] mb-2 ml-1">Email Address</label>
                <div className="glass-effect ghost-border rounded-xl p-0.5 transition-all focus-within:ring-1 focus-within:ring-white/30 bg-black/20">
                  <input 
                    className="w-full bg-transparent border-none text-white placeholder:text-white/50 focus:ring-0 py-4 px-4 font-body" 
                    placeholder="name@tide.app" 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="group">
                <div className="flex justify-between items-end mb-2 ml-1">
                  <label className="text-white/70 font-bold text-[0.6875rem] uppercase tracking-[0.05em]">Password</label>
                  {isLogin && (
                    <button type="button" className="text-white font-bold text-[0.6875rem] uppercase tracking-[0.05em] hover:opacity-80 transition-opacity">
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="glass-effect ghost-border rounded-xl p-0.5 transition-all focus-within:ring-1 focus-within:ring-white/30 relative bg-black/20">
                  <input 
                    className="w-full bg-transparent border-none text-white placeholder:text-white/50 focus:ring-0 py-4 px-4 font-body pr-12" 
                    placeholder="••••••••" 
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <p className="text-white text-xs font-bold text-center bg-red-400/20 py-3 rounded-xl border border-red-400/30">
                {error}
              </p>
            )}

            <button 
              disabled={loading}
              className="w-full bg-white text-background font-headline font-bold py-4 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-white/10 flex items-center justify-center gap-2" 
              type="submit"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : (isLogin ? 'Login' : 'Create Account')}
            </button>
          </form>

          {/* Social Logins */}
          <div className="space-y-6">
            <div className="relative flex items-center">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink mx-4 text-white/40 font-bold text-[0.6875rem] uppercase tracking-[0.05em]">Or continue with</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={handleGoogleSignIn}
                className="glass-effect ghost-border rounded-xl py-4 flex items-center justify-center gap-3 hover:bg-white/10 transition-colors active:scale-[0.98]"
              >
                <Chrome size={20} className="text-white" />
                <span className="text-white font-body text-sm font-semibold">Google</span>
              </button>
              <button className="glass-effect ghost-border rounded-xl py-4 flex items-center justify-center gap-3 hover:bg-white/10 transition-colors active:scale-[0.98]">
                <Apple size={20} className="text-white" />
                <span className="text-white font-body text-sm font-semibold">Apple</span>
              </button>
            </div>
          </div>

          {/* Footer Link */}
          <div className="text-center pt-4">
            <p className="text-white/70 font-body text-sm">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button 
                onClick={() => setIsLogin(!isLogin)}
                className="text-white font-bold ml-2 hover:underline underline-offset-4"
              >
                {isLogin ? 'Join the flow.' : 'Login here.'}
              </button>
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
