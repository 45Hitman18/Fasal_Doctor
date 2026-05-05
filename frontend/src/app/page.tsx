'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  MapPin,
  TrendingUp,
  Languages,
  MessageSquare,
  Upload,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  Zap,
  Globe,
  Activity,
  AlertTriangle,
  Beaker,
  Sprout,
  Wind,
  Droplets
} from 'lucide-react';
import { INDIAN_STATES, COMMON_DISTRICTS } from '@/lib/districts';
import { useAppStore } from '@/lib/store';
import { translations } from '@/lib/translations';

// Animated Counter Component
function Counter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const startTime = performance.now();

    const update = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = progress * (2 - progress);
      const currentVal = Math.floor(easeProgress * value);
      setCount(currentVal);
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  }, [value]);

  return <span className="font-bold text-2xl md:text-3xl text-white">{count}{suffix}</span>;
}

export default function LandingPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();
  const { language, setLanguage } = useAppStore();
  const t = translations[language];

  // Quick Search State
  const [qState, setQState] = useState('');
  const [qDistrict, setQDistrict] = useState('');
  const [qInput, setQInput] = useState('');
  const [showQSuggestions, setShowQSuggestions] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('fasal_token')) {
      setIsLoggedIn(true);
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowQSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const qSuggestions = qState
    ? (COMMON_DISTRICTS[qState] || []).filter(d => d.toLowerCase().includes(qInput.toLowerCase())).slice(0, 8)
    : [];

  const handleQuickSearch = () => {
    if (qState && qDistrict) {
      router.push(`/weather?state=${qState}&district=${qDistrict}`);
    }
  };

  const diseases = [
    { name: "TOMATO BLIGHT", icon: AlertTriangle, color: "text-rose-500" },
    { name: "WHEAT RUST", icon: Activity, color: "text-amber-500" },
    { name: "CORN SMUT", icon: Beaker, color: "text-emerald-500" },
    { name: "POTATO SCAB", icon: Droplets, color: "text-sky-500" },
    { name: "COTTON WILT", icon: Wind, color: "text-indigo-500" },
    { name: "DOWNY MILDEW", icon: Sprout, color: "text-emerald-400" },
  ];

  return (
    <div className="flex-1 w-full relative flex flex-col overflow-x-hidden">

      {/* Global Background Image */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
        <img
          src="/images/landing_bg_clean.png"
          alt="Agriculture Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/80"></div>
      </div>

      <div className="relative z-10 flex flex-col flex-1">

        <main className="flex-1 flex flex-col px-4 py-6 md:px-12 max-w-[1600px] mx-auto w-full">

          {/* Header Section - Refined */}
          <header className="mb-8 flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
            <div className="max-w-xl text-center md:text-left">
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl md:text-5xl lg:text-6xl font-black leading-none tracking-tighter text-white drop-shadow-2xl"
              >
                {t.heroTitle}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-base md:text-lg text-white/80 mt-4 font-bold leading-relaxed drop-shadow-lg"
              >
                {t.heroSubtitle}
              </motion.p>
            </div>
            <Link href="/farmer" className="bg-emerald-600 text-white px-8 py-4 text-xs font-black rounded-full hover:bg-emerald-500 transition-all uppercase tracking-widest shadow-2xl active:scale-95">
              {t.onlineCheck}
            </Link>
          </header>

          {/* Features Bento Grid - Balanced Hierarchy */}
          <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-4 lg:gap-6">

            {/* Card 1: Diagnostic - Tall */}
            <section className="feature-card md:row-span-2 relative group overflow-hidden min-h-[400px] md:min-h-0">
              <img src="/images/diagnostic_background_1777728257354.png" alt="Crop diagnostic" className="card-background" />
              <div className="card-overlay p-6 md:p-8 justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-black text-white/60 tracking-widest uppercase">01 / DIAGNOSTIC</span>
                  <span className="text-[9px] font-black text-white tracking-widest uppercase bg-emerald-500 px-2 py-0.5 rounded">AI</span>
                </div>
                <div className="space-y-4">
                  <h3 className="text-3xl font-black text-white leading-tight">{t.diagnosticTitle}</h3>
                  <p className="text-sm text-white/80 font-bold leading-relaxed">
                    {t.diagnosticDesc}
                  </p>
                  <div className="pt-2">
                    <Link href="/farmer" className="bg-white text-black py-4 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-emerald-500 hover:text-white transition-all rounded-xl shadow-xl active:scale-95">
                      <Upload className="w-4 h-4" /> {t.diagnosticButton}
                    </Link>
                  </div>
                </div>
              </div>
            </section>

            {/* Card 2: Weather Advisory - Large Center */}
            <section className="feature-card md:col-span-2 relative group overflow-hidden min-h-[300px] md:min-h-0">
              <img src="/images/weather_background_1777728273865.png" alt="Agriculture weather" className="card-background" />
              <div className="card-overlay p-6 md:p-8 justify-between">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black text-white/60 tracking-widest uppercase">02 / WEATHER</span>
                    <h3 className="text-4xl font-black text-white tracking-tighter">{t.weatherAdvisory}</h3>
                  </div>
                </div>

                <div className="bg-black/60 backdrop-blur-xl border border-white/20 p-2 rounded-2xl max-w-lg shadow-2xl mt-4">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="flex-1 px-4 py-2 border-b sm:border-b-0 sm:border-r border-white/10">
                      <label className="block text-[9px] font-black text-white/50 uppercase tracking-widest mb-1">{t.state}</label>
                      <select
                        value={qState}
                        onChange={(e) => { setQState(e.target.value); setQDistrict(''); setQInput(''); }}
                        className="w-full bg-transparent border-0 text-white text-sm font-bold outline-none cursor-pointer h-8 appearance-none"
                      >
                        <option value="" className="bg-black">{t.searchState}</option>
                        {INDIAN_STATES.map(s => <option key={s} value={s} className="bg-black">{s}</option>)}
                      </select>
                    </div>
                    <div className="flex-1 px-4 py-2 relative" ref={suggestionRef}>
                      <label className="block text-[9px] font-black text-white/50 uppercase tracking-widest mb-1">{t.district}</label>
                      <input
                        type="text"
                        value={qInput}
                        onChange={(e) => { setQInput(e.target.value); setShowQSuggestions(true); setQDistrict(''); }}
                        onFocus={() => setShowQSuggestions(true)}
                        placeholder={qState ? t.searchDistrict : t.selectStateFirst}
                        disabled={!qState}
                        className="w-full bg-transparent border-0 text-white text-sm font-bold outline-none disabled:opacity-30 h-8"
                      />
                      <AnimatePresence>
                        {showQSuggestions && qInput && qSuggestions.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute bottom-full left-0 w-full mb-2 bg-[#131313] border border-white/10 rounded-xl overflow-hidden shadow-2xl z-[100] py-1"
                          >
                            {qSuggestions.map((s, i) => (
                              <button
                                key={i}
                                onClick={() => { setQDistrict(s); setQInput(s); setShowQSuggestions(false); }}
                                className="w-full text-left px-4 py-3 text-xs text-white/70 hover:bg-white/5 hover:text-white transition-colors"
                              >
                                {s}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <button
                      onClick={handleQuickSearch}
                      disabled={!qDistrict}
                      className="bg-white text-black px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest disabled:opacity-20 hover:bg-emerald-500 hover:text-white transition-all shadow-lg active:scale-95"
                    >
                      Search
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Card 3: Advisory Hub - Top Right */}
            <section className="feature-card relative group overflow-hidden min-h-[250px] md:min-h-0">
              <img src="/images/advisory_background_1777728760454.png" alt="Crop advisory" className="card-background" />
              <div className="card-overlay p-6 md:p-8 justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">03 / ADVISORY</span>
                  <Activity className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="mt-auto">
                  <h4 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">{t.cropAdvisory}</h4>
                  <p className="text-xs text-white/80 font-bold mb-4 line-clamp-2">{t.diagnosticDesc}</p>
                  <Link href="/advisory" className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 group-hover:gap-4 transition-all">
                    EXPLORE NOW <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </section>

            {/* Card 4: Stats - Bottom Mid-Left */}
            <section className="feature-card relative group overflow-hidden min-h-[200px] md:min-h-0">
              <img src="/images/stats_background_1777728411954.png" alt="Farming stats" className="card-background" />
              <div className="card-overlay p-6 md:p-8 justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">TRUSTED BY</span>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="flex flex-col gap-6 py-2">
                  <div className="flex items-baseline gap-4">
                    <Counter value={90} suffix="%" />
                    <span className="text-[10px] font-black text-white/80 uppercase tracking-widest leading-tight">{t.statsAccuracy}</span>
                  </div>
                  <div className="flex items-baseline gap-4">
                    <Counter value={38} />
                    <span className="text-[10px] font-black text-white/80 uppercase tracking-widest leading-tight">{t.statsDiseases}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Card 5: Support - Bottom Mid-Right */}
            <section className="feature-card relative group overflow-hidden min-h-[200px] md:min-h-0">
              <img src="/images/support_background_1777728371232.png" alt="Farmer support" className="card-background" />
              <div className="card-overlay p-6 md:p-8 justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">{t.supportTitle}</span>
                  <MessageSquare className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="mt-auto">
                  <p className="text-xs text-white/80 mb-4 font-bold line-clamp-2">
                    {t.supportDesc}
                  </p>
                  <a href="https://wa.me/+910000000000" className="bg-emerald-500 w-full py-3 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2 active:scale-95 shadow-xl">
                    <MessageSquare className="w-4 h-4" /> {t.supportButton}
                  </a>
                </div>
              </div>
            </section>

            {/* Card 6: CTA / Join - Bottom Right */}
            <section className="feature-card relative group overflow-hidden bg-emerald-600/20 min-h-[250px] md:min-h-0">
              <div className="card-overlay p-6 md:p-8 justify-between items-center text-center">
                <Sparkles className="w-8 h-8 text-emerald-500 mb-2" />
                <h4 className="text-2xl font-black text-white leading-tight mb-2 uppercase tracking-tighter">Ready to grow?</h4>
                <p className="text-xs text-white/60 font-bold mb-6 px-4">Join thousands of farmers using AI to protect their crops.</p>
                <Link href="/register" className="w-full bg-white text-black py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all shadow-xl active:scale-95">
                  Join Now
                </Link>
              </div>
            </section>
          </div>

          {/* Marquee Section - Refined at Bottom */}
          <section className="mt-12 mb-8 relative py-6 overflow-hidden w-full border-t border-b border-white/10 bg-black/40 backdrop-blur-sm">
            <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />
            <div className="flex gap-12 overflow-hidden">
              <div className="flex gap-12 animate-scroll whitespace-nowrap">
                {diseases.map((d, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <d.icon className={`w-5 h-5 ${d.color} opacity-80`} />
                    <span className="text-2xl font-black text-white/60 tracking-tighter uppercase">{d.name}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-12 animate-scroll whitespace-nowrap">
                {diseases.map((d, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <d.icon className={`w-5 h-5 ${d.color} opacity-80`} />
                    <span className="text-2xl font-black text-white/60 tracking-tighter uppercase">{d.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

        </main>
      </div>

      <style jsx>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll {
          animation: scroll 30s linear infinite;
        }
        .feature-card {
          position: relative;
          background: rgba(0,0,0,0.4);
          backdrop-filter: blur(10px);
          border: 1.5px solid rgba(255, 255, 255, 0.1);
          border-radius: 2rem;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .feature-card:hover {
          border-color: rgba(16, 185, 129, 0.5);
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.6);
        }
        .card-background {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.5;
          transition: all 0.6s ease;
        }
        .feature-card:hover .card-background {
          opacity: 0.7;
          scale: 1.05;
        }
        .card-overlay {
          position: relative;
          z-index: 10;
          height: 100%;
          display: flex;
          flex-direction: column;
          background: linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.8) 100%);
        }
        .liquid-glass {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}
