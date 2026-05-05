'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { AlertTriangle, Map as MapIcon, Info, Plus, Minus } from 'lucide-react';

// Dynamically import the entire map component to avoid SSR issues with Leaflet
const MapContent = dynamic(() => import('./MapContent'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#0a0a0a] flex items-center justify-center border border-white/5 rounded-3xl">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-white/10 border-t-emerald-500 rounded-full animate-spin" />
        <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Initializing Geographic Engine...</p>
      </div>
    </div>
  )
});

export default function DiseaseMap() {
  return <MapContent />;
}
