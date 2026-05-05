'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Search,
  Phone,
  Leaf,
  Clock,
  ShieldAlert,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Eye,
  Sparkles,
  Inbox,
  Loader2,
  XCircle,
} from 'lucide-react';
import { DiagnosisCase, getCasesByPhone, requestExpert } from '@/lib/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

/* ---------- status badge config ---------- */
const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: {
    label: 'Pending',
    color: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    icon: <Clock className="w-3 h-3" />,
  },
  reviewed: {
    label: 'Reviewed',
    color: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    icon: <Eye className="w-3 h-3" />,
  },
  validated: {
    label: 'Reviewed',
    color: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    icon: <Eye className="w-3 h-3" />,
  },
  solved: {
    label: 'Solved',
    color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    icon: <CheckCircle className="w-3 h-3" />,
  },
  needs_expert: {
    label: 'Needs Expert',
    color: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    icon: <ShieldAlert className="w-3 h-3" />,
  },
  flagged: {
    label: 'Flagged',
    color: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    icon: <AlertTriangle className="w-3 h-3" />,
  },
};

function getStatusBadge(status: string) {
  const cfg = statusConfig[status] || statusConfig.pending;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${cfg.color}`}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

/* ---------- confidence bar color ---------- */
function confidenceGradient(c: number) {
  if (c >= 0.75) return 'from-emerald-600 to-emerald-400';
  if (c >= 0.5) return 'from-amber-600 to-amber-400';
  return 'from-rose-600 to-rose-400';
}

/* ---------- date formatter ---------- */
function formatDate(iso: string | null) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/* ========== PAGE ========== */
export default function FarmerHistoryPage() {
  const [phone, setPhone] = useState('');
  const [cases, setCases] = useState<DiagnosisCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [expertLoadingId, setExpertLoadingId] = useState<string | null>(null);

  const fetchHistory = async () => {
    const trimmed = phone.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const data = await getCasesByPhone(trimmed);
      setCases(data);
    } catch (err: unknown) {
      console.error(err);
      setError('Failed to fetch scan history. Please check the phone number or try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleExpert = async (caseId: string) => {
    setExpertLoadingId(caseId);
    try {
      const updated = await requestExpert(caseId);
      setCases((prev) => prev.map((c) => (c.id === caseId ? { ...c, status: updated.status } : c)));
    } catch {
      alert('Failed to request expert. Please try again.');
    } finally {
      setExpertLoadingId(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') fetchHistory();
  };

  return (
    <div className="flex-1 w-full relative flex flex-col pb-16">
      {/* Background Gradients */}
      <div className="fixed inset-0 bg-gradient-to-b from-[#0f172a] via-[#052e16]/20 to-[#0f172a] -z-20" />
      <div className="fixed top-[-10%] right-[-10%] w-[400px] h-[400px] bg-emerald-600/10 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="fixed bottom-[-15%] left-[-10%] w-[350px] h-[350px] bg-teal-600/8 rounded-full blur-[100px] -z-10" />

      {/* ---- Header ---- */}
      <header className="w-full max-w-2xl mx-auto px-5 py-5 flex justify-between items-center border-b border-slate-900/80">
        <Link
          href="/farmer"
          className="flex items-center gap-2 text-slate-400 hover:text-emerald-400 transition-colors font-medium text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-400/30 px-3 py-1 rounded-full text-xs font-bold text-emerald-400">
          <Sparkles className="w-3.5 h-3.5" /> Scan History
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 pt-8">
        {/* ---- Title ---- */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 space-y-2"
        >
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-100">
            My Crop Scan History
          </h1>
          <p className="text-slate-400 text-sm">
            Enter your phone number to view all previous diagnoses
          </p>
        </motion.div>

        {/* ---- Phone Search ---- */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="phone-input"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="+919876543210"
                className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/50 transition-all"
              />
            </div>
            <button
              id="search-button"
              onClick={fetchHistory}
              disabled={loading || !phone.trim()}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold px-6 py-3.5 rounded-2xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 text-sm"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search
            </button>
          </div>
        </motion.div>

        {/* ---- Loading State ---- */}
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 gap-4"
            >
              <div className="relative">
                <div className="w-14 h-14 border-2 border-emerald-500/20 rounded-full" />
                <div className="absolute inset-0 w-14 h-14 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              </div>
              <p className="text-emerald-400 text-sm font-semibold animate-pulse">
                Fetching your scan history...
              </p>
            </motion.div>
          )}

          {/* ---- Error State ---- */}
          {!loading && error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-rose-500/10 border border-rose-500/25 rounded-2xl p-6 text-center space-y-2"
            >
              <XCircle className="w-10 h-10 text-rose-400 mx-auto" />
              <p className="text-rose-300 font-semibold text-sm">{error}</p>
              <button
                onClick={fetchHistory}
                className="text-xs text-rose-400 hover:text-rose-300 underline underline-offset-2 transition-colors"
              >
                Try again
              </button>
            </motion.div>
          )}

          {/* ---- Empty State ---- */}
          {!loading && !error && searched && cases.length === 0 && (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 gap-4 text-center"
            >
              <div className="w-20 h-20 bg-slate-900/60 border border-slate-800 rounded-3xl flex items-center justify-center">
                <Inbox className="w-9 h-9 text-slate-600" />
              </div>
              <div className="space-y-1">
                <p className="text-slate-300 font-semibold">No scans found</p>
                <p className="text-slate-500 text-sm max-w-xs">
                  We couldn&apos;t find any previous scans for this phone number. Try a different number or scan a new crop.
                </p>
              </div>
              <Link
                href="/farmer"
                className="mt-2 inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm transition-all hover:scale-[1.02]"
              >
                <Leaf className="w-4 h-4" /> Scan a Crop
              </Link>
            </motion.div>
          )}

          {/* ---- Results List ---- */}
          {!loading && !error && cases.length > 0 && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-5"
            >
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                {cases.length} scan{cases.length !== 1 ? 's' : ''} found
              </p>

              {cases.map((c, idx) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  className="bg-slate-900/50 backdrop-blur-md border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl"
                >
                  {/* Top: image + info */}
                  <div className="flex gap-0">
                    {/* Crop Image */}
                    <div className="w-28 sm:w-36 flex-shrink-0 relative bg-slate-800">
                      {c.image_url ? (
                        <img
                          src={
                            c.image_url.startsWith('http')
                              ? c.image_url
                              : `${API_URL}${c.image_url}`
                          }
                          alt={c.top_prediction}
                          className="w-full h-full object-cover min-h-[140px]"
                        />
                      ) : (
                        <div className="w-full h-full min-h-[140px] flex items-center justify-center">
                          <Leaf className="w-8 h-8 text-slate-700" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 p-4 space-y-3 min-w-0">
                      {/* Status + Date row */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        {getStatusBadge(c.status)}
                        <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(c.created_at)}
                        </span>
                      </div>

                      {/* Disease name */}
                      <h3 className="text-sm sm:text-base font-bold text-slate-100 leading-snug truncate">
                        {c.top_prediction}
                      </h3>

                      {/* Confidence bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-bold">
                          <span className="text-slate-500">Confidence</span>
                          <span className="text-emerald-400">
                            {(c.confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${c.confidence * 100}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut', delay: idx * 0.06 }}
                            className={`h-full bg-gradient-to-r ${confidenceGradient(c.confidence)} rounded-full`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Treatment & Action info */}
                  {(c.immediate_action || c.treatment_summary) && (
                    <div className="border-t border-slate-800/60 px-4 py-3 space-y-2">
                      {c.immediate_action && (
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-slate-300 leading-relaxed">
                            <span className="font-bold text-rose-400">Action: </span>
                            {c.immediate_action}
                          </p>
                        </div>
                      )}
                      {c.treatment_summary && (
                        <div className="flex items-start gap-2">
                          <Leaf className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-slate-300 leading-relaxed">
                            <span className="font-bold text-emerald-400">Treatment: </span>
                            {c.treatment_summary}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="border-t border-slate-800/60 px-4 py-3 flex flex-col gap-2">
                    <Link
                      href={`/dashboard/case?id=${c.id}`}
                      className="w-full flex items-center justify-center gap-1.5 bg-white text-slate-950 font-black text-xs py-2.5 rounded-xl transition-all hover:bg-emerald-500 hover:text-white"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Detailed Report
                    </Link>
                    <div className="flex gap-2">
                    <Link
                      href="/farmer"
                      className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-400 font-bold text-xs py-2.5 rounded-xl transition-all"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Scan again
                    </Link>
                    <button
                      onClick={() => handleExpert(c.id)}
                      disabled={c.status === 'needs_expert' || expertLoadingId === c.id}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 font-bold text-xs py-2.5 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {expertLoadingId === c.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ShieldAlert className="w-3.5 h-3.5" />
                      )}
                      {c.status === 'needs_expert' ? 'Expert Requested' : 'Need expert help'}
                    </button>
                  </div>
                </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
