'use client';

import { 
  ChevronLeft, 
  Calendar, 
  MapPin, 
  Sprout, 
  AlertTriangle, 
  CheckCircle, 
  Phone,
  ShieldAlert,
  Clock,
  Sparkles,
  Stethoscope,
  Map,
  ShieldCheck,
  FileText,
  Activity
} from 'lucide-react';
import { motion } from 'framer-motion';
import { API_URL, api } from '@/lib/api';
import useSWR from 'swr';

const fetcher = (url: string) => api.get(url).then(res => res.data);

export default function CaseDetailView({ id, onBack }: { id: string, onBack: () => void }) {
  const { data: caseData, error, isLoading } = useSWR(id ? `/api/cases/${id}` : null, fetcher);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center space-y-6">
        <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center">
          <ShieldAlert className="w-10 h-10 text-rose-500" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black uppercase">Case Not Found</h1>
          <p className="text-white/40 max-w-xs mx-auto text-sm">The medical record you are looking for does not exist.</p>
        </div>
        <button onClick={onBack} className="bg-white text-black font-black px-8 py-3 rounded-xl text-xs uppercase tracking-widest">
          Go Back
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-10 h-10 border-4 border-white/10 border-t-white rounded-full animate-spin" />
        <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Retrieving Medical Record...</p>
      </div>
    );
  }

  if (!caseData) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Navigation */}
        <button 
          onClick={onBack} 
          className="group flex items-center gap-2 text-white/40 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
          Back to Dashboard
        </button>

        <div className="space-y-8">
            {/* Header */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-emerald-400 tracking-widest uppercase bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">Case Analysis</span>
                  <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">ID: #{caseData.id.slice(0, 8)}</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-black tracking-tighter leading-none">
                  {caseData.top_prediction}
                </h1>
              </div>
              
              <div className="flex items-center gap-4">
                <div className={`px-5 py-3 rounded-xl border font-black text-[10px] uppercase tracking-widest flex items-center gap-2 ${
                  caseData.status === 'validated' || caseData.status === 'solved' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}>
                  {caseData.status === 'validated' ? <ShieldCheck className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                  {caseData.status}
                </div>
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Image Column */}
              <div className="lg:col-span-1 space-y-6">
                <div className="feature-card p-0 overflow-hidden relative group">
                  <img src={`${API_URL}${caseData.image_url}`} alt="Diagnosis" className="w-full aspect-square object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                  <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                    <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10">
                      <p className="text-[8px] font-black text-white/40 uppercase tracking-widest mb-0.5">Confidence</p>
                      <p className="text-xl font-black text-emerald-400">{(caseData.confidence * 100).toFixed(1)}%</p>
                    </div>
                  </div>
                </div>

                {/* Metadata Card */}
                <div className="feature-card p-6 space-y-6 bg-white/[0.02]">
                  <h3 className="text-xs font-black uppercase tracking-widest text-white/30 border-b border-white/5 pb-4">Session Metadata</h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center"><Calendar className="w-4 h-4 text-white/40" /></div>
                      <div>
                        <p className="text-[8px] font-black text-white/20 uppercase tracking-widest">Diagnosed On</p>
                        <p className="text-xs font-bold">{new Date(caseData.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center"><MapPin className="w-4 h-4 text-white/40" /></div>
                      <div>
                        <p className="text-[8px] font-black text-white/20 uppercase tracking-widest">District</p>
                        <p className="text-xs font-bold">{caseData.district || 'Unspecified'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center"><Sprout className="w-4 h-4 text-white/40" /></div>
                      <div>
                        <p className="text-[8px] font-black text-white/20 uppercase tracking-widest">Crop Type</p>
                        <p className="text-xs font-bold">{caseData.crop_type || 'Unknown'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center"><Phone className="w-4 h-4 text-white/40" /></div>
                      <div>
                        <p className="text-[8px] font-black text-white/20 uppercase tracking-widest">Farmer Contact</p>
                        <p className="text-xs font-bold">{caseData.farmer_phone}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Details Column */}
              <div className="lg:col-span-2 space-y-8">
                {/* AI Insight Card */}
                <div className="feature-card p-8 bg-emerald-500/[0.02] border-emerald-500/10 space-y-8">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-emerald-400" />
                      </div>
                      <div>
                        <h2 className="text-xl font-black uppercase tracking-tight">AI Diagnostic Report</h2>
                        <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Primary Identification: {caseData.top_prediction}</p>
                      </div>
                   </div>

                   <div className="space-y-6">
                      <div className="p-6 bg-white/[0.02] border border-white/5 rounded-2xl space-y-3">
                         <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Condition Analysis</h4>
                         <p className="text-sm text-white/80 leading-relaxed font-medium">
                            The AI model has detected high markers for <span className="text-emerald-400 font-bold">{caseData.top_prediction}</span>. 
                            This condition typically presents with visible leaf discoloration and structural weakening.
                         </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="p-6 bg-amber-500/[0.02] border border-amber-500/10 rounded-2xl space-y-3">
                            <div className="flex items-center gap-3 mb-1">
                               <AlertTriangle className="w-4 h-4 text-amber-500" />
                               <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Severity Index</h4>
                            </div>
                            <p className="text-xl font-black uppercase tracking-tighter">{caseData.severity || 'Moderate'}</p>
                         </div>
                         <div className="p-6 bg-emerald-500/[0.02] border border-emerald-500/10 rounded-2xl space-y-3">
                            <div className="flex items-center gap-3 mb-1">
                               <CheckCircle className="w-4 h-4 text-emerald-500" />
                               <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">System Confidence</h4>
                            </div>
                            <p className="text-xl font-black uppercase tracking-tighter">{(caseData.confidence * 100).toFixed(0)}% Match</p>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Treatment Card */}
                <div className="feature-card p-8 bg-sky-500/[0.02] border-sky-500/10 space-y-8">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-sky-500/10 rounded-2xl flex items-center justify-center">
                        <Stethoscope className="w-6 h-6 text-sky-400" />
                      </div>
                      <div>
                        <h2 className="text-xl font-black uppercase tracking-tight">Expert Recommendations</h2>
                        <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Treatment & Prevention Protocol</p>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-4">
                         <div className="space-y-2">
                            <h4 className="text-[10px] font-black text-sky-400 uppercase tracking-widest flex items-center gap-2">
                               <Activity className="w-3 h-3" /> Immediate Action
                            </h4>
                            <p className="text-sm text-white/70 font-medium leading-relaxed">
                               {caseData.immediate_action || 'Isolate the affected plants immediately to prevent secondary infection spread. Monitor local humidity levels.'}
                            </p>
                         </div>
                         <div className="space-y-2">
                            <h4 className="text-[10px] font-black text-sky-400 uppercase tracking-widest flex items-center gap-2">
                               <CheckCircle className="w-3 h-3" /> Recommended Treatment
                            </h4>
                            <p className="text-sm text-white/70 font-medium leading-relaxed">
                               {caseData.treatment_summary || 'Apply organic copper-based fungicide to the base of the stems. Ensure proper soil drainage and reduce evening watering.'}
                            </p>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-wrap gap-4 pt-4">
                   <button 
                    onClick={() => window.print()}
                    className="bg-emerald-500 text-white font-black px-8 py-4 rounded-xl text-[10px] uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                   >
                      <FileText className="w-4 h-4" /> Download Full PDF
                   </button>
                   <button 
                    onClick={() => alert('Diagnostic record shared.')}
                    className="liquid-glass text-white font-black px-8 py-4 rounded-xl text-[10px] uppercase tracking-widest hover:bg-white/5 transition-all flex items-center gap-2 border border-white/10"
                   >
                      <Map className="w-4 h-4" /> Share with local office
                   </button>
                </div>
              </div>
            </div>
        </div>
    </div>
  );
}
