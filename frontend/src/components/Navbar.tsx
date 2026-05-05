'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, Languages, Menu, X, LayoutDashboard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { translations } from '@/lib/translations';

export default function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { language, setLanguage } = useAppStore();
  const t = translations[language];

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem('fasal_token'));
  }, []);

  // Hide Navbar only on dashboard routes
  if (pathname?.startsWith('/dashboard')) return null;

  const navLinks = [
    { href: '/advisory', label: t.cropAdvisory },
    { href: '/weather', label: t.weatherAdvisory },
  ];

  return (
    <nav className="w-full bg-black/40 backdrop-blur-md border-b border-white/10 shrink-0 relative z-[100]">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-3 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 text-lg md:text-xl font-black tracking-tighter text-white">
          <Sparkles className="w-4 h-4 md:w-5 h-5 text-emerald-500" />
          FASAL DOCTOR
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex gap-8 items-center">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-sans tracking-tight text-[10px] uppercase font-black text-white/70 hover:text-white transition-all"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex gap-3 md:gap-4 items-center">
          {/* Language Selector */}
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-xl border border-white/20 rounded-full px-2.5 py-1 md:px-3 md:py-1 hover:border-emerald-500 transition-all">
            <Languages className="w-3 md:w-3.5 h-3 md:h-3.5 text-emerald-500" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="bg-transparent text-white text-[9px] md:text-[10px] font-black outline-none cursor-pointer uppercase tracking-tighter"
            >
              <option value="en" className="bg-black text-white">EN</option>
              <option value="hi" className="bg-black text-white">HI</option>
              <option value="gu" className="bg-black text-white">GU</option>
            </select>
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:block">
            {isLoggedIn ? (
              <Link href="/dashboard" className="liquid-glass px-5 py-2 text-white font-sans tracking-tight text-[10px] uppercase font-black hover:scale-95 transition-transform flex items-center gap-2">
                <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
              </Link>
            ) : (
              <Link href="/login" className="font-sans tracking-tight text-[10px] uppercase font-black text-white/70 hover:text-white transition-all">
                Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-1 text-white hover:text-emerald-500 transition-colors"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-black/95 backdrop-blur-xl border-b border-white/10 md:hidden z-[90] overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="font-sans tracking-tight text-sm uppercase font-black text-white/70 hover:text-emerald-400 transition-all"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-4 border-t border-white/10 flex flex-col gap-4">
                {isLoggedIn ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setIsMenuOpen(false)}
                    className="liquid-glass w-full py-4 text-white text-center font-sans tracking-tight text-xs uppercase font-black flex items-center justify-center gap-2"
                  >
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setIsMenuOpen(false)}
                      className="text-white text-center font-sans tracking-tight text-xs uppercase font-black py-2"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setIsMenuOpen(false)}
                      className="bg-emerald-600 text-white text-center font-sans tracking-tight text-xs uppercase font-black py-4 rounded-xl"
                    >
                      Register Now
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
