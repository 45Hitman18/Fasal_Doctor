'use client';

import { useState, useEffect, Suspense, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Cloud, 
  CloudRain, 
  Thermometer, 
  Droplets, 
  Wind, 
  AlertTriangle, 
  CheckCircle, 
  ArrowLeft, 
  Search, 
  MapPin, 
  Loader2, 
  Info,
  Sparkles,
  Navigation,
  Languages
} from 'lucide-react';
import Link from 'next/link';

import { INDIAN_STATES, COMMON_DISTRICTS } from '@/lib/districts';
import { useAppStore } from '@/lib/store';
import { translations } from '@/lib/translations';

function WeatherContent() {
  const { language, setLanguage } = useAppStore();
  const t = translations[language];
  const searchParams = useSearchParams();
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [districtInput, setDistrictInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [error, setError] = useState('');
  const weatherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';
    return () => {
      document.body.style.overflow = '';
      document.body.style.height = '';
    };
  }, []);

  useEffect(() => {
    const s = searchParams.get('state');
    const d = searchParams.get('district');
    if (s && d) {
      setSelectedState(s);
      setSelectedDistrict(d);
      setDistrictInput(d);
      const timer = setTimeout(() => {
        triggerSearch(s, d);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (weatherRef.current && !weatherRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const triggerSearch = async (s: string, d: string) => {
    if (!s || !d) return;
    setError('');
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:8000/api/advisory/weather`, {
        params: { state: s, district: d, lang: language }
      });
      setWeatherData(res.data);
    } catch (err) {
      setError('Failed to fetch weather data.');
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherAdvisory = () => triggerSearch(selectedState, selectedDistrict);

  const suggestions = selectedState 
    ? (COMMON_DISTRICTS[selectedState] || []).filter(d => d.toLowerCase().includes(districtInput.toLowerCase())).slice(0, 8)
    : [];

  return (
    <div className="flex-1 w-full relative flex flex-col overflow-hidden bg-[#050505]">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0">
        <img 
          src="/images/landing_bg_clean.png" 
          className="w-full h-full object-cover opacity-30 transition-opacity duration-1000" 
          alt="Weather Background" 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
      </div>

      <main className="relative z-10 flex-1 w-full max-w-[1600px] mx-auto px-4 md:px-12 py-6 flex flex-col overflow-hidden">
        {/* Header - Minimal */}
        <header className="mb-8 shrink-0">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between items-center md:items-end gap-4 text-center md:text-left">
            <div>
              <span className="text-[10px] font-black text-emerald-400 tracking-widest uppercase mb-1 block">{"// ATMOSPHERIC TELEMETRY"}</span>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter">{t.weatherAdvisory}</h1>
            </div>
          </motion.div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row gap-6 pb-4 overflow-y-auto custom-scrollbar">
          {/* Left Side: Input Panel */}
          <section className="feature-card p-6 flex flex-col lg:max-w-md w-full">
            <div className="flex-1 space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-white/40">Location Selection</h3>
              
              <div className="relative">
                <label className="block text-[8px] font-black text-white/30 uppercase tracking-[0.2em] mb-2 px-1">{t.state}</label>
                <select
                  value={selectedState}
                  onChange={(e) => { setSelectedState(e.target.value); setSelectedDistrict(''); setDistrictInput(''); }}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm font-bold focus:border-sky-500/50 outline-none transition-all cursor-pointer appearance-none"
                >
                  <option value="" className="bg-[#131313]">{t.searchState}</option>
                  {INDIAN_STATES.map(s => <option key={s} value={s} className="bg-[#131313]">{s}</option>)}
                </select>
              </div>

              <div className="relative" ref={weatherRef}>
                <label className="block text-[8px] font-black text-white/30 uppercase tracking-[0.2em] mb-2 px-1">{t.district}</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-400" />
                  <input
                    type="text"
                    value={districtInput}
                    onChange={(e) => { setDistrictInput(e.target.value); setShowSuggestions(true); setSelectedDistrict(''); }}
                    onFocus={() => setShowSuggestions(true)}
                    placeholder={selectedState ? t.searchDistrict : t.selectStateFirst}
                    disabled={!selectedState}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-sm font-bold focus:border-sky-500/50 outline-none transition-all disabled:opacity-30"
                  />
                </div>
                <AnimatePresence>
                  {showSuggestions && districtInput && (
                    <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="absolute top-full left-0 w-full mt-2 bg-[#131313] border border-white/10 rounded-xl overflow-hidden shadow-2xl z-[100] py-1">
                      {suggestions.map((s, i) => (
                        <button key={i} onClick={() => { setSelectedDistrict(s); setDistrictInput(s); setShowSuggestions(false); }} className="w-full text-left px-4 py-3 text-xs text-white/70 hover:bg-white/5 hover:text-white transition-colors">{s}</button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="pt-6 mt-auto border-t border-white/5">
              {error && <p className="text-rose-500 text-[10px] font-black uppercase text-center mb-4">{error}</p>}
              <button 
                onClick={fetchWeatherAdvisory}
                disabled={loading || !selectedDistrict}
                className="w-full bg-white text-black py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-sky-500 hover:text-white transition-all active:scale-95 disabled:opacity-20"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : t.getAdvisory}
              </button>
            </div>
          </section>

          {/* Results Panel */}
          <div className="flex-[1.5] flex flex-col gap-6">
            <AnimatePresence mode="wait">
              {weatherData ? (
                <motion.div key="weather-results" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: 'Temp', value: `${weatherData.current.temp}°C`, icon: Thermometer, color: 'text-orange-400' },
                      { label: 'Humidity', value: `${weatherData.current.humidity}%`, icon: Droplets, color: 'text-sky-400' },
                      { label: 'Wind', value: `${weatherData.current.wind_speed} km/h`, icon: Wind, color: 'text-emerald-400' },
                      { label: 'Rain', value: `${weatherData.current.precipitation}mm`, icon: CloudRain, color: 'text-indigo-400' },
                    ].map((s, i) => (
                      <div key={i} className="feature-card p-4 flex flex-col items-center text-center gap-2">
                        <div className={`w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center ${s.color}`}>
                          <s.icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-lg font-black text-white">{s.value}</p>
                          <p className="text-[7px] font-black text-white/20 uppercase tracking-widest">{s.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Advisory Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="feature-card p-8 flex flex-col justify-between min-h-[16rem]">
                      <div className="flex justify-between items-start mb-4">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${weatherData.advisory.risk_level === t.high ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'}`}>
                          <AlertTriangle className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">{t.diseaseRisk}</span>
                      </div>
                      <div className="space-y-4">
                        <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${weatherData.advisory.risk_level === t.high ? 'bg-rose-500/20 text-rose-500' : 'bg-amber-500/20 text-amber-500'}`}>
                          {weatherData.advisory.risk_level} {t.risk}
                        </span>
                        <p className="text-base font-bold text-white/90 leading-tight">{weatherData.advisory.risk_reason}</p>
                      </div>
                    </div>

                    <div className="feature-card p-8 flex flex-col justify-between min-h-[16rem]">
                      <div className="flex justify-between items-start mb-4">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${weatherData.advisory.can_spray ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                          {weatherData.advisory.can_spray ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                        </div>
                        <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">{t.sprayAdvisory}</span>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <h4 className={`text-xl font-black uppercase tracking-tighter ${weatherData.advisory.can_spray ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {weatherData.advisory.can_spray ? t.safeToSpray : t.doNotSpray}
                          </h4>
                          <p className="text-xs text-white/60 mt-1 font-medium">{weatherData.advisory.spray_recommendation}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="weather-placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="feature-card h-full flex flex-col items-center justify-center text-center p-12 border-dashed">
                  <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                    <Cloud className="w-8 h-8 text-white/20" />
                  </div>
                  <h3 className="text-xl font-black mb-3 text-white">Select Location</h3>
                  <p className="text-xs text-white/30 max-w-xs leading-relaxed">
                    Get localized weather alerts and disease risk assessments to optimize your spraying schedule.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <style jsx global>{`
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
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
}

export default function WeatherAdvisoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050505] flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-white" /></div>}>
      <WeatherContent />
    </Suspense>
  );
}
