'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Mail, 
  Lock, 
  ArrowRight, 
  User as UserIcon, 
  MapPin, 
  ShieldCheck, 
  AlertCircle, 
  Loader2,
  ChevronLeft,
  Languages
} from 'lucide-react';
import Link from 'next/link';
import { register } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { translations } from '@/lib/translations';

export default function RegisterPage() {
  const router = useRouter();
  const { language, setLanguage } = useAppStore();
  const t = translations[language];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('agronomist');
  const [district, setDistrict] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !district) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await register({ name, email, password, role, district });
      setSuccess(true);
      setTimeout(() => router.push('/login'), 2000);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Registration failed. Please try again.');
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
            className="w-full max-w-xl"
          >
            {/* Register Card */}
            <div className="feature-card bg-black/60 backdrop-blur-3xl border border-white/10 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 blur-[60px] rounded-full" />
              
              {success ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12 space-y-4"
                >
                  <div className="w-20 h-20 bg-emerald-500/20 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                    <ShieldCheck className="w-10 h-10" />
                  </div>
                  <h2 className="text-3xl font-black tracking-tighter uppercase">Registration Successful!</h2>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Your expert account has been created. Redirecting to login...</p>
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mt-4" />
                </motion.div>
              ) : (
                <>
                  <div className="mb-8">
                    <span className="text-[10px] font-black text-emerald-500 tracking-widest uppercase block mb-1">JOIN THE NETWORK</span>
                    <h2 className="text-3xl font-black tracking-tighter text-white uppercase">Expert Enrollment</h2>
                  </div>

                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Full Name */}
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2 px-1">
                          <UserIcon className="w-3 h-3 text-emerald-500" /> Full Name
                        </label>
                        <input 
                          type="text" 
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Dr. Rajesh Kumar" 
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 text-white text-sm font-bold focus:border-emerald-500/50 transition-all outline-none"
                        />
                      </div>

                      {/* Email */}
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2 px-1">
                          <Mail className="w-3 h-3 text-emerald-500" /> Email Address
                        </label>
                        <input 
                          type="email" 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="rajesh@fasaldoctor.com" 
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 text-white text-sm font-bold focus:border-emerald-500/50 transition-all outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Role */}
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2 px-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-500" /> Professional Role
                        </label>
                        <select 
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 text-white text-sm font-bold focus:border-emerald-500/50 transition-all outline-none appearance-none cursor-pointer"
                        >
                          <option value="agronomist" className="bg-black">Agronomist</option>
                          <option value="field_officer" className="bg-black">Field Officer</option>
                        </select>
                      </div>

                      {/* District */}
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2 px-1">
                          <MapPin className="w-3 h-3 text-emerald-500" /> Base District
                        </label>
                        <input 
                          type="text" 
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          placeholder="Nashik, MH" 
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 text-white text-sm font-bold focus:border-emerald-500/50 transition-all outline-none"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div className="space-y-1.5 pb-2">
                      <label className="text-[9px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2 px-1">
                        <Lock className="w-3 h-3 text-emerald-500" /> Secure Password
                      </label>
                      <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••" 
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 text-white text-sm font-bold focus:border-emerald-500/50 transition-all outline-none"
                      />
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
                          Complete Registration
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </form>
                </>
              )}

              <div className="mt-6 pt-5 border-t border-white/5 text-center">
                <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-3">
                  Already have an account? 
                  <Link href="/login" className="text-emerald-500 hover:text-white transition-colors ml-1">Sign In</Link>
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
