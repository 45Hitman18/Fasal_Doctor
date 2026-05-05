'use client';

import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();
  
  if (pathname?.startsWith('/dashboard')) return null;
  return (
    <footer className="w-full bg-black/60 backdrop-blur-xl border-t border-white/5 shrink-0 px-4 md:px-8 py-4 md:py-3 relative z-50">
      <div className="flex flex-col md:flex-row justify-between items-center max-w-[1600px] mx-auto gap-4 md:gap-0">
        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 text-center md:text-left">
          <span className="text-[10px] md:text-xs font-black text-white tracking-tighter uppercase">FASAL DOCTOR</span>
          <span className="text-[8px] md:text-[10px] text-white/40 uppercase tracking-[0.2em] font-bold">© 2026 EMPOWERING ROOTS</span>
        </div>
        <div className="flex gap-6 md:gap-8 justify-center">
          <a href="#" className="text-[8px] md:text-[10px] font-black text-white/50 hover:text-white uppercase tracking-widest transition-colors">Privacy</a>
          <a href="#" className="text-[8px] md:text-[10px] font-black text-white/50 hover:text-white uppercase tracking-widest transition-colors">Terms</a>
          <a href="#" className="text-[8px] md:text-[10px] font-black text-white/50 hover:text-white uppercase tracking-widest transition-colors">Support</a>
        </div>
      </div>
    </footer>
  );
}
