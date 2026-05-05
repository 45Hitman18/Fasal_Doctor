'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Sprout, 
  Loader2, 
  Calendar, 
  CloudRain, 
  AlertTriangle 
} from 'lucide-react';
import { INDIAN_STATES, COMMON_DISTRICTS, INDIAN_CROPS } from '@/lib/districts';
import { useAppStore } from '@/lib/store';
import { translations } from '@/lib/translations';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

function AdvisoryContent() {
  const { language } = useAppStore();
  const t = translations[language] || translations.en;

  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('');
  const [stateInput, setStateInput] = useState('');
  const [districtInput, setDistrictInput] = useState('');
  const [cropInput, setCropInput] = useState('');
  const [showStateSugg, setShowStateSugg] = useState(false);
  const [showDistrictSugg, setShowDistrictSugg] = useState(false);
  const [showCropSugg, setShowCropSugg] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');



  const stateRef = useRef<HTMLDivElement>(null);
  const districtRef = useRef<HTMLDivElement>(null);
  const cropRef = useRef<HTMLDivElement>(null);

  const stateSuggestions = INDIAN_STATES.filter(s => s.toLowerCase().includes(stateInput.toLowerCase())).slice(0, 6);
  const districtSuggestions = selectedState
    ? (COMMON_DISTRICTS[selectedState as keyof typeof COMMON_DISTRICTS] || []).filter(d => d.toLowerCase().includes(districtInput.toLowerCase())).slice(0, 6)
    : [];
  const cropSuggestions = INDIAN_CROPS.filter(c => c.toLowerCase().includes(cropInput.toLowerCase())).slice(0, 6);

  const handleGetAdvisory = async () => {
    if (!selectedState || !selectedDistrict || !selectedCrop) {
      setError('Please select state, district, and crop type.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/advisory`, {
        params: { state: selectedState, district: selectedDistrict, crop: selectedCrop, lang: language }
      });
      setResult(res.data);
    } catch (err) {
      setError('Failed to fetch data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 w-full relative flex flex-col bg-[#050505]">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        <img 
          src="/images/landing_bg_clean.png" 
          className="w-full h-full object-cover opacity-20" 
          alt="Background" 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
      </div>

      <main className="relative z-10 flex-1 w-full max-w-[1600px] mx-auto px-4 md:px-12 py-6 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="mb-8 shrink-0">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between items-center md:items-end gap-4 text-center md:text-left">
            <div>
              <span className="text-[10px] font-black text-emerald-400 tracking-widest uppercase mb-1 block">{"// PRECISION AGRICULTURE"}</span>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter">CROP ADVISORY HUB</h1>
            </div>
          </motion.div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row gap-8 pb-4 overflow-y-auto custom-scrollbar">
          {/* Input Panel */}
          <section className="feature-card p-8 space-y-6 lg:max-w-md w-full bg-black/40">
            <div className="space-y-1">
              <span className="text-[9px] font-black text-emerald-400 tracking-widest uppercase">{"// INTELLIGENCE"}</span>
              <h3 className="text-2xl font-black tracking-tight text-white">SETUP ENGINE</h3>
            </div>

            <div className="space-y-6">
              <div className="relative" ref={stateRef}>
                <label className="block text-[10px] font-black text-white/20 uppercase tracking-widest mb-2 px-1">Location State</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                  <input
                    type="text" value={stateInput}
                    onChange={(e) => { setStateInput(e.target.value); setShowStateSugg(true); setSelectedState(''); }}
                    onFocus={() => setShowStateSugg(true)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-sm font-bold focus:border-emerald-500/50 outline-none transition-all text-white"
                    placeholder="Search state..."
                  />
                </div>
                <AnimatePresence>
                  {showStateSugg && stateInput && (
                    <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="absolute top-full left-0 w-full mt-2 bg-black border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50 py-2">
                      {stateSuggestions.map((s, i) => (
                        <button key={i} onClick={() => { setSelectedState(s); setStateInput(s); setShowStateSugg(false); }} className="w-full text-left px-6 py-3 text-xs text-white/50 hover:bg-white/5 hover:text-white transition-colors">{s}</button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="relative" ref={districtRef}>
                <label className="block text-[10px] font-black text-white/20 uppercase tracking-widest mb-2 px-1">District Hub</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                  <input
                    type="text" value={districtInput}
                    disabled={!selectedState}
                    onChange={(e) => { setDistrictInput(e.target.value); setShowDistrictSugg(true); setSelectedDistrict(''); }}
                    onFocus={() => setShowDistrictSugg(true)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-sm font-bold focus:border-emerald-500/50 outline-none transition-all text-white disabled:opacity-20"
                    placeholder={selectedState ? "Search district..." : "Select state first"}
                  />
                </div>
                <AnimatePresence>
                  {showDistrictSugg && districtInput && (
                    <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="absolute top-full left-0 w-full mt-2 bg-black border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50 py-2">
                      {districtSuggestions.map((s, i) => (
                        <button key={i} onClick={() => { setSelectedDistrict(s); setDistrictInput(s); setShowDistrictSugg(false); }} className="w-full text-left px-6 py-3 text-xs text-white/50 hover:bg-white/5 hover:text-white transition-colors">{s}</button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="relative" ref={cropRef}>
                <label className="block text-[10px] font-black text-white/20 uppercase tracking-widest mb-2 px-1">Cultivation Crop</label>
                <div className="relative">
                  <Sprout className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                  <input
                    type="text" value={cropInput}
                    onChange={(e) => { setCropInput(e.target.value); setShowCropSugg(true); setSelectedCrop(''); }}
                    onFocus={() => setShowCropSugg(true)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-sm font-bold focus:border-emerald-500/50 outline-none transition-all text-white"
                    placeholder="Search crop..."
                  />
                </div>
                <AnimatePresence>
                  {showCropSugg && cropInput && (
                    <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="absolute top-full left-0 w-full mt-2 bg-black border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50 py-2">
                      {cropSuggestions.map((s, i) => (
                        <button key={i} onClick={() => { setSelectedCrop(s); setCropInput(s); setShowCropSugg(false); }} className="w-full text-left px-6 py-3 text-xs text-white/50 hover:bg-white/5 hover:text-white transition-colors">{s}</button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="pt-6 border-t border-white/5">
              {error && <p className="text-rose-500 text-[10px] font-black uppercase text-center mb-4">{error}</p>}
              <button
                onClick={handleGetAdvisory}
                disabled={loading || !selectedState || !selectedDistrict || !selectedCrop}
                className="w-full bg-white text-black py-5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all active:scale-95 disabled:opacity-10"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Generate Intelligence"}
              </button>
            </div>
          </section>

          {/* Result Panel */}
          <section className="flex-1 space-y-8">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div key="results" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="feature-card p-8 min-h-[10rem] flex flex-col justify-between bg-emerald-500/5 border-emerald-500/10">
                      <div className="flex justify-between items-start">
                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                          <Calendar className="w-5 h-5 text-emerald-400" />
                        </div>
                        <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Optimal Timing</span>
                      </div>
                      <div>
                        <h4 className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Best Sowing Period</h4>
                        <p className="text-2xl font-black leading-tight text-white">{result.best_sowing_period}</p>
                      </div>
                    </div>

                    <div className="feature-card p-8 min-h-[10rem] flex flex-col justify-between bg-white/5 border-white/10">
                      <div className="flex justify-between items-start">
                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                          <CloudRain className="w-5 h-5 text-emerald-400" />
                        </div>
                        <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Ecosystem Trends</span>
                      </div>
                      <div>
                        <h4 className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Seasonal Outlook</h4>
                        <p className="text-base font-bold leading-relaxed text-white/80">{result.seasonal_trends}</p>
                      </div>
                    </div>
                  </div>

                  <div className="feature-card p-8 md:p-10 space-y-8 bg-rose-500/5 border-rose-500/10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-rose-500" />
                      </div>
                      <h4 className="text-2xl font-black uppercase tracking-tighter text-white">CRITICAL ALERTS</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {result.alerts.map((alert: string, idx: number) => (
                        <div key={idx} className="liquid-glass p-6 flex items-start gap-4 group hover:bg-white/5 transition-all rounded-xl border border-white/5">
                          <div className="mt-2 w-1.5 h-1.5 bg-rose-500 rounded-full flex-shrink-0" />
                          <p className="text-sm font-medium text-white/60 leading-relaxed group-hover:text-white transition-colors">{alert}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="feature-card h-full flex flex-col items-center justify-center text-center p-12 border-dashed bg-black/40 border-white/10 min-h-[400px]">
                  <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                    <Sprout className="w-8 h-8 text-white/20" />
                  </div>
                  <h3 className="text-xl font-black mb-3 text-white uppercase tracking-tighter">Enter Farm Details</h3>
                  <p className="text-xs text-white/30 max-w-xs leading-relaxed font-bold uppercase tracking-widest">
                    Get AI-powered crop intelligence for your specific location and cultivation stage.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      <style jsx global>{`
        .feature-card {
          background: rgba(0,0,0,0.4);
          backdrop-filter: blur(10px);
          border: 1.5px solid rgba(255, 255, 255, 0.1);
          border-radius: 2rem;
        }
        .liquid-glass {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(10px);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}

export default function AdvisoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050505] flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-white" /></div>}>
      <AdvisoryContent />
    </Suspense>
  );
}
