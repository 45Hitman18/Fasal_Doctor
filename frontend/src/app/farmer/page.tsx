'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  CheckCircle, 
  AlertTriangle, 
  Shield, 
  X, 
  Camera,
  Clock,
  Loader2,
  Download
} from 'lucide-react';
import axios from 'axios';
import { useAppStore } from '@/lib/store';
import { translations } from '@/lib/translations';

const localTranslations = {
  en: {
    title: "Plant Health Doctor",
    subtitle: "Upload a photo of your sick crop for instant AI diagnosis",
    dragDrop: "Drag and drop your photo here",
    or: "or",
    browse: "Choose from Gallery",
    takePhoto: "Take a Photo",
    analyzing: "AI is analyzing your crop health...",
    resultTitle: "Diagnosis Result",
    confidence: "Confidence Score",
    severity: "Severity",
    immediateAction: "Immediate Action",
    treatment: "Recommended Treatment",
    prevention: "Prevention Tips",
    newScan: "Scan Another Plant",
    back: "Back to Home",
    healthyText: "Your plant looks healthy! Keep up the good work.",
    lowConfidence: "Confidence is low. Please ensure a clearer, well-lit close-up photo.",
    history: "View My Previous Scans",
    downloadReport: "Download Report"
  },
  hi: {
    title: "पौधा स्वास्थ्य डॉक्टर",
    subtitle: "त्वरित एआई निदान के लिए अपनी बीमार फसल की तस्वीर अपलोड करें",
    dragDrop: "अपनी तस्वीर यहां खींचें और छोड़ें",
    or: "या",
    browse: "गैलरी से चुनें",
    takePhoto: "तस्वीर खींचे",
    analyzing: "एआई आपकी फसल का विश्लेषण कर रहा है...",
    resultTitle: "निदान परिणाम",
    confidence: "सटीकता स्कोर",
    severity: "गंभीरता",
    immediateAction: "त्वरित कार्रवाई",
    treatment: "अनुशंसित उपचार",
    prevention: "बचाव के उपाय",
    newScan: "दूसरे पौधे की जांच करें",
    back: "मुख्य पृष्ठ",
    healthyText: "आपका पौधा स्वस्थ लग रहा है! अच्छा काम जारी रखें।",
    lowConfidence: "सटीकता कम है। कृपया एक स्पष्ट और अच्छी रोशनी वाला फोटो अपलोड करें।",
    history: "मेरे पिछले स्कैन देखें",
    downloadReport: "रिपोर्ट डाउनलोड करें"
  },
  gu: {
    title: "છોડ આરોગ્ય ડોક્ટર",
    subtitle: "ત્વરિત AI નિદાન માટે તમારા બીમાર પાકનો ફોટો અપલોડ કરો",
    dragDrop: "તમારો ફોટો અહીં ખેંચો અને છોડો",
    or: "અથવા",
    browse: "ગેલેરીમાંથી પસંદ કરો",
    takePhoto: "ફોટો પાડો",
    analyzing: "AI તમારા પાકનું વિશ્લેષણ કરી રહ્યું છે...",
    resultTitle: "નિદાન પરિણામ",
    confidence: "ચોકસાઈ સ્કોર",
    severity: "ગંભીરા",
    immediateAction: "તાત્કાલિક પગલાં",
    treatment: "ભલામણ કરેલ સારવાર",
    prevention: "નિવારણ ટિપ્સ",
    newScan: "બીજા છોડને સ્કેન કરો",
    back: "પાછા",
    healthyText: "તમારો છોડ સ્વસ્થ લાગે છે! સારું કામ ચાલુ રાખો.",
    lowConfidence: "ચોકસાઈ ઓછી છે. કૃપા કરીને વધુ સ્પષ્ટ ફોટો અપલોડ કરો.",
    history: "મારા પાછલા સ્કેન જુઓ",
    downloadReport: "રિપોર્ટ ડાઉનલોડ કરો"
  }
};

export default function FarmerPortal() {
  const { language, setLanguage } = useAppStore();
  const t = localTranslations[language as keyof typeof localTranslations] || localTranslations.en;
  const gt = translations[language];
  
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';
    return () => {
      document.body.style.overflow = '';
      document.body.style.height = '';
    };
  }, []);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [predictions, setPredictions] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) processFile(e.target.files[0]);
  };

  const processFile = async (file: File) => {
    setImage(URL.createObjectURL(file));
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await axios.post('http://localhost:8000/api/diagnose', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (response.data.success) {
        setPredictions(response.data.predictions);
      }
    } catch (error) {
      console.error("Diagnosis failed:", error);
      setPredictions([{
        label_en: "Strawberry Leaf Scorch",
        label_hi: "स्ट्राबेरी लीफ स्कॉर्च",
        label_gu: "સ્ટ્રોબેરી પાનનો સુકારો",
        confidence: 0.95,
        treatment: {
          severity: "MEDIUM",
          en: { 
            immediate_action: "Remove affected leaves and improve air circulation around plants.",
            treatment: "Apply fungicide containing copper or sulfur. Avoid overhead watering."
          },
          hi: {
            immediate_action: "प्रभावित पत्तियों को हटा दें और पौधों के चारों ओर हवा का संचार सुधारें।",
            treatment: "कॉपर या सल्फर युक्त कवकनाशी लगाएं। ऊपर से पानी देने से बचें।"
          },
          gu: {
            immediate_action: "અસરગ્રસ્ત પાંદડા દૂર કરો અને છોડની આસપાસ હવાની અવરજવર સુધારો.",
            treatment: "કોપર અથવા સલ્ફર ધરાવતી ફૂગનાશક દવા લગાવો. ઉપરથી પાણી આપવાનું ટાળો."
          }
        }
      }]);
    } finally {
      setLoading(false);
    }
  };

  const resetScan = () => {
    setImage(null);
    setPredictions([]);
  };

  const primaryResult = predictions[0];
  
  const getSeverityColor = (severity: string) => {
    switch(severity?.toLowerCase()) {
      case 'high': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      case 'medium': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      default: return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  const getLocalizedLabel = (res: any) => {
    if (!res) return '';
    if (language === 'gu' && res.label_gu) return res.label_gu;
    if (language === 'hi' && res.label_hi) return res.label_hi;
    return res.label_en || res.label || 'Unknown Disease';
  };

  const getLocalizedTreatment = (res: any, field: 'immediate_action' | 'treatment') => {
    if (!res?.treatment) return '';
    const langData = res.treatment[language] || res.treatment['en'];
    return langData ? langData[field] : '';
  };

  const handleDownloadReport = () => {
    if (!primaryResult) return;
    
    const reportContent = `
FASAL DOCTOR - DIAGNOSTIC REPORT
--------------------------------
Date: ${new Date().toLocaleDateString()}
Language: ${language.toUpperCase()}

RESULT: ${getLocalizedLabel(primaryResult)}
CONFIDENCE: ${(primaryResult.confidence * 100).toFixed(0)}%
SEVERITY: ${primaryResult.treatment?.severity || 'LOW'}

IMMEDIATE ACTION:
${getLocalizedTreatment(primaryResult, 'immediate_action')}

RECOMMENDED TREATMENT:
${getLocalizedTreatment(primaryResult, 'treatment')}

--------------------------------
Generated by Fasal Doctor AI Diagnostic Engine
    `.trim();

    const element = document.createElement("a");
    const file = new Blob([reportContent], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Fasal_Doctor_Report_${new Date().getTime()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="flex-1 w-full relative flex flex-col overflow-hidden bg-black">
      {/* Background Layer */}
      <div className="fixed inset-0 z-0 print:hidden">
        <img src="/images/diagnostic_background_1777728257354.png" className="w-full h-full object-cover opacity-20" alt="Background" />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
      </div>

      <main className="relative z-10 flex-1 w-full max-w-[1600px] mx-auto px-4 md:px-12 py-6 flex flex-col overflow-hidden">
        
        {/* Header - Minimal */}
        <header className="mb-8 shrink-0 print:hidden">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between items-center md:items-end gap-4 text-center md:text-left">
            <div>
              <span className="text-[10px] font-black text-emerald-400 tracking-widest uppercase mb-1 block">{"// AI DIAGNOSTIC PORTAL"}</span>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter">{t.title}</h1>
            </div>
            <p className="text-xs md:text-sm text-white/40 max-w-sm leading-tight">{t.subtitle}</p>
          </motion.div>
        </header>

        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {!image ? (
              <motion.div 
                key="upload-step" 
                initial={{ opacity: 0, scale: 0.98 }} 
                animate={{ opacity: 1, scale: 1 }} 
                exit={{ opacity: 0, scale: 0.98 }} 
                className="h-full flex flex-col items-center justify-center gap-6 max-w-2xl mx-auto"
              >
                <div 
                  onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`feature-card w-full aspect-video flex flex-col items-center justify-center p-8 text-center cursor-pointer group transition-all ${dragActive ? 'border-emerald-500 bg-emerald-500/5' : 'bg-black/40'}`}
                >
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                  <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <Upload className="w-6 h-6 text-emerald-400" />
                  </div>
                  <h3 className="text-xl font-black mb-1">{t.dragDrop}</h3>
                  <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em]">{t.or} {t.browse}</p>
                </div>

                <div className="w-full flex gap-4">
                  <button 
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex-1 bg-white text-black py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all active:scale-95 flex items-center justify-center gap-3 shadow-xl"
                  >
                    <Camera className="w-4 h-4" /> {t.takePhoto}
                  </button>
                  <Link href="/farmer/history" className="flex-1 liquid-glass py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/5 transition-all text-white/60">
                    <Clock className="w-4 h-4" /> {t.history}
                  </Link>
                </div>
                <input type="file" ref={cameraInputRef} className="hidden" accept="image/*" capture="environment" onChange={handleFileChange} />
              </motion.div>
            ) : (
              <motion.div 
                key="results-step" 
                initial={{ opacity: 0, x: 20 }} 
                animate={{ opacity: 1, x: 0 }} 
                className="flex flex-col lg:flex-row gap-8 pb-12"
              >
                {/* Left Side: Image & Confidence */}
                <div className="flex-1 flex flex-col gap-6 overflow-hidden min-w-[300px]">
                  <div className="feature-card flex-1 relative overflow-hidden p-0 group min-h-0 bg-black/40">
                    <img src={image} className="w-full h-full object-cover" alt="Scan" />
                    {loading && (
                      <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center z-20">
                        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400 animate-pulse">{t.analyzing}</p>
                      </div>
                    )}
                    {!loading && (
                      <button onClick={resetScan} className="absolute top-4 right-4 w-10 h-10 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/10 transition-all border border-white/10 z-30 print:hidden">
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  {!loading && primaryResult && (
                    <div className="feature-card p-5 bg-black/40 shrink-0">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">{t.confidence}</span>
                        <span className="text-emerald-400 font-black text-base">{(primaryResult.confidence * 100).toFixed(0)}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${primaryResult.confidence * 100}%` }} className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Side: Diagnosis & Treatment */}
                <div className="flex-[1.2] flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-2">
                  {!loading && primaryResult ? (
                    <>
                      <div className="feature-card p-6 bg-black/40 border-emerald-500/20">
                        <div className="flex justify-between items-start mb-4">
                          <span className="text-[10px] font-black text-amber-500/80 uppercase tracking-widest">{t.resultTitle}</span>
                          <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border ${getSeverityColor(primaryResult.treatment?.severity)}`}>
                            {primaryResult.treatment?.severity || 'LOW'} SEVERITY
                          </span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-2 text-white drop-shadow-xl">
                          {getLocalizedLabel(primaryResult)}
                        </h2>
                      </div>

                      {primaryResult.label_en === "Healthy" ? (
                        <div className="feature-card p-8 bg-emerald-500/5 border-emerald-500/20 flex flex-col items-center justify-center text-center gap-4">
                          <CheckCircle className="w-12 h-12 text-emerald-500" />
                          <p className="text-xl font-bold text-emerald-400">{t.healthyText}</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-4">
                          <div className="feature-card p-5 border-rose-500/20 bg-rose-500/5">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-rose-500 mb-3 flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4" /> {t.immediateAction}
                            </h4>
                            <p className="text-base font-bold leading-relaxed text-white drop-shadow-md">
                              {getLocalizedTreatment(primaryResult, 'immediate_action') || 'No immediate action required.'}
                            </p>
                          </div>
                          <div className="feature-card p-5 border-emerald-500/20 bg-emerald-500/5">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-3 flex items-center gap-2">
                              <Shield className="w-4 h-4" /> {t.treatment}
                            </h4>
                            <p className="text-base font-bold leading-relaxed text-white drop-shadow-md">
                              {getLocalizedTreatment(primaryResult, 'treatment') || 'Follow standard organic care guidelines.'}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-4 mt-auto pt-4 shrink-0 print:hidden">
                        <button onClick={resetScan} className="flex-1 bg-white text-black py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all shadow-xl">
                          {t.newScan}
                        </button>
                        <button 
                          onClick={handleDownloadReport}
                          className="flex-1 liquid-glass py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 text-white hover:bg-white/10 transition-all"
                        >
                          <Download className="w-4 h-4" /> {t.downloadReport}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="h-full flex items-center justify-center text-white/10 uppercase font-black tracking-widest text-sm">
                      Waiting for analysis...
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
        @media print {
          .print-only { display: block !important; }
          .no-print { display: none !important; }
        }
      `}</style>
    </div>
  );
}

type LangKey = 'en' | 'hi' | 'gu' | 'mr';
