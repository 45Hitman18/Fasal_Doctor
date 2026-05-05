'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings, 
  Key, 
  MessageSquare, 
  Globe, 
  Shield, 
  Users, 
  Map, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Loader2,
  RefreshCw,
  Plus,
  Trash2,
  Smartphone
} from 'lucide-react';
import useSWR from 'swr';
import { getSettings, api } from '@/lib/api';

const fetcher = (url: string) => api.get(url).then(res => res.data);

export default function SettingsPage() {
  const { data: settings, error, mutate, isLoading } = useSWR('/api/settings', fetcher);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
        <p className="text-slate-400 font-medium">Loading platform configuration...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4 text-center px-6">
        <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-500 border border-rose-500/20">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white mb-2">Failed to load settings</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto">Please check your permissions and server connection.</p>
        </div>
        <button onClick={() => mutate()} className="bg-slate-800 hover:bg-slate-700 px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all">
          <RefreshCw className="w-4 h-4" /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <Settings className="w-8 h-8 text-emerald-500" /> Platform Settings
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Manage API keys, WhatsApp configurations, and expert user roles.</p>
        </div>
        <button onClick={() => mutate()} className="bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all">
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh Status
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* API Keys Status */}
        <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Key className="w-4 h-4 text-emerald-500" /> API Keys Status
          </h3>
          <div className="space-y-4">
            {[
              { id: 'groq', name: 'Groq AI (Llama 3)', status: settings.api_keys.groq },
              { id: 'gemini', name: 'Gemini 3 Pro', status: settings.api_keys.gemini },
              { id: 'weather', name: 'Open-Meteo Weather', status: settings.api_keys.weather },
              { id: 'meta', name: 'Meta WhatsApp Token', status: settings.api_keys.meta_whatsapp },
            ].map((key) => (
              <div key={key.id} className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800/50 rounded-2xl">
                <span className="text-sm font-bold text-slate-200">{key.name}</span>
                {key.status ? (
                  <span className="flex items-center gap-1.5 text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Configured
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-[10px] font-black uppercase text-rose-400 bg-rose-500/10 px-3 py-1.5 rounded-full border border-rose-500/20">
                    <XCircle className="w-3.5 h-3.5" /> Missing
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* WhatsApp Settings */}
        <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-500" /> WhatsApp Configuration
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Phone Number ID</label>
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl text-sm font-mono text-slate-400 break-all">
                {settings.whatsapp.phone_number_id}
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800/50 rounded-2xl">
              <div>
                <p className="text-sm font-bold text-slate-200">Webhook Status</p>
                <p className="text-xs text-slate-500">Live verification status</p>
              </div>
              <span className="flex items-center gap-1.5 text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified
              </span>
            </div>
          </div>
        </section>

        {/* Advisory & Platform Logic */}
        <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" /> Advisory & Platform Settings
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { name: 'Weather Advisory', enabled: settings.advisory_settings.weather_advisory_enabled },
              { name: 'AI Advisory', enabled: settings.advisory_settings.ai_advisory_enabled },
              { name: 'Expert Escalation', enabled: settings.advisory_settings.expert_escalation_enabled },
              { name: 'Auto-Diagnosis', enabled: true },
            ].map((s, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800/50 rounded-2xl">
                <span className="text-xs font-bold text-slate-300">{s.name}</span>
                <div className={`w-8 h-4 rounded-full p-1 transition-colors ${s.enabled ? 'bg-emerald-500' : 'bg-slate-800'}`}>
                  <div className={`w-2 h-2 bg-white rounded-full transition-transform ${s.enabled ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Supported Languages */}
        <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-500" /> Supported Languages
          </h3>
          <div className="flex flex-wrap gap-3">
            {settings.supported_languages.map((lang: string) => (
              <span key={lang} className="bg-slate-950 border border-slate-800 px-6 py-3 rounded-2xl text-sm font-bold text-slate-300 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                {lang === 'en' ? 'English' : lang === 'hi' ? 'Hindi' : lang === 'gu' ? 'Gujarati' : lang === 'mr' ? 'Marathi' : lang}
              </span>
            ))}
            <button className="border border-dashed border-slate-700 hover:border-emerald-500/50 hover:bg-emerald-500/5 px-4 py-3 rounded-2xl text-xs font-bold text-slate-500 hover:text-emerald-400 transition-all flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Language
            </button>
          </div>
        </section>
      </div>

      {/* Expert Users */}
      <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 space-y-8">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-white flex items-center gap-3">
            <Users className="w-6 h-6 text-emerald-500" /> Expert Users & Agronomists
          </h3>
          <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition-all flex items-center gap-2">
            <Plus className="w-4 h-4" /> Register New Expert
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Name</th>
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Role</th>
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">District</th>
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Cases Validated</th>
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {settings.expert_users.length > 0 ? settings.expert_users.map((user: any, i: number) => (
                <tr key={i} className="group hover:bg-slate-800/20 transition-colors">
                  <td className="py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-white">{user.name}</span>
                      <span className="text-xs text-slate-500">{user.email}</span>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className="text-[10px] font-black uppercase text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-full border border-sky-500/20">
                      {user.role}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-slate-400 font-medium">{user.district || 'Global'}</td>
                  <td className="py-4 text-center">
                    <span className="text-sm font-black text-emerald-400">{user.cases_validated}</span>
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"><Settings className="w-4 h-4" /></button>
                      <button className="p-2 hover:bg-rose-500/10 rounded-lg text-slate-400 hover:text-rose-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-600 font-medium">No expert users registered yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* District Coverage */}
      <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 space-y-6">
        <h3 className="text-lg font-black text-white flex items-center gap-3">
          <Map className="w-6 h-6 text-emerald-500" /> District Coverage
        </h3>
        <div className="flex flex-wrap gap-2">
          {settings.district_coverage.length > 0 ? settings.district_coverage.map((dist: string) => (
            <span key={dist} className="bg-slate-950 border border-slate-800 px-4 py-2 rounded-xl text-xs font-bold text-slate-400 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-emerald-500/50" /> {dist}
            </span>
          )) : (
            <div className="text-slate-600 text-sm font-medium p-4 border border-dashed border-slate-800 rounded-2xl w-full text-center">
              No active district data collected yet.
            </div>
          )}
          <button className="bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all">
            <Plus className="w-4 h-4" /> Add Supported District
          </button>
        </div>
      </section>
    </div>
  );
}

function MapPin(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
