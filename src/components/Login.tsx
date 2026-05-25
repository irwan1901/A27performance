/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { MockDatabase, encryptPassword } from '../data/mockDatabase';
import { ShieldCheck, Lock, User as UserIcon, HelpCircle, ToggleLeft, ToggleRight, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
  isDarkMode: boolean;
}

export default function Login({ onLoginSuccess, isDarkMode }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      const users = MockDatabase.getUsers();
      const encrypted = encryptPassword(password);
      
      const foundUser = users.find(
        u => u.username.toLowerCase() === username.toLowerCase() && u.passwordEnkripsi === encrypted
      );

      if (foundUser) {
        if (!foundUser.active) {
          setError('Akun Anda dinonaktifkan oleh administrator.');
          setIsLoading(false);
          return;
        }

        // Log login activity
        MockDatabase.addLog(foundUser.id, foundUser.username, 'INFO', 'System Login', `${foundUser.nama} (${foundUser.role}) berhasil masuk.`);
        onLoginSuccess(foundUser);
      } else {
        setError('Username atau password salah!');
        MockDatabase.addLog('SYSTEM', 'guest', 'WARN', 'Gagal Login', `Percobaan login gagal dengan username: "${username}"`);
      }
      setIsLoading(false);
    }, 600);
  };

  const handleQuickLogin = (role: UserRole) => {
    setError('');
    setIsLoading(true);
    let loginUser = 'admin';
    let loginPass = 'admin123';

    if (role === 'Kasir') {
      loginUser = 'kasir';
      loginPass = 'kasir123';
    } else if (role === 'Mekanik') {
      loginUser = 'mekanik';
      loginPass = 'mekanik123';
    } else if (role === 'Owner') {
      loginUser = 'owner';
      loginPass = 'owner123';
    }

    setTimeout(() => {
      const users = MockDatabase.getUsers();
      const encrypted = encryptPassword(loginPass);
      const foundUser = users.find(u => u.username === loginUser && u.passwordEnkripsi === encrypted);
      if (foundUser) {
        MockDatabase.addLog(foundUser.id, foundUser.username, 'INFO', 'Quick Login', `Akses cepat sebagai ${foundUser.role}`);
        onLoginSuccess(foundUser);
      } else {
        setError('Akun uji tidak ditemukan.');
      }
      setIsLoading(false);
    }, 400);
  };

  const config = MockDatabase.getPengaturan();
  const siteLogo = config.bengkelLogo;
  const siteName = config.bengkelNama || 'A27 PERFORMANCE';
  const brandPrimary = siteName.split(' ')[0] || 'A27';

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-carbon-950 via-carbon-900 to-carbon-950 text-white' 
        : 'bg-gradient-to-br from-zinc-100 via-zinc-200 to-zinc-100 text-zinc-900'
    }`}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[20%] left-[10%] w-72 h-72 rounded-full bg-neon-orange/10 blur-[100px]" />
        <div className="absolute bottom-[20%] right-[10%] w-96 h-96 rounded-full bg-neon-yellow/5 blur-[120px]" />
      </div>

      <div className={`w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border transition-all duration-300 ${
        isDarkMode ? 'glassmorphism border-white/5' : 'glassmorphism-light border-black/10'
      }`}>
        {/* Header Racing Header */}
        <div className="relative p-8 pb-4 text-center border-b border-white/5 bg-gradient-to-r from-neon-orange/20 to-transparent">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-orange to-amber-500 text-white shadow-lg mb-4 overflow-hidden relative">
            {siteLogo && siteLogo.length > 10 ? (
               <img src={siteLogo} alt="Logo" className="w-full h-full object-cover absolute inset-0" />
            ) : (
               <span className="font-display font-extrabold text-3xl italic tracking-wider">{brandPrimary.substring(0,3)}</span>
            )}
          </div>
          <h1 className="font-display font-extrabold text-2xl tracking-tight leading-none">
            {siteName}
          </h1>
          <p className="text-xs uppercase tracking-widest font-semibold mt-2 text-neon-orange">
            POS & WORKSHOP MANAGER
          </p>
          <div className="absolute top-4 right-4 text-xs font-mono px-2 py-0.5 rounded bg-black/40 text-neon-yellow border border-neon-yellow/30">
            SYSTEM v2.5
          </div>
        </div>

        {/* Content Form */}
        <div className="p-8">
          <form id="form-login" onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold mb-2 text-carbon-400">
                Username Akses
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-carbon-500">
                  <UserIcon size={18} />
                </div>
                <input
                  id="input-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username anda..."
                  className={`w-full pl-10 pr-4 py-3 rounded-lg text-sm bg-black/20 border transition-all outline-none focus:ring-1 focus:ring-neon-orange focus:border-neon-orange ${
                    isDarkMode ? 'border-white/10 text-white' : 'border-zinc-300 text-zinc-900 bg-white/50'
                  }`}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs uppercase tracking-wider font-semibold text-carbon-400">
                  Kata Sandi
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-carbon-500">
                  <Lock size={18} />
                </div>
                <input
                  id="input-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-4 py-3 rounded-lg text-sm bg-black/20 border transition-all outline-none focus:ring-1 focus:ring-neon-orange focus:border-neon-orange ${
                    isDarkMode ? 'border-white/10 text-white' : 'border-zinc-300 text-zinc-900 bg-white/50'
                  }`}
                />
              </div>
            </div>

            {error && (
              <div id="error-message" className="p-3 rounded bg-red-500/15 text-red-400 border border-red-500/35 text-xs text-center flex items-center justify-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
                {error}
              </div>
            )}

            <button
              id="btn-login-submit"
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-neon-orange to-amber-600 hover:from-neon-orange hover:to-orange-500 text-white font-semibold text-sm rounded-lg shadow-md hover:shadow-neon-orange/20 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Memvalidasi Akun...</span>
                </>
              ) : (
                <>
                  <span>MASUK SISTEM</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Quick Access Grid Removed per request */}
          <div className="mt-8 pt-6 border-t border-white/5">
            <div className="text-[10px] text-center text-carbon-500 mt-4 leading-relaxed">
              * Database te-remap otomatis ke Google Spreadsheet via simulator Google Apps Script. 
              Gunakan tab <b>Script GAS</b> di menu Pengaturan untuk memasang script nyata.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
