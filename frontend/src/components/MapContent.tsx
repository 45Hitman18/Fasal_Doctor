'use client';

import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { AlertTriangle, Map as MapIcon, Info, Plus, Minus } from 'lucide-react';

const outbreakData = [
  { id: 'kutch', name: 'Kutch', cases: 150, risk: 'Moderate', type: 'Locust', coords: [23.25, 69.66] },
  { id: 'banaskantha', name: 'Banaskantha', cases: 300, risk: 'High', type: 'Leaf Curl', coords: [24.17, 72.43] },
  { id: 'mehsana', name: 'Mehsana', cases: 80, risk: 'Low', type: 'Blight', coords: [23.59, 72.36] },
  { id: 'patan', name: 'Patan', cases: 120, risk: 'Moderate', type: 'Rust', coords: [23.85, 72.12] },
  { id: 'sabarkantha', name: 'Sabarkantha', cases: 210, risk: 'High', type: 'Leaf Curl', coords: [23.63, 73.04] },
  { id: 'ahmedabad', name: 'Ahmedabad', cases: 50, risk: 'Low', type: 'Blight', coords: [23.02, 72.57] },
  { id: 'gandhinagar', name: 'Gandhinagar', cases: 45, risk: 'Low', type: 'Blight', coords: [23.21, 72.63] },
];

function ZoomControls() {
  const map = useMap();
  return (
    <div className="absolute top-6 right-6 z-[1000] flex flex-col gap-2">
      <button 
        onClick={() => map.setZoom(map.getZoom() + 1)}
        className="w-10 h-10 bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl flex items-center justify-center text-white hover:bg-emerald-500 hover:text-white transition-all shadow-2xl active:scale-95"
      >
        <Plus className="w-5 h-5" />
      </button>
      <button 
        onClick={() => map.setZoom(map.getZoom() - 1)}
        className="w-10 h-10 bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl flex items-center justify-center text-white hover:bg-emerald-500 hover:text-white transition-all shadow-2xl active:scale-95"
      >
        <Minus className="w-5 h-5" />
      </button>
    </div>
  );
}

export default function MapContent() {
  useEffect(() => {
    // Fix for Leaflet default icons
    const DefaultIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
    });
    L.Marker.prototype.options.icon = DefaultIcon;
  }, []);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'High': return '#ef4444';
      case 'Moderate': return '#f59e0b';
      case 'Low': return '#10b981';
      default: return '#3b82f6';
    }
  };

  return (
    <div className="w-full h-full relative overflow-hidden rounded-3xl border border-white/5 bg-[#050505]">
      {/* Header Overlay */}
      <div className="absolute top-6 left-6 z-[1000] flex flex-col gap-2">
        <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-2xl">
          <div className="flex items-center gap-3 mb-1">
            <MapIcon className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-black text-white uppercase tracking-tight">Active Hotspots</h3>
          </div>
          <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Real-time Outbreak Telemetry</p>
        </div>
      </div>

      {/* Legend Overlay */}
      <div className="absolute bottom-6 right-6 z-[1000] space-y-2">
         <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-2xl space-y-3">
            <h4 className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">Risk Intensity</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-rose-500" />
                <span className="text-[8px] font-black text-white/40 uppercase">High Outbreak</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-[8px] font-black text-white/40 uppercase">Moderate Threat</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-[8px] font-black text-white/40 uppercase">Low Incidence</span>
              </div>
            </div>
         </div>
      </div>

      {/* Map Container */}
      <MapContainer 
        center={[23.5, 71.5] as any} 
        zoom={7} 
        scrollWheelZoom={false}
        className="w-full h-full z-0"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        <ZoomControls />
        
        {outbreakData.map((district) => (
          <div key={district.id}>
            <Circle 
              center={district.coords as any}
              pathOptions={{ 
                fillColor: getRiskColor(district.risk), 
                color: getRiskColor(district.risk),
                fillOpacity: 0.2,
                weight: 1
              }}
              radius={district.cases * 100}
            />
            <Marker position={district.coords as any}>
              <Popup>
                <div className="p-1 min-w-[150px]">
                   <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className={`w-4 h-4 ${district.risk === 'High' ? 'text-rose-500' : 'text-amber-500'}`} />
                      <h4 className="text-sm font-black text-slate-900 uppercase">{district.name}</h4>
                   </div>
                   <div className="space-y-1 text-slate-600 font-medium">
                      <p className="text-xs flex justify-between">Total Cases: <span className="font-bold text-slate-900">{district.cases}</span></p>
                      <p className="text-xs flex justify-between">Common: <span className="font-bold text-rose-500">{district.type}</span></p>
                      <p className="text-xs flex justify-between">Threat Level: <span className={`font-bold ${district.risk === 'High' ? 'text-rose-600' : 'text-amber-600'}`}>{district.risk}</span></p>
                   </div>
                </div>
              </Popup>
            </Marker>
          </div>
        ))}
      </MapContainer>

      {/* Info Badge */}
      <div className="absolute bottom-6 left-6 z-[1000]">
        <div className="liquid-glass px-4 py-2 flex items-center gap-2 border-white/5">
           <Info className="w-3 h-3 text-emerald-400" />
           <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">Map Data: ISRO/IMD Remote Sensing</span>
        </div>
      </div>
    </div>
  );
}
