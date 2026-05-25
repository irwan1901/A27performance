/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { MockDatabase, encryptPassword, decryptPassword } from '../data/mockDatabase';
import { ShieldAlert, Users, PlusCircle, Trash2, Edit, Check, Lock, ToggleLeft, ToggleRight } from 'lucide-react';

interface UserProps {
  currentUser: User;
  isDarkMode: boolean;
}

export default function UserManagement({ currentUser, isDarkMode }: UserProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<any[]>([]);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [nama, setNama] = useState('');
  const [role, setRole] = useState<UserRole>('Kasir');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [active, setActive] = useState(true);

  // Success alert
  const [msg, setMsg] = useState('');

  useEffect(() => {
    refreshDB();
  }, []);

  const refreshDB = () => {
    setUsers(MockDatabase.getUsers());
    setLogs(MockDatabase.getLogs());
  };

  const triggerToast = (text: string) => {
    setMsg(text);
    setTimeout(() => setMsg(''), 3000);
  };

  const handleOpenAdd = () => {
    setEditUser(null);
    setUsername('');
    setNama('');
    setRole('Kasir');
    setPassword('');
    setPin('');
    setActive(true);
    setShowModal(true);
  };

  const handleOpenEdit = (u: User) => {
    setEditUser(u);
    setUsername(u.username);
    setNama(u.nama);
    setRole(u.role);
    setPassword(decryptPassword(u.passwordEnkripsi));
    setPin(u.pin || '');
    setActive(u.active);
    setShowModal(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !nama || !password) {
      triggerToast('Informasi akun tidak boleh dikosongkan!');
      return;
    }

    const currentUsers = MockDatabase.getUsers();

    if (editUser) {
      // Modify Mode
      const updated = currentUsers.map(u => {
        if (u.id === editUser.id) {
          return {
            ...u,
            username: username.toLowerCase().trim(),
            nama,
            role,
            passwordEnkripsi: encryptPassword(password),
            pin,
            active
          };
        }
        return u;
      });
      MockDatabase.setUsers(updated);
      MockDatabase.addLog(currentUser.id, currentUser.username, 'WARN', 'Edit User', `Mengubah kredensial user ${editUser.username}`);
      triggerToast('Kredensial login berhasil diperbarui!');
    } else {
      // Create Mode
      const nextId = `USR-0${currentUsers.length + 1}`;
      const newUser: User = {
        id: nextId,
        username: username.toLowerCase().trim(),
        nama,
        role,
        passwordEnkripsi: encryptPassword(password),
        active,
        pin
      };
      
      MockDatabase.setUsers([...currentUsers, newUser]);
      MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Tambah User', `Registrasi user baru @${username}`);
      triggerToast('User operasional baru sukses didaftarkan.');
    }

    setShowModal(false);
    refreshDB();
  };

  // Toggle activation
  const toggleUserStatus = (u: User) => {
    if (u.id === currentUser.id) {
      triggerToast('Kesalahan! Tidak boleh me-nonaktifkan akun milik Anda sendiri!');
      return;
    }

    const currentUsers = MockDatabase.getUsers();
    const updated = currentUsers.map(item => {
      if (item.id === u.id) {
        return { ...item, active: !item.active };
      }
      return item;
    });

    MockDatabase.setUsers(updated);
    MockDatabase.addLog(currentUser.id, currentUser.username, 'WARN', 'Toggle Aktivasi User', `Mengganti status aktivasi @${u.username}`);
    refreshDB();
    triggerToast(`Status akun @${u.username} berhasil diubah.`);
  };

  // Delete User helper
  const handleDeleteUser = (u: User) => {
    if (u.id === currentUser.id) {
      triggerToast('Fatal! Tidak diperbolehkan membuang profile Anda sendiri.');
      return;
    }
    const isConfirmed = window.confirm(`Apakah Anda yakin ingin membuang user @${u.username} dari sistem?`);
    if (!isConfirmed) return;

    const remaining = MockDatabase.getUsers().filter(x => x.id !== u.id);
    MockDatabase.setUsers(remaining);
    
    MockDatabase.addLog(currentUser.id, currentUser.username, 'DANGER', 'Hapus User', `Mendelete user @${u.username} secara permanen.`);
    refreshDB();
    triggerToast('User diblokir permanen.');
  };

  return (
    <div className="space-y-6">
      {/* Toast alert banner */}
      {msg && (
        <div className="fixed bottom-6 right-6 p-4 rounded-xl shadow-lg z-50 text-xs font-bold bg-amber-500/10 text-neon-orange border border-neon-orange/20">
          {msg}
        </div>
      )}

      {/* Grid: Users console and Activity timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Users list panel (Width 7) */}
        <div className={`lg:col-span-7 p-5 rounded-2xl border ${
          isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200'
        }`}>
          <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
            <div>
              <h3 className="font-display font-black text-sm tracking-wider uppercase text-white">⚙️ USER MANAGEMENT PANEL</h3>
              <p className="text-xs text-carbon-450">Konfigurasi hak akses login kasir, mekanik, admin, dan owner.</p>
            </div>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 cursor-pointer bg-neon-orange hover:bg-orange-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5"
            >
              <PlusCircle size={14} />
              <span>DAFTAR OPERATOR</span>
            </button>
          </div>

          <div className="space-y-3">
            {users.map((u, idx) => (
              <div 
                key={idx}
                className="p-4 rounded-xl bg-black/25 border border-white/5 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-white text-sm">{u.nama}</p>
                    <span className="text-[10px] bg-neon-orange/15 text-neon-orange px-2 py-0.5 rounded font-mono font-bold uppercase">
                      {u.role}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-550 mt-1 uppercase font-semibold font-mono">Username: @{u.username} • PIN: {u.pin || '-'}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => toggleUserStatus(u)}
                    className="p-1 px-2.5 rounded bg-black/40 border border-white/5 transition flex items-center gap-1 hover:border-zinc-500"
                  >
                    {u.active ? (
                      <span className="text-emerald-400 font-bold font-mono text-[9px] uppercase">🟢 Aktif</span>
                    ) : (
                      <span className="text-red-400 font-bold font-mono text-[9px] uppercase">🔴 Blokir</span>
                    )}
                  </button>

                  <button 
                    onClick={() => handleOpenEdit(u)}
                    className="p-1.5 rounded bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white transition cursor-pointer"
                  >
                    <Edit size={12} />
                  </button>

                  <button 
                    onClick={() => handleDeleteUser(u)}
                    className="p-1.5 rounded bg-red-500/10 text-red-550 hover:bg-red-550 hover:text-white transition cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Security Logs (Width 5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className={`p-5 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200'
          }`}>
            <h3 className="font-display font-black text-sm tracking-wider uppercase border-b border-white/5 pb-3 mb-4 text-neon-yellow flex items-center gap-2">
              <ShieldAlert size={16} />
              <span>TIMELINE LOG AUDIT AKTIVITAS</span>
            </h3>

            <div className="space-y-3.5 max-h-[22rem] overflow-y-auto pr-1">
              {logs.map((log, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-black/20 border border-white/5 text-xs text-carbon-300">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-white">@{log.username}</span>
                    <span className="text-[9px] text-zinc-500">{new Date(log.tanggal).toLocaleTimeString('id-ID')}</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 font-bold mt-1 text-neon-orange leading-tight">{log.aksi}</p>
                  <p className="text-[10px] text-zinc-500 mt-1 italic leading-relaxed font-semibold">"{log.detail}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* DETAILED USER SETUP MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 overflow-hidden shadow-2xl glassmorphism">
            
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-neon-orange/20 to-transparent flex justify-between items-center text-white">
              <h3 className="font-display font-black text-sm tracking-widest uppercase">👤 CONFIGURATOR USER DETAIL</h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-4 text-xs">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Username Akses</label>
                  <input
                    type="text"
                    required
                    placeholder="kasirbaru"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={editUser !== null}
                    className="w-full p-2 bg-black/25 text-white rounded border uppercase font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Nama Pegawai</label>
                  <input
                    type="text"
                    required
                    placeholder="Ade Setiawan"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className="w-full p-2 bg-black/25 text-white rounded border font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Otoritas Otorisasi (Role)</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full p-2 bg-black/25 text-white rounded border font-bold"
                  >
                    <option value="Admin">Admin (Full Access)</option>
                    <option value="Kasir">Kasir (POS Kasir)</option>
                    <option value="Mekanik">Mekanik (Progres Bengkel)</option>
                    <option value="Owner">Owner (Analisis Statistik)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">PIN Transaksi</label>
                  <input
                    type="text"
                    placeholder="PIN 4 Digit"
                    value={pin}
                    maxLength={6}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full p-2 bg-black/25 text-white rounded border font-mono tracking-widest text-center"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Password Akun (Enkripsi Default)</label>
                <div className="relative">
                  <Lock size={12} className="absolute left-2.5 top-2.5 text-carbon-500" />
                  <input
                    type="password"
                    required
                    placeholder="p@ssword123"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-8 pr-2 py-2 bg-black/25 text-white rounded border outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-carbon-800 text-white font-bold rounded hover:bg-carbon-700 transition"
                >
                  BATAL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 cursor-pointer bg-neon-orange hover:bg-orange-500 text-white font-extrabold rounded transition"
                >
                  SIMPAN OPERATOR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
