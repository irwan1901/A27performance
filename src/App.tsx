/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, UserRole } from './types';
import { MockDatabase } from './data/mockDatabase';

// Import Screens Components
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import KasirComponent from './components/Kasir';
import ServisComponent from './components/Servis';
import MasterData from './components/MasterData';
import PembelianComponent from './components/Pembelian';
import KeuanganComponent from './components/Keuangan';
import LaporanComponent from './components/Laporan';
import UserManagement from './components/UserManagement';
import PengaturanComponent from './components/Pengaturan';

// Icons from Lucide
import { 
  Menu, 
  X, 
  LayoutDashboard, 
  Tags, 
  Wrench, 
  FolderSync, 
  ShoppingBag, 
  Wallet, 
  BarChart, 
  Users2, 
  Settings2, 
  Power,
  Sun,
  Moon,
  ShieldCheck,
  Zap,
  Clock
} from 'lucide-react';

type ScreenView = 'dashboard' | 'kasir' | 'servis' | 'master' | 'pembelian' | 'keuangan' | 'laporan' | 'users' | 'settings';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeScreen, setActiveScreen] = useState<ScreenView>(() => {
    const saved = localStorage.getItem('a27_active_screen');
    return (saved as ScreenView) || 'dashboard';
  });
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Check login session on load
  useEffect(() => {
    const session = MockDatabase.validateSession();
    if (session) {
      setCurrentUser(session);
    }
    
    // Seed general initial mock lists on first launch
    MockDatabase.initializeData();

    // Setup active dynamic clock
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Track active screen
  useEffect(() => {
    localStorage.setItem('a27_active_screen', activeScreen);
  }, [activeScreen]);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    MockDatabase.saveSession(user);
    setActiveScreen('dashboard');
  };

  const handleLogout = () => {
    MockDatabase.logoutSession();
    setCurrentUser(null);
    setMobileMenuOpen(false);
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'Admin': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'Owner': return 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20';
      case 'Kasir': return 'bg-amber-500/10 text-amber-550 border border-amber-500/20';
      case 'Mekanik': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      default: return 'bg-zinc-500/10 text-zinc-400';
    }
  };

  // Helper function to verify permissions
  const canAccess = (screen: ScreenView): boolean => {
    if (!currentUser) return false;
    const role = currentUser.role;

    if (role === 'Admin') return true; // admins have full access!
    
    if (role === 'Kasir') {
      // Cashiers can use Dashboard, Cashier, Service, and Master Data (Client tab is accessible)
      return ['dashboard', 'kasir', 'servis', 'master'].includes(screen);
    }

    if (role === 'Mekanik') {
      // Mechanics can only use Dashboard and active service queues
      return ['dashboard', 'servis'].includes(screen);
    }

    if (role === 'Owner') {
      // Owners can view Dashboard indicators, Financial Ledgers and accounting reports
      return ['dashboard', 'keuangan', 'laporan'].includes(screen);
    }

    return false;
  };

  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} isDarkMode={isDarkMode} />;
  }

  const config = MockDatabase.getPengaturan();
  const siteLogo = config.bengkelLogo;
  const siteNameParts = config.bengkelNama ? config.bengkelNama.split(' ') : ['A27', 'PERFORMANCE'];
  const brandPrimary = siteNameParts[0];
  const brandSecondary = siteNameParts.slice(1).join(' ');

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-200 flex ${
      isDarkMode ? 'bg-carbon-955 text-zinc-100' : 'bg-zinc-50 text-zinc-900'
    }`}>
      
      {/* SIDEBAR FOR DESKTOP */}
      <aside className={`w-64 border-r fixed inset-y-0 left-0 z-30 transition-transform duration-200 xl:translate-x-0 flex flex-col justify-between ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'
      } ${
        isDarkMode ? 'bg-carbon-950 border-carbon-800' : 'bg-white border-zinc-200 shadow-xl xl:shadow-none'
      }`}>
        
        {/* Upper Brand Section */}
        <div>
          <div className="p-6 border-b border-carbon-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-neon-orange flex items-center justify-center font-bold text-white text-xl shadow-[0_0_15px_rgba(234,88,12,0.4)] overflow-hidden shrink-0 relative">
                {siteLogo && siteLogo.length > 10 ? (
                  <img src={siteLogo} alt="Logo" className="w-full h-full object-cover absolute inset-0" />
                ) : (
                  brandPrimary.substring(0, 3)
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold tracking-tight text-white uppercase">{brandPrimary}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest">{brandSecondary || 'Workshop Pro'}</span>
              </div>
            </div>
            
            <button 
              onClick={() => setMobileMenuOpen(false)} 
              className="xl:hidden text-zinc-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Nav list - Restricted by User Role */}
          <nav className="p-4 space-y-1">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-2 px-2">Main Menu</p>
            
            <button
              onClick={() => { setActiveScreen('dashboard'); setMobileMenuOpen(false); }}
              className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                activeScreen === 'dashboard' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-white/2'
              }`}
            >
              <LayoutDashboard size={14} />
              <span>DASHBOARD</span>
            </button>

            {canAccess('kasir') && (
              <button
                onClick={() => { setActiveScreen('kasir'); setMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeScreen === 'kasir' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-white/2'
                }`}
              >
                <Tags size={14} />
                <span>KASIR (POS)</span>
              </button>
            )}

            {canAccess('servis') && (
              <button
                onClick={() => { setActiveScreen('servis'); setMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeScreen === 'servis' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-white/2'
                }`}
              >
                <Wrench size={14} />
                <span>SERVIS BENGKEL</span>
              </button>
            )}

            {canAccess('master') && (
              <button
                onClick={() => { setActiveScreen('master'); setMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeScreen === 'master' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-white/2'
                }`}
              >
                <FolderSync size={14} />
                <span>DATA MASTER</span>
              </button>
            )}

            {canAccess('pembelian') && (
              <button
                onClick={() => { setActiveScreen('pembelian'); setMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeScreen === 'pembelian' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-white/2'
                }`}
              >
                <ShoppingBag size={14} />
                <span>BELANJA SUPPLIER</span>
              </button>
            )}

            {canAccess('keuangan') && (
              <button
                onClick={() => { setActiveScreen('keuangan'); setMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeScreen === 'keuangan' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-white/2'
                }`}
              >
                <Wallet size={14} />
                <span>MUTASI KEUANGAN</span>
              </button>
            )}

            {canAccess('laporan') && (
              <button
                onClick={() => { setActiveScreen('laporan'); setMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeScreen === 'laporan' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-white/2'
                }`}
              >
                <BarChart size={14} />
                <span>LAPORAN AUDIT</span>
              </button>
            )}

            {canAccess('users') && (
              <button
                onClick={() => { setActiveScreen('users'); setMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeScreen === 'users' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-white/2'
                }`}
              >
                <Users2 size={14} />
                <span>OPERATOR USER</span>
              </button>
            )}

            {canAccess('settings') && (
              <button
                onClick={() => { setActiveScreen('settings'); setMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition cursor-pointer ${
                  activeScreen === 'settings' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-white/2'
                }`}
              >
                <Settings2 size={14} />
                <span>PENGATURAN</span>
              </button>
            )}
          </nav>
        </div>

        {/* Lower Session Operator Indicator */}
        <div className="p-4 border-t border-carbon-800 space-y-3">
          <div className="flex items-center gap-3 p-3 bg-slate-900/45 border border-carbon-800/40 rounded-xl">
            <div className="w-9 h-9 rounded-full bg-carbon-800 border border-carbon-700 flex items-center justify-center font-bold text-white text-xs">
              {currentUser.nama.substring(0,2).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-white text-xs leading-none">@{currentUser.username}</p>
              <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1 mt-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                {currentUser.role} • Online
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full py-1.5 bg-red-600/10 hover:bg-neon-orange hover:text-white border border-red-500/25 transition text-red-400 rounded-lg text-[10px] font-black tracking-widest flex items-center justify-center gap-1.5 uppercase cursor-pointer"
          >
            <Power size={11} strokeWidth={2.5} />
            <span>KELUAR AKUN</span>
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER TOP-BAR */}
      <div className="flex-1 xl:pl-64 flex flex-col min-w-0">
        <header className={`h-16 px-4 sm:px-6 flex items-center justify-between border-b sticky top-0 z-20 ${
          isDarkMode ? 'bg-carbon-955 border-carbon-800' : 'bg-white border-zinc-200'
        }`}>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 text-zinc-400 hover:text-white rounded bg-carbon-800/10 hover:bg-white/5 border border-white/5 cursor-pointer"
            >
              <Menu size={16} />
            </button>
            
            <h1 className="font-display font-black text-sm tracking-wider uppercase text-white hidden sm:block">
              {activeScreen === 'dashboard' && '📊 Ringkasan Dashboard'}
              {activeScreen === 'kasir' && '🏬 Kasir POS Kas Kasir'}
              {activeScreen === 'servis' && '👨‍🔧 Antrean & Progres Servis'}
              {activeScreen === 'master' && '💾 Basis Data Master Bengkel'}
              {activeScreen === 'pembelian' && '📦 Resuplai & Pembelian Supplier'}
              {activeScreen === 'keuangan' && '👛 Slip Jurnal Keuangan Bengkel'}
              {activeScreen === 'laporan' && '📈 Analisis Laporan & Laba-Rugi'}
              {activeScreen === 'users' && '⚙️ Manajemen Operator'}
              {activeScreen === 'settings' && '🛠️ Preferensi Sistem Bengkel'}
            </h1>
          </div>

          {/* Quick Stats: Real UTC date and dynamic time */}
          <div className="flex items-center gap-3 text-xs">
            <div className="hidden md:flex items-center gap-1.5 p-1 px-3 bg-black/40 border rounded-lg text-white font-mono font-bold">
              <Clock size={12} className="text-neon-orange" />
              <span>
                {currentTime.toLocaleTimeString('id-US', { hour12: false })} UTC
              </span>
            </div>

            <button
              onClick={toggleDarkMode}
              className="p-2 cursor-pointer rounded-lg bg-black/20 border hover:border-zinc-500 text-zinc-300 hover:text-white"
            >
              {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </header>

        {/* SCREEN INTERACTION PANELS COMPILER CONTAINER (SPA ENGINE) */}
        <main className="p-4 sm:p-6 flex-1 max-w-7xl mx-auto w-full">
          {activeScreen === 'dashboard' && <Dashboard currentUser={currentUser} isDarkMode={isDarkMode} onNavigate={(screen: any) => setActiveScreen(screen)} />}
          {activeScreen === 'kasir' && <KasirComponent currentUser={currentUser} isDarkMode={isDarkMode} onNavigate={(screen: any) => setActiveScreen(screen)} />}
          {activeScreen === 'servis' && <ServisComponent currentUser={currentUser} isDarkMode={isDarkMode} onNavigate={(screen: any) => setActiveScreen(screen)} />}
          {activeScreen === 'master' && <MasterData currentUser={currentUser} isDarkMode={isDarkMode} />}
          {activeScreen === 'pembelian' && <PembelianComponent currentUser={currentUser} isDarkMode={isDarkMode} />}
          {activeScreen === 'keuangan' && <KeuanganComponent currentUser={currentUser} isDarkMode={isDarkMode} />}
          {activeScreen === 'laporan' && <LaporanComponent currentUser={currentUser} isDarkMode={isDarkMode} />}
          {activeScreen === 'users' && <UserManagement currentUser={currentUser} isDarkMode={isDarkMode} />}
          {activeScreen === 'settings' && <PengaturanComponent currentUser={currentUser} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />}
        </main>
      </div>
      
    </div>
  );
}
