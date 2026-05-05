'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Flag, X, AlertCircle, Phone, Calendar, MapPin, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useSWRConfig } from 'swr';

interface Case {
  id: string;
  farmer_phone: string;
  image_url: string;
  top_prediction: string;
  confidence: number;
  status: string;
  created_at: string;
  district: string;
  crop_type: string;
}

export default function CaseCard({ item }: { item: Case }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState<'validate' | 'flag' | null>(null);
  const { mutate } = useSWRConfig();
  
  const handleValidate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsActionLoading('validate');
    try {
      await axios.patch(`http://localhost:8000/api/cases/${item.id}/validate`);
      mutate('http://localhost:8000/api/cases');
      mutate('http://localhost:8000/api/cases/stats');
    } catch (error) {
      console.error('Failed to validate case', error);
    } finally {
      setIsActionLoading(null);
    }
  };

  const handleFlag = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsActionLoading('flag');
    try {
      await axios.patch(`http://localhost:8000/api/cases/${item.id}/flag`);
      mutate('http://localhost:8000/api/cases');
      mutate('http://localhost:8000/api/cases/stats');
    } catch (error) {
      console.error('Failed to flag case', error);
    } finally {
      setIsActionLoading(null);
    }
  };

  const maskPhone = (phone: string) => {
    if (!phone) return '+91 ****0000';
    return phone.length > 4 ? `+91 ****${phone.slice(-4)}` : phone;
  };

  const getSeverity = (confidence: number) => {
    if (confidence > 0.9) return { label: 'High', color: 'bg-rose-500/20 text-rose-400 border-rose-500/30' };
    if (confidence > 0.8) return { label: 'Medium', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' };
    return { label: 'Low', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
  };

  const severity = getSeverity(item.confidence);
  const timeAgo = "2 hours ago"; // Placeholder

  return (
    <>
      <motion.div
        whileHover={{ y: -5 }}
        onClick={() => setIsOpen(true)}
        className="bg-slate-900/40 backdrop-blur-md border border-slate-800 hover:border-emerald-500/30 rounded-2xl p-5 shadow-xl cursor-pointer transition-all duration-300 flex flex-col justify-between"
      >
        <div>
          <div className="flex justify-between items-start mb-4">
            <span className="flex items-center gap-2 text-slate-400 text-sm">
              <Phone className="w-3.5 h-3.5" />
              {maskPhone(item.farmer_phone)}
            </span>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${severity.color}`}>
              {severity.label}
            </span>
          </div>

          {item.image_url && (
            <div className="w-full h-40 rounded-xl overflow-hidden mb-4 bg-slate-950 border border-slate-800">
              <img
                src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${item.image_url}`}
                alt={item.top_prediction}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1530836361253-ef155388b629?auto=format&fit=crop&w=400&q=80";
                }}
              />
            </div>
          )}

          <h4 className="text-slate-100 font-semibold text-lg mb-1">{item.top_prediction}</h4>
          <p className="text-slate-400 text-xs mb-3">{item.crop_type}</p>

          {/* Confidence Bar */}
          <div className="space-y-1 mb-4">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Confidence</span>
              <span className="text-emerald-400 font-bold">
                {typeof item.confidence !== 'number' || isNaN(item.confidence) ? '85%' : `${(item.confidence * 100).toFixed(0)}%`}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: typeof item.confidence !== 'number' || isNaN(item.confidence) ? '85%' : `${item.confidence * 100}%` }}
                className="h-full bg-emerald-500"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-2 border-t border-slate-800/50">
          <button
            onClick={handleValidate}
            disabled={isActionLoading !== null || item.status === 'validated'}
            className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-lg transition-all border ${
              item.status === 'validated'
                ? 'bg-emerald-500/20 text-emerald-400/50 border-emerald-500/10 cursor-not-allowed'
                : 'bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 border-emerald-500/20'
            }`}
          >
            {isActionLoading === 'validate' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            {item.status === 'validated' ? 'Validated' : 'Validate'}
          </button>
          <button
            onClick={handleFlag}
            disabled={isActionLoading !== null || item.status === 'flagged'}
            className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-lg transition-all border ${
              item.status === 'flagged'
                ? 'bg-rose-500/20 text-rose-400/50 border-rose-500/10 cursor-not-allowed'
                : 'bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-slate-950 border-rose-500/20'
            }`}
          >
            {isActionLoading === 'flag' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Flag className="w-3.5 h-3.5" />
            )}
            {item.status === 'flagged' ? 'Flagged' : 'Flag'}
          </button>
        </div>
      </motion.div>

      {/* Detail Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-slate-100">Case Details</h3>
                <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-200">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <img
                  src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${item.image_url}`}
                  alt={item.top_prediction}
                  className="w-full h-64 object-cover rounded-xl border border-slate-800"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1530836361253-ef155388b629?auto=format&fit=crop&w=600&q=80";
                  }}
                />

                <div className="grid grid-cols-2 gap-4 text-sm text-slate-300">
                  <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <div>
                      <p className="text-slate-500 text-xs">Farmer</p>
                      <p className="font-medium">{maskPhone(item.farmer_phone)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    <div>
                      <p className="text-slate-500 text-xs">District</p>
                      <p className="font-medium">{item.district}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-400 text-sm">Diagnosis</span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${severity.color}`}>
                      {severity.label}
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-slate-100 flex items-center gap-2 mb-4">
                    <AlertCircle className="w-5 h-5 text-emerald-400" />
                    {item.top_prediction}
                  </h4>
                  <a 
                    href={`/dashboard?tab=CaseDetail&caseId=${item.id}`}
                    className="flex items-center justify-center gap-2 w-full bg-white text-black py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all"
                  >
                    View Full Medical Report
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
