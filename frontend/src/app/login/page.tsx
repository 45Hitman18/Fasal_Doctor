'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  Mail, 
  Lock, 
  ArrowRight, 
  ShieldCheck, 
  AlertCircle, 
  Loader2,
  ChevronLeft,
  Languages
} from 'lucide-react';
import Link from 'next/link';
import { login } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { translations } from '@/lib/translations';

export default function LoginPage() {
  const router = useRouter();
  const { language, setLanguage } = useAppStore();
  const t = translations[language];
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (localStorage.getItem('fasal_token')) {
      router.push('/dashboard');
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login({ email, password });
      router.push('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 relative flex flex-col overflow-hidden bg-black text-white selection:bg-emerald-500/30">
      {/* Global Background Image */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
        <img 
          src="/images/weather_background_page_1777729038772.png" 
          alt="Agriculture Background" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/60"></div>
      </div>

      <div className="relative z-10 flex flex-col flex-1 overflow-hidden">

        <main className="flex-1 flex items-center justify-center p-6 overflow-hidden">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md"
          >
            {/* Login Card */}
            <div className="feature-card bg-black/60 backdrop-blur-3xl border border-white/10 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 blur-[60px] rounded-full" />
              
              <div className="mb-8">
                <span className="text-[10px] font-black text-emerald-500 tracking-widest uppercase block mb-1">WELCOME BACK</span>
                <h2 className="text-3xl font-black tracking-tighter text-white">COMMAND CENTER LOGIN</h2>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-4">
                  {/* Email */}
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2 px-1">
                      <Mail className="w-3 h-3 text-emerald-500" /> Email Address
                    </label>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="farmer@fasaldoctor.com" 
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3.5 text-white text-sm font-bold focus:border-emerald-500/50 transition-all outline-none"
                    />
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2 px-1">
                      <Lock className="w-3 h-3 text-emerald-500" /> Password
                    </label>
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••" 
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3.5 text-white text-sm font-bold focus:border-emerald-500/50 transition-all outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[9px] font-black text-white/30 uppercase tracking-widest bg-white/5 p-3 rounded-xl border border-white/5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Secure Biometric-Ready Access
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 text-rose-400 text-[10px] font-black bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 uppercase tracking-widest"
                  >
                    <AlertCircle className="w-4 h-4" /> {error}
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white text-black font-black py-4 rounded-xl shadow-xl flex items-center justify-center gap-2 transition-all hover:bg-emerald-500 hover:text-white active:scale-[0.98] group uppercase text-[11px] tracking-widest"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                    <>
                      Enter Dashboard
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-white/5 text-center">
                <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-4">
                  New to the platform? 
                  <Link href="/register" className="text-emerald-500 hover:text-white transition-colors ml-1">Create an account</Link>
                </p>
                <Link href="/" className="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest group">
                  <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Home
                </Link>
              </div>
            </div>
          </motion.div>
        </main>

      </div>

      <style jsx>{`
        .feature-card {
          background: rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(20px);
        }
      `}</style>
    </div>
  );
}
