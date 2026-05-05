'use client';

import { useState } from 'react';
import { Upload, Search, AlertCircle, Check, X } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useSWRConfig } from 'swr';

export default function DiagnosisPanel() {
  const [dragActive, setDragActive] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [treatmentObj, setTreatmentObj] = useState<any>(null);
  type LangKey = 'en' | 'hi' | 'gu' | 'mr';
  const [lang, setLang] = useState<LangKey>('en');
  const { mutate } = useSWRConfig();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setFile(file);
      setImage(URL.createObjectURL(file));
      await runDiagnosis(file);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFile(file);
      setImage(URL.createObjectURL(file));
      await runDiagnosis(file);
    }
  };

  const runDiagnosis = async (selectedFile: File) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await axios.post('http://localhost:8000/api/diagnose', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setPredictions(response.data.predictions);
        setTreatmentObj(response.data.predictions[0]?.treatment || null);
        mutate('http://localhost:8000/api/cases');
        mutate('http://localhost:8000/api/cases/stats');
      }
    } catch (error) {
      console.error("Diagnosis API failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const primaryResult = predictions[0];

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-emerald-500/20 rounded-2xl p-6 shadow-xl">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <Search className="w-5 h-5 text-emerald-400" />
          Manual Upload Analysis
        </h3>
        
        <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-full p-1 shadow-inner">
          {(['en', 'hi', 'gu', 'mr'] as LangKey[]).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                lang === l 
                  ? 'bg-emerald-500 text-slate-950 shadow-md' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {!image && (
        <div 
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById('fileInput')?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
            dragActive ? 'border-emerald-400 bg-emerald-500/10' : 'border-slate-700 hover:border-emerald-500/50'
          }`}
        >
          <input
            type="file"
            id="fileInput"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <Upload className="w-12 h-12 text-emerald-400/70 mb-4" />
          <p className="text-slate-300 font-medium mb-1">Drag & drop your crop image here</p>
          <p className="text-slate-500 text-sm">or click to browse (PNG, JPG)</p>
        </div>
      )}

      {image && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Left Column: Image & Primary Actions */}
          <div className="w-full space-y-4">
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video shadow-md">
              <img src={image} alt="Crop" className="w-full h-full object-cover" />
              {loading && (
                <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500"></div>
                  <p className="text-slate-300 text-sm mt-4 font-medium">Analyzing crop health metrics...</p>
                </div>
              )}
            </div>
            
            <div className="flex gap-3">
              <button 
                onClick={() => { setImage(null); setPredictions([]); setFile(null); setTreatmentObj(null); }}
                className="flex-1 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200 text-xs font-bold py-3 rounded-xl transition-colors border border-slate-800 flex items-center justify-center gap-1.5"
              >
                <X className="w-4 h-4" /> Remove Photo
              </button>
            </div>

            {primaryResult && !loading && (
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => alert('Feedback saved: Validated')}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 text-xs font-bold py-3 rounded-xl transition-all border border-emerald-500/20 shadow-sm"
                >
                  <Check className="w-4 h-4" /> This is correct
                </button>
                <button 
                  onClick={() => alert('Feedback saved: Flagged')}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-slate-950 text-xs font-bold py-3 rounded-xl transition-all border border-rose-500/20 shadow-sm"
                >
                  <X className="w-4 h-4" /> This is wrong
                </button>
              </div>
            )}
          </div>
          
          {/* Right Column: Diagnostics & Advice */}
          <div className="w-full">
            {primaryResult && !loading && (
              <motion.div 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div>
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 shadow-sm">
                    Analysis Complete
                  </span>
                </div>
                
                <h4 className="text-2xl font-black text-rose-400 flex items-center gap-2 leading-tight">
                  <AlertCircle className="w-6 h-6 flex-shrink-0" />
                  {lang === 'en' && primaryResult.label_en}
                  {lang === 'hi' && (primaryResult.label_hi || primaryResult.label_en)}
                  {lang === 'gu' && (primaryResult.label_gu || primaryResult.label_en)}
                  {lang === 'mr' && (primaryResult.label_mr || primaryResult.label_en)}
                </h4>

                {/* Confidence Bars for Top Predictions */}
                <div className="space-y-3 bg-slate-950 p-5 rounded-2xl border border-slate-800 shadow-inner">
                  <p className="text-slate-400 text-2xs font-bold tracking-wider mb-2 uppercase">Probabilities</p>
                  {predictions.map((pred, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-300 font-medium">
                          {lang === 'en' && pred.label_en}
                          {lang === 'hi' && (pred.label_hi || pred.label_en)}
                          {lang === 'gu' && (pred.label_gu || pred.label_en)}
                          {lang === 'mr' && (pred.label_mr || pred.label_en)}
                        </span>
                        <span className="text-emerald-400 font-extrabold">{(pred.confidence * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${idx === 0 ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50' : 'bg-slate-600'}`} 
                          style={{ width: `${pred.confidence * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                
                {treatmentObj && (
                  <div className="bg-emerald-500/10 rounded-2xl p-5 border border-emerald-500/20 space-y-3 shadow-sm">
                    <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      Agronomist Treatment Guide
                    </p>
                    {treatmentObj[lang] && (
                      <div className="space-y-2 text-slate-200 text-sm leading-relaxed">
                        <p><span className="text-slate-400 font-bold">
                          {lang === 'en' && 'Immediate Action: '}
                          {lang === 'hi' && 'त्वरित कार्रवाई: '}
                          {lang === 'gu' && 'તાત્કાલિક પગલાં: '}
                          {lang === 'mr' && 'त्वरित कारवाई: '}
                        </span>{treatmentObj[lang].immediate_action}</p>
                        <p><span className="text-slate-400 font-bold">
                          {lang === 'en' && 'Treatment: '}
                          {lang === 'hi' && 'उपचार: '}
                          {lang === 'gu' && 'સારવાર: '}
                          {lang === 'mr' && 'उपचार: '}
                        </span>{treatmentObj[lang].treatment}</p>
                        <p><span className="text-slate-400 font-bold">
                          {lang === 'en' && 'Prevention: '}
                          {lang === 'hi' && 'बचाव के उपाय: '}
                          {lang === 'gu' && 'નિવારણ ટિપ્સ: '}
                          {lang === 'mr' && 'प्रतिबंधक उपाय: '}
                        </span>{treatmentObj[lang].prevention}</p>
                      </div>
                    )}
                    {typeof treatmentObj === 'string' && (
                      <p className="text-slate-200 text-sm leading-relaxed">{treatmentObj}</p>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
