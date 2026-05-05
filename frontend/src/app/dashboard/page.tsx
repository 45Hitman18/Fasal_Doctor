'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardList,
  MapPin,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  CheckCircle,
  Download,
  Eye,
  ShieldAlert,
  Sprout,
  Phone,
  Leaf,
  CloudRain,
  ChevronRight,
  Sparkles,
  Calendar,
  Search,
  Languages,
  Thermometer,
  Droplets,
  Navigation
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import CaseCard from '@/components/CaseCard';
import DiseaseMap from '@/components/DiseaseMap';
import WeatherStation from '@/components/WeatherStation';
import CaseDetailView from '@/components/CaseDetailView';
import { useSearchParams, useRouter } from 'next/navigation';
import { DiagnosisCase, getCasesByPhone, api, API_URL } from '@/lib/api';
import { INDIAN_CROPS, INDIAN_STATES, COMMON_DISTRICTS } from '@/lib/districts';
import { useAppStore } from '@/lib/store';
import { translations } from '@/lib/translations';

const fetcher = (url: string) => api.get(url).then(res => res.data);

const statusCfg: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: 'Pending', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20', icon: <Clock className="w-3 h-3" /> },
  reviewed: { label: 'Reviewed', color: 'bg-sky-500/10 text-sky-500 border-sky-500/20', icon: <Eye className="w-3 h-3" /> },
  validated: { label: 'Reviewed', color: 'bg-sky-500/10 text-sky-500 border-sky-500/20', icon: <Eye className="w-3 h-3" /> },
  solved: { label: 'Solved', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', icon: <CheckCircle className="w-3 h-3" /> },
  needs_expert: { label: 'Needs Expert', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20', icon: <ShieldAlert className="w-3 h-3" /> },
  flagged: { label: 'Flagged', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20', icon: <AlertTriangle className="w-3 h-3" /> },
};

function StatusBadge({ status }: { status: string }) {
  const c = statusCfg[status] || statusCfg.pending;
  return <span className={`inline-flex items-center gap-1.5 text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${c.color}`}>{c.icon}{c.label}</span>;
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Dashboard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab = searchParams.get('tab') || 'Overview';
  const caseId = searchParams.get('caseId');
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem('fasal_user');
    if (userData) setUser(JSON.parse(userData));
  }, []);

  const { language } = useAppStore();
  const t = translations[language] || translations.en;

  // Advisory State
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('');
  const [stateInput, setStateInput] = useState('');
  const [districtInput, setDistrictInput] = useState('');
  const [cropInput, setCropInput] = useState('');
  const [showStateSugg, setShowStateSugg] = useState(false);
  const [showDistrictSugg, setShowDistrictSugg] = useState(false);
  const [showCropSugg, setShowCropSugg] = useState(false);
  const [advisoryLoading, setAdvisoryLoading] = useState(false);
  const [advisoryResult, setAdvisoryResult] = useState<any>(null);
  const [advisoryError, setAdvisoryError] = useState('');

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
      setAdvisoryError('Please select state, district, and crop type.');
      return;
    }
    setAdvisoryError('');
    setAdvisoryLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/advisory`, {
        params: { state: selectedState, district: selectedDistrict, crop: selectedCrop, lang: language }
      });
      setAdvisoryResult(res.data);
    } catch (err) {
      setAdvisoryError('Failed to fetch data.');
    } finally {
      setAdvisoryLoading(false);
    }
  };

  const [histPhone, setHistPhone] = useState('');
  const [histCases, setHistCases] = useState<DiagnosisCase[]>([]);
  const [histLoading, setHistLoading] = useState(false);
  const [histError, setHistError] = useState<string | null>(null);
  const [histSearched, setHistSearched] = useState(false);

  const { data: stats, isLoading: statsLoading } = useSWR('/api/cases/stats', fetcher);
  const { data: cases, isLoading: casesLoading } = useSWR('/api/cases', fetcher);

  const fetchHistory = async () => {
    const term = histPhone.trim(); if (!term) return;
    setHistLoading(true); setHistError(null); setHistSearched(true);
    try { setHistCases(await getCasesByPhone(term)); }
    catch { setHistError('Failed to fetch history.'); }
    finally { setHistLoading(false); }
  };

  const statsItems = [
    { label: 'Total Scans', value: stats?.total_cases || '0', icon: ClipboardList, color: 'text-white' },
    { label: 'Pending', value: stats?.pending_cases || '0', icon: Clock, color: 'text-amber-500' },
    { label: 'Validated', value: stats?.validated_cases || '0', icon: CheckCircle2, color: 'text-emerald-500' },
    { label: 'Hotspots', value: 'Active', icon: MapPin, color: 'text-rose-500' },
  ];

  const handleTabChange = (tab: string) => {
    router.push(`/dashboard?tab=${tab}`);
  };

  const tabs = ['Overview', 'Cases', 'Advisory', 'Weather', 'Map', 'History'];

  return (
    <div className="flex-1 w-full relative flex flex-col min-h-0">
      {/* Background */}
      <div className="fixed inset-0 z-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/10 via-transparent to-black" />
      </div>

      <div className="relative z-10 flex-1 w-full max-w-[1600px] mx-auto px-4 md:px-12 py-4 md:py-8 flex flex-col min-h-0">

        {/* Header Section - Hidden on Laptop/Desktop as titles are redundant and actions are in top bar */}
        <header className="mb-6 md:mb-10 lg:hidden shrink-0">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between items-center md:items-end gap-6 text-center md:text-left">
            <div className="space-y-1 lg:hidden">
              <span className="text-[8px] md:text-[10px] font-black text-emerald-400 tracking-[0.3em] uppercase block">{"// " + (t.commandCenter || "COMMAND CENTER")}</span>
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tighter leading-none">{t.agriIntel || "AGRICULTURAL"} <br className="sm:hidden" /> {t.agriIntel ? "" : "INTELLIGENCE"}</h1>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button className="flex-1 md:flex-none liquid-glass px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-white/5 transition-all flex items-center justify-center gap-2 border border-white/5">
                <Download className="w-3.5 h-3.5" /> {t.export || "Export"}
              </button>
              {user?.role !== 'farmer' && (
                <Link href="/farmer" className="flex-1 md:flex-none bg-white text-black font-black px-5 py-3 rounded-xl hover:bg-emerald-500 hover:text-white transition-all text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10">
                  <Plus className="w-3.5 h-3.5" /> {t.newScan || "New Scan"}
                </Link>
              )}
            </div>
          </motion.div>
        </header>

        {/* Tab Navigation - Hidden on Laptop/Desktop as sidebar handles navigation */}
        <div className="flex overflow-x-auto custom-scrollbar gap-2 mb-8 pb-2 shrink-0 lg:hidden">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${activeTab === tab
                  ? 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                  : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'
                }`}
            >
              {(t as any)[`tab${tab}`] || tab}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            {activeTab === 'Overview' && (
              <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-10">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {statsItems.map((item, idx) => (
                    <div key={idx} className="feature-card p-6 flex flex-col justify-between aspect-square md:aspect-auto md:h-32">
                      <div className="flex justify-between items-start">
                        <div className={`w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center ${item.color}`}>
                          <item.icon className="w-5 h-5" />
                        </div>
                        <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Live</span>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">{item.label}</p>
                        <h3 className="text-2xl font-black text-white">{item.value}</h3>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Role Specific Hero */}
                {user?.role === 'farmer' && (
                  <section className="feature-card p-8 md:p-12 bg-emerald-500/5 border-emerald-500/10 flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
                    <div className="absolute -right-20 -top-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px]" />
                    <div className="relative z-10 space-y-6 max-w-xl text-center md:text-left">
                      <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-tighter">PROTECT YOUR CROPS <br /> WITH AI ASSISTANCE.</h2>
                      <p className="text-white/40 font-medium leading-relaxed">Your personalized farming hub for real-time health analysis, weather alerts, and expert guidance.</p>
                      <div className="flex flex-wrap gap-4 pt-4 justify-center md:justify-start">
                        <Link href="/farmer" className="bg-white text-black font-black px-8 py-4 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all text-xs uppercase tracking-widest">Scan New Plant</Link>
                        <button onClick={() => handleTabChange('Weather')} className="liquid-glass text-white font-black px-8 py-4 rounded-2xl hover:bg-white/5 transition-all text-xs uppercase tracking-widest">Weather Alerts</button>
                      </div>
                    </div>
                    <div className="relative w-48 h-48 md:w-64 md:h-64 shrink-0">
                      <div className="absolute inset-0 bg-white/5 rounded-[2rem] rotate-6 border border-white/5" />
                      <div className="absolute inset-0 bg-emerald-500/20 rounded-[2rem] -rotate-3 border border-emerald-500/20 flex items-center justify-center">
                        <Sprout className="w-16 md:w-24 h-16 md:h-24 text-emerald-500" />
                      </div>
                    </div>
                  </section>
                )}

                {/* Recent Activity */}
                <section className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                      <ClipboardList className="w-6 h-6 text-emerald-400" /> Recent Activity
                    </h3>
                    <button onClick={() => handleTabChange('Cases')} className="text-[10px] font-black text-white/40 uppercase tracking-widest hover:text-emerald-400 transition-colors">View All</button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {casesLoading ? (
                      [1, 2, 3].map(i => <div key={i} className="h-48 bg-white/2 animate-pulse rounded-3xl border border-white/5" />)
                    ) : (
                      cases?.slice(0, 6).map((c: DiagnosisCase) => (
                        <Link href={`/dashboard/case?id=${c.id}`} key={c.id} className="feature-card p-0 group overflow-hidden hover:border-emerald-500/50 transition-colors">
                          <div className="h-40 relative">
                            {c.image_url ? (
                              <img src={`${API_URL}${c.image_url}`} alt="Scan" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            ) : (
                              <div className="w-full h-full bg-white/5 flex items-center justify-center text-white/10"><Leaf className="w-8 h-8" /></div>
                            )}
                            <div className="absolute top-4 left-4"><StatusBadge status={c.status} /></div>
                          </div>
                          <div className="p-6">
                            <h4 className="text-lg font-black text-white truncate mb-1">{c.top_prediction}</h4>
                            <div className="flex justify-between items-center text-[10px] font-black text-white/30 uppercase tracking-widest border-t border-white/5 pt-4 mt-4">
                              <span>{new Date(c.created_at).toLocaleDateString()}</span>
                              <span className="text-emerald-400 group-hover:underline">Report <ChevronRight className="w-3 h-3 inline ml-1" /></span>
                            </div>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </section>
              </motion.div>
            )}

            {activeTab === 'Cases' && (
              <motion.div key="cases" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
                {cases?.map((c: DiagnosisCase) => (
                  <Link href={`/dashboard/case?id=${c.id}`} key={c.id} className="feature-card p-0 group overflow-hidden hover:border-emerald-500/50 transition-colors">
                    <div className="h-48 relative">
                      <img src={`${API_URL}${c.image_url}`} className="w-full h-full object-cover" alt="Case" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute top-4 right-4"><StatusBadge status={c.status} /></div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-black mb-1">{c.top_prediction}</h3>
                      <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-6">Patient ID: #{c.id.slice(0, 8)}</p>
                      <div className="liquid-glass w-full py-4 text-center text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 group-hover:bg-white/5 transition-all">
                        Open Medical Record <ChevronRight className="w-3 h-3" />
                      </div>
                    </div>
                  </Link>
                ))}
              </motion.div>
            )}

            {activeTab === 'Advisory' && (
              <motion.div key="advisory" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
                {/* Input Panel */}
                <section className="feature-card p-8 space-y-6 bg-white/[0.02]">
                  <div className="space-y-1">
                    <span className="text-[9px] font-black text-emerald-400 tracking-widest uppercase">{"// INTELLIGENCE"}</span>
                    <h3 className="text-2xl font-black tracking-tight">SETUP ENGINE</h3>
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
                          className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-sm font-bold focus:border-emerald-500/50 outline-none transition-all"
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
                          className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-sm font-bold focus:border-emerald-500/50 outline-none transition-all disabled:opacity-20"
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
                          className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-sm font-bold focus:border-emerald-500/50 outline-none transition-all"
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
                    {advisoryError && <p className="text-rose-500 text-[10px] font-black uppercase text-center mb-4">{advisoryError}</p>}
                    <button
                      onClick={handleGetAdvisory}
                      disabled={advisoryLoading || !selectedState || !selectedDistrict || !selectedCrop}
                      className="w-full bg-white text-black py-5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all active:scale-95 disabled:opacity-10"
                    >
                      {advisoryLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Generate Intelligence"}
                    </button>
                  </div>
                </section>

                {/* Result Panel */}
                <section className="lg:col-span-2 space-y-8">
                  {advisoryResult ? (
                    <motion.div key="results" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="feature-card p-8 min-h-[10rem] flex flex-col justify-between bg-emerald-500/5">
                          <div className="flex justify-between items-start">
                            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                              <Calendar className="w-5 h-5 text-emerald-400" />
                            </div>
                            <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Optimal Timing</span>
                          </div>
                          <div>
                            <h4 className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Best Sowing Period</h4>
                            <p className="text-2xl font-black leading-tight text-white">{advisoryResult.best_sowing_period}</p>
                          </div>
                        </div>

                        <div className="feature-card p-8 min-h-[10rem] flex flex-col justify-between bg-white/5">
                          <div className="flex justify-between items-start">
                            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                              <CloudRain className="w-5 h-5 text-emerald-400" />
                            </div>
                            <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Ecosystem Trends</span>
                          </div>
                          <div>
                            <h4 className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Seasonal Outlook</h4>
                            <p className="text-base font-bold leading-relaxed text-white/80">{advisoryResult.seasonal_trends}</p>
                          </div>
                        </div>
                      </div>

                      <div className="feature-card p-8 md:p-10 space-y-8 bg-rose-500/5 border-rose-500/10">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center">
                            <AlertTriangle className="w-6 h-6 text-rose-500" />
                          </div>
                          <h4 className="text-2xl font-black uppercase tracking-tighter">CRITICAL ALERTS</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {advisoryResult.alerts.map((alert: string, idx: number) => (
                            <div key={idx} className="liquid-glass p-6 flex items-start gap-4 group hover:bg-white/5 transition-all">
                              <div className="mt-2 w-1.5 h-1.5 bg-rose-500 rounded-full flex-shrink-0" />
                              <p className="text-sm font-medium text-white/60 leading-relaxed group-hover:text-white transition-colors">{alert}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="feature-card h-full min-h-[400px] flex flex-col items-center justify-center text-center p-12 border-dashed border-white/10 bg-white/[0.01]">
                      <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                        <Sparkles className="w-8 h-8 text-white/20" />
                      </div>
                      <h3 className="text-2xl font-black mb-2">AWAITING INPUT</h3>
                      <p className="text-[10px] text-white/20 max-w-xs mx-auto leading-relaxed uppercase tracking-widest">
                        Configure your crop and location to generate real-time AI agricultural intelligence
                      </p>
                    </div>
                  )}
                </section>
              </motion.div>
            )}

            {activeTab === 'History' && (
              <motion.div key="history" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="max-w-4xl mx-auto space-y-12 pb-12">
                <div className="feature-card p-8 md:p-10 flex flex-col sm:flex-row gap-4 bg-white/5">
                  <div className="flex-1 relative">
                    <Phone className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
                    <input
                      type="tel" value={histPhone} onChange={e => setHistPhone(e.target.value)}
                      placeholder="Enter farmer phone number..."
                      className="w-full bg-black border border-white/10 rounded-2xl pl-16 pr-6 py-5 text-sm font-bold focus:border-emerald-500/50 outline-none transition-all"
                    />
                  </div>
                  <button onClick={fetchHistory} className="bg-white text-black font-black px-12 py-5 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest shadow-xl">
                    Search
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {histCases.map((c: DiagnosisCase) => (
                    <CaseCard key={c.id} item={c} />
                  ))}
                  {histSearched && histCases.length === 0 && !histLoading && (
                    <div className="col-span-full py-20 text-center">
                      <p className="text-white/20 font-black uppercase tracking-widest text-sm">No records found for this number.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'Map' && (
              <motion.div key="map" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="feature-card p-0 h-[600px] overflow-hidden relative border-white/10">
                <DiseaseMap />
              </motion.div>
            )}

            {activeTab === 'Weather' && (
              <motion.div key="weather" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="w-full pb-12">
                <WeatherStation />
              </motion.div>
            )}

            {activeTab === 'CaseDetail' && caseId && (
              <motion.div key="case-detail" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="w-full pb-12">
                <CaseDetailView id={caseId} onBack={() => router.push('/dashboard?tab=Cases')} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          height: 4px;
          width: 4px;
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
