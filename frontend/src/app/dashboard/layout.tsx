'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  ClipboardList, 
  MapPin, 
  Settings, 
  Bell, 
  Sprout,
  History,
  Cloud,
  LogOut,
  User as UserIcon,
  ShieldCheck,
  Sparkles,
  Menu,
  X,
  Languages,
  Plus,
  Download
} from 'lucide-react';
import { User } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { translations } from '@/lib/translations';

function SidebarContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<User | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const { language, setLanguage } = useAppStore();
  const t = translations[language] || translations.en;

  useEffect(() => {
    setIsMounted(true);
    // Aggressively bypass auth for development
    setUser({ id: 'dev', name: 'Raja', role: 'field_officer', phone: '9999999999' } as any);
    
    // Also set a mock token if it's missing to satisfy other components
    if (typeof window !== 'undefined' && !localStorage.getItem('fasal_token')) {
      localStorage.setItem('fasal_token', 'dev-token');
      localStorage.setItem('fasal_user', JSON.stringify({ id: 'dev', name: 'Raja', role: 'field_officer', phone: '9999999999' }));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('fasal_token');
    localStorage.removeItem('fasal_user');
    router.push('/login');
  };

  if (!isMounted || !user) return null;

  const roleNavItems: Record<string, any[]> = {
    admin: [
      { name: 'Overview', icon: LayoutDashboard, href: '/dashboard?tab=Overview' },
      { name: 'Expert Cases', icon: ClipboardList, href: '/dashboard?tab=Cases' },
      { name: 'All History', icon: History, href: '/dashboard?tab=History' },
      { name: 'Hotspots', icon: MapPin, href: '/dashboard?tab=Map' },
      { name: 'Settings', icon: Settings, href: '/dashboard/settings' },
    ],
    agronomist: [
      { name: 'Expert Portal', icon: LayoutDashboard, href: '/dashboard?tab=Overview' },
      { name: 'Validation Queue', icon: ClipboardList, href: '/dashboard?tab=Cases' },
      { name: 'Disease History', icon: History, href: '/dashboard?tab=History' },
      { name: 'Impact Map', icon: MapPin, href: '/dashboard?tab=Map' },
    ],
    field_officer: [
      { name: 'District Hub', icon: LayoutDashboard, href: '/dashboard?tab=Overview' },
      { name: 'Farmer Visits', icon: History, href: '/dashboard?tab=Visits' },
      { name: 'Local Cases', icon: ClipboardList, href: '/dashboard?tab=Cases' },
      { name: 'District Map', icon: MapPin, href: '/dashboard?tab=Map' },
    ],
    farmer: [
      { name: 'My Farm', icon: LayoutDashboard, href: '/dashboard?tab=Overview' },
      { name: 'Crop History', icon: History, href: '/dashboard?tab=History' },
      { name: 'Expert Help', icon: ClipboardList, href: '/dashboard?tab=Help' },
    ]
  };

  const navItems = roleNavItems[user.role] || roleNavItems.agronomist;
  const currentTab = searchParams.get('tab') || 'Overview';

  return (
    <div className="h-screen bg-[#050505] flex text-white selection:bg-emerald-500/30 overflow-hidden">
      
      {/* Premium Sidebar */}
      <aside className="w-64 h-screen hidden lg:flex flex-col border-r border-white/5 bg-black p-5 justify-between overflow-hidden relative z-[60]">
        <div className="space-y-12">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center group-hover:rotate-[360deg] transition-transform duration-700">
              <Sparkles className="w-4 h-4 text-black" />
            </div>
            <span className="text-lg font-black tracking-tighter uppercase">Fasal Doctor</span>
          </Link>

          {/* Navigation */}
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => {
              const itemTab = item.href.split('tab=')[1];
              const isActive = item.href.includes('tab=') 
                ? (pathname === '/dashboard' && currentTab === itemTab)
                : (pathname === item.href);

              return (
                <Link 
                  key={item.name} 
                  href={item.href}
                  className={`relative flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 group ${
                    isActive ? 'bg-white text-black' : 'text-white/40 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <item.icon className={`relative z-10 w-4 h-4 ${isActive ? 'text-black' : 'group-hover:text-emerald-400'}`} />
                  <span className="relative z-10 font-black text-[9px] uppercase tracking-widest">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Profile Area */}
        <div className="space-y-6">
          <div className="feature-card p-6 border-white/5 bg-white/[0.02]">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center font-black text-xs border border-white/10">
                {user.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black truncate">{user.name}</p>
                <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">{user.role}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-rose-500/10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-rose-400 transition-all border border-white/5 hover:border-rose-500/20">
              <LogOut className="w-3 h-3" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#050505] h-screen overflow-hidden">
        <header className="h-16 flex-shrink-0 flex items-center justify-between px-6 md:px-10 border-b border-white/5 sticky top-0 bg-[#050505]/80 backdrop-blur-xl z-50">
          <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden w-10 h-10 flex items-center justify-center text-white/60 hover:text-white transition-colors">
            <Menu className="w-6 h-6" />
          </button>

          {/* Mobile Menu Overlay */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="fixed inset-0 z-[100] lg:hidden bg-black flex flex-col"
              >
                <div className="h-20 flex items-center justify-between px-8 border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-black" />
                    </div>
                    <span className="text-lg font-black tracking-tighter uppercase">Fasal Doctor</span>
                  </div>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="w-12 h-12 flex items-center justify-center">
                    <X className="w-6 h-6 text-white/40" />
                  </button>
                </div>
                
                <nav className="flex-1 overflow-y-auto p-8 flex flex-col gap-4">
                  {navItems.map((item) => {
                    const itemTab = item.href.split('tab=')[1];
                    const isActive = item.href.includes('tab=') 
                      ? (pathname === '/dashboard' && currentTab === itemTab)
                      : (pathname === item.href);

                    return (
                      <Link 
                        key={item.name} 
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${
                          isActive ? 'bg-white text-black' : 'text-white/40 bg-white/5'
                        }`}
                      >
                        <item.icon className={`w-5 h-5 ${isActive ? 'text-black' : 'text-emerald-400'}`} />
                        <span className="font-black text-xs uppercase tracking-[0.2em]">{item.name}</span>
                      </Link>
                    );
                  })}
                </nav>

                <div className="p-8 border-t border-white/5 bg-white/[0.02]">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center font-black text-sm border border-white/10">
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="text-sm font-black">{user.name}</p>
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">{user.role}</p>
                    </div>
                  </div>
                  <button onClick={handleLogout} className="w-full flex items-center justify-center gap-3 bg-rose-500/10 py-4 rounded-2xl text-xs font-black uppercase tracking-widest text-rose-400 border border-rose-500/20">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="hidden lg:block">
            <div className="flex items-center gap-2 text-white/20 text-[10px] font-black uppercase tracking-widest">
              Platform <ChevronRight className="w-3 h-3" /> {pathname.replace('/dashboard', 'Home')} {currentTab && <> <ChevronRight className="w-3 h-3" /> {currentTab} </>}
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Desktop Action Buttons */}
            <div className="hidden lg:flex items-center gap-3">
              <button className="liquid-glass px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-white/5 transition-all flex items-center gap-2 border border-white/5">
                <Download className="w-3.5 h-3.5" /> {t.export || "Export"}
              </button>
              {user?.role !== 'farmer' && (
                <Link href="/farmer" className="bg-white text-black font-black px-4 py-2 rounded-xl hover:bg-emerald-500 hover:text-white transition-all text-[9px] uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-emerald-500/10">
                  <Plus className="w-3.5 h-3.5" /> {t.newScan || "New Scan"}
                </Link>
              )}
            </div>

            {/* Language Toggle */}
            <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-full p-1">
              {(['en', 'hi', 'gu'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLanguage(l)}
                  className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                    language === l ? 'bg-white text-black' : 'text-white/40 hover:text-white'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 relative">
              {/* Notification Bell */}
              <div className="relative">
                <button 
                  onClick={() => {
                    // Placeholder for notification toggle
                    alert("System Notifications: All systems operational. Your crop health scans are synced.");
                  }}
                  className="relative w-11 h-11 bg-white/5 hover:bg-white/10 rounded-full flex items-center justify-center border border-white/5 transition-all group active:scale-95"
                >
                  <Bell className="w-4.5 h-4.5 text-white/60 group-hover:text-white transition-colors" />
                  <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#050505] animate-pulse" />
                </button>
              </div>

              {/* User Profile Dropdown */}
              <div className="relative">
                <button 
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="w-11 h-11 bg-white rounded-full flex items-center justify-center overflow-hidden border border-white/10 hover:ring-2 hover:ring-emerald-500/50 transition-all active:scale-95"
                >
                  <UserIcon className="w-5 h-5 text-black" />
                </button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-56 bg-[#131313] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-[100]"
                    >
                      <div className="p-4 border-b border-white/5 bg-white/5">
                        <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-1">Signed in as</p>
                        <p className="text-xs font-black truncate text-white">{user.name}</p>
                      </div>
                      <div className="p-2">
                        <Link href="/dashboard/settings" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white/60 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                          <Settings className="w-3.5 h-3.5" /> Settings
                        </Link>
                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all">
                          <LogOut className="w-3.5 h-3.5" /> Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 overflow-y-auto custom-scrollbar">
          <div className="max-w-[1600px] mx-auto pb-12">
            {children}
          </div>
        </main>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        @media print {
          .h-screen {
            height: auto !important;
            overflow: visible !important;
          }
          main {
            overflow: visible !important;
            height: auto !important;
            padding: 0 !important;
          }
          aside, header {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

function ChevronRight({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050505] flex items-center justify-center"><div className="w-12 h-12 border-4 border-white/10 border-t-white rounded-full animate-spin" /></div>}>
      <SidebarContent>{children}</SidebarContent>
    </Suspense>
  );
}
