/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Keuangan } from '../types';
import { MockDatabase } from '../data/mockDatabase';
import { Wallet, PlusCircle, ArrowUpRight, ArrowDownLeft, FileCheck, Landmark } from 'lucide-react';

interface KeuanganProps {
  currentUser: User;
  isDarkMode: boolean;
}

export default function KeuanganComponent({ currentUser, isDarkMode }: KeuanganProps) {
  const [logs, setLogs] = useState<Keuangan[]>([]);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [tipe, setTipe] = useState<'Masuk' | 'Keluar'>('Keluar');
  const [kategori, setKategori] = useState('Operasional');
  const [deskripsi, setDeskripsi] = useState('');
  const [jumlah, setJumlah] = useState(0);
  const [metode, setMetode] = useState<'Kas' | 'Bank'>('Kas');

  // Trigger toast alert
  const [toast, setToast] = useState('');

  useEffect(() => {
    refreshDB();
  }, []);

  const refreshDB = () => {
    setLogs(MockDatabase.getKeuanganLogs());
  };

  const handleCreateCashflow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deskripsi) {
      setToast('Harap deskripsikan transaksi!');
      setTimeout(() => setToast(''), 3000);
      return;
    }
    if (jumlah <= 0) {
      setToast('Jumlah dana wajib diisi!');
      setTimeout(() => setToast(''), 3000);
      return;
    }

    let updated = [...logs];
    if (editId) {
      updated = updated.map(item => {
        if (item.id === editId) {
          return { ...item, tipe, kategori, deskripsi, jumlah, metode };
        }
        return item;
      });
      // Log system activity
      MockDatabase.addLog(
        currentUser.id,
        currentUser.username,
        'INFO',
        'Edit Kas',
        `Mengupdate log kasflow ${editId}: "${deskripsi}" senilai ${formatRupiah(jumlah)}`
      );
    } else {
      const nextId = `KEU-00${logs.length + 1}`;
      const newRecord: Keuangan = {
        id: nextId,
        tanggal: new Date().toISOString(),
        tipe,
        kategori,
        deskripsi,
        jumlah,
        metode
      };
      updated = [newRecord, ...logs];
      // Log system activity
      MockDatabase.addLog(
        currentUser.id,
        currentUser.username,
        'INFO',
        'Registrasi Kas',
        `Menulis log kasflow ${tipe}: "${deskripsi}" senilai ${formatRupiah(jumlah)}`
      );
    }

    MockDatabase.setKeuanganLogs(updated);

    // Reset Form
    setEditId(null);
    setDeskripsi('');
    setJumlah(0);
    setTipe('Keluar');
    setKategori('Operasional');
    setMetode('Kas');
    setShowModal(false);
    refreshDB();

    setToast(editId ? 'Trx Slip kasflow diperbarui.' : 'Trx Slip kasflow terekam.');
    setTimeout(() => setToast(''), 3000);
  };

  const handleEditClick = (item: Keuangan, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditId(item.id);
    setTipe(item.tipe);
    setKategori(item.kategori);
    setDeskripsi(item.deskripsi);
    setJumlah(item.jumlah);
    setMetode(item.metode);
    setShowModal(true);
  };

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleDeleteCashflow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteConfirmId(id);
  };

  const confirmDeleteCashflow = () => {
    if (!deleteConfirmId) return;
    const updated = logs.filter(l => l.id !== deleteConfirmId);
    MockDatabase.setKeuanganLogs(updated);
    MockDatabase.addLog(currentUser.id, currentUser.username, 'WARN', 'Hapus Kas', `Menghapus log kasflow ${deleteConfirmId}`);
    refreshDB();
    setDeleteConfirmId(null);
    setToast('Log keuangan dihapus.');
    setTimeout(() => setToast(''), 3000);
  };

  // Finance computation metrics
  const totalMasuk = logs.filter(l => l.tipe==='Masuk').reduce((a,c)=>a+c.jumlah,0);
  const totalKeluar = logs.filter(l => l.tipe==='Keluar').reduce((a,c)=>a+c.jumlah,0);
  const totalSaldo = totalMasuk - totalKeluar;

  const totalKasOnly = logs.filter(l => l.metode === 'Kas').reduce((acc, l) => acc + (l.tipe === 'Masuk' ? l.jumlah : -l.jumlah), 0);
  const totalBankOnly = logs.filter(l => l.metode === 'Bank').reduce((acc, l) => acc + (l.tipe === 'Masuk' ? l.jumlah : -l.jumlah), 0);

  const formatRupiah = (number: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
  };

  return (
    <div className="space-y-6">
      {/* Toast alert indicator */}
      {toast && (
        <div className="fixed bottom-6 right-6 p-4 rounded-xl shadow-lg z-50 text-xs font-bold leading-none bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
          {toast}
        </div>
      )}

      {/* Main KPI Finance Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Balance Sheet */}
        <div className={`p-5 rounded-2xl border flex items-center justify-between ${
          isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200 shadow-sm'
        }`}>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-carbon-450">TOTAL SALDO AKTIF BENGKEL</p>
            <h3 className="text-xl sm:text-2xl font-display font-black tracking-tight mt-1 text-neon-orange">
              {formatRupiah(totalSaldo)}
            </h3>
            <p className="text-[10px] font-semibold text-carbon-500 mt-1 flex gap-2">
              <span>👛 Laci Kas: {formatRupiah(totalKasOnly)}</span>
              <span>🏦 Bank: {formatRupiah(totalBankOnly)}</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-neon-orange/15 text-neon-orange">
            <Wallet size={22} />
          </div>
        </div>

        {/* Card 2: Income Cash Inflows */}
        <div className={`p-5 rounded-2xl border flex items-center justify-between ${
          isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200 shadow-sm'
        }`}>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-carbon-450 font-sans">TOTAL PENERIMAAN (INFLOW)</p>
            <h3 className="text-xl sm:text-2xl font-display font-black tracking-tight text-emerald-400 mt-1">
              {formatRupiah(totalMasuk)}
            </h3>
            <p className="text-[10px] font-mono text-carbon-500 mt-1">Dari kasir penjualan & jasa</p>
          </div>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-emerald-555/15 text-emerald-400">
            <ArrowUpRight size={22} />
          </div>
        </div>

        {/* Card 3: Outflow Outflows */}
        <div className={`p-5 rounded-2xl border flex items-center justify-between ${
          isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200 shadow-sm'
        }`}>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-carbon-450 font-sans">TOTAL PENGELUARAN (OUTFLOW)</p>
            <h3 className="text-xl sm:text-2xl font-display font-black tracking-tight text-red-400 mt-1">
              {formatRupiah(totalKeluar)}
            </h3>
            <p className="text-[10px] font-mono text-carbon-500 mt-1">Gaji mekanik & belanja spareparts</p>
          </div>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-red-500/15 text-red-400">
            <ArrowDownLeft size={22} />
          </div>
        </div>
      </div>

      {/* General Book Register list */}
      <div className={`p-6 rounded-2xl border ${
        isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200 shadow-sm'
      }`}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5 pb-4 border-b border-white/5">
          <div>
            <h3 className="font-display font-black text-sm tracking-wider uppercase text-white">📖 JURNAL LOG KAS MUTASI UMUM</h3>
            <p className="text-xs text-carbon-400">Arsip mutasi debet/kredit keuangan seluruh usaha bengkel A27.</p>
          </div>
          <button
            onClick={() => {
              setEditId(null);
              setTipe('Keluar');
              setKategori('Operasional');
              setDeskripsi('');
              setJumlah(0);
              setMetode('Kas');
              setShowModal(true);
            }}
            className="px-4 py-2 bg-neon-orange cursor-pointer hover:bg-orange-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5"
          >
            <PlusCircle size={14} />
            <span>ARIP DANA DARURAT / EXPENSE</span>
          </button>
        </div>

        {logs.length === 0 ? (
          <p className="text-center py-10 text-xs text-carbon-505">Buku kas harian masih kosong melompong.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="text-[10px] font-extrabold uppercase tracking-widest border-b border-white/5 text-carbon-450">
                  <th className="pb-3 pl-2">Nota Slip</th>
                  <th className="pb-3 text-center">Tipe</th>
                  <th className="pb-3">Kategori</th>
                  <th className="pb-3">Deskripsi Ledger</th>
                  <th className="pb-3 text-center">Akun</th>
                  <th className="pb-3 text-right">Jumlah Nilai</th>
                  <th className="pb-3 text-center pr-2">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/4">
                {logs.map((item, idx) => (
                  <tr key={idx} className="hover:bg-white/2 transition group">
                    <td className="py-3 pl-2 font-mono text-[11px] font-bold text-carbon-450">{item.id}</td>
                    <td className="py-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                        item.tipe === 'Masuk' ? 'bg-emerald-500/10 text-emerald-450' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {item.tipe}
                      </span>
                    </td>
                    <td className="py-3 font-semibold text-xs text-carbon-350">{item.kategori}</td>
                    <td className="py-3">
                      <p className="font-semibold text-xs text-white leading-tight">{item.deskripsi}</p>
                      <p className="text-[10px] text-zinc-550 mt-0.5 font-semibold font-mono">{new Date(item.tanggal).toLocaleString('id-ID')}</p>
                    </td>
                    <td className="py-3 text-center">
                      <span className={`px-1.5 py-0.5 text-[8px] font-bold rounded ${item.metode === 'Bank' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20':'bg-amber-500/10 text-amber-500 border border-amber-500/20'}`}>
                        {item.metode === 'Bank' ? '🏦 Bank':'👛 Cash'}
                      </span>
                    </td>
                    <td className={`py-3 text-right font-mono font-bold text-xs ${item.tipe === 'Masuk' ?'text-emerald-400':'text-red-400'}`}>
                      {item.tipe === 'Masuk' ? '+':'-'}{formatRupiah(item.jumlah)}
                    </td>
                    <td className="py-3 text-center pr-2">
                       <div className="flex items-center justify-center gap-3">
                          <button onClick={(e) => handleEditClick(item, e)} className="text-zinc-500 hover:text-neon-orange cursor-pointer transition-colors" title="Edit Transaksi">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                          </button>
                          <button onClick={(e) => handleDeleteCashflow(item.id, e)} className="text-zinc-500 hover:text-red-500 cursor-pointer transition-colors" title="Hapus Transaksi">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                          </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ARSIP EXPENSES OPERASIONAL MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 overflow-hidden shadow-2xl glassmorphism">
            
            {/* Modal top */}
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-neon-orange/20 to-transparent flex justify-between items-center text-white">
              <h3 className="font-display font-black text-sm tracking-wider uppercase">📝 TRANS-LOG MUTASI DANA</h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleCreateCashflow} className="p-6 space-y-4 text-xs">
              
              <div className="grid grid-cols-2 gap-3 mb-1">
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Mutasi Aliran</label>
                  <select
                    value={tipe}
                    onChange={(e) => setTipe(e.target.value as any)}
                    className="w-full p-2 bg-black/25 border text-white rounded-lg font-bold"
                  >
                    <option value="Keluar">⭕ Outflow (Biaya/Pengambilan)</option>
                    <option value="Masuk">🟢 Inflow (Suntikan Dana/Pendapatan)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Kategori Kas</label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full p-2 bg-black/25 border text-white rounded-lg"
                  >
                    <option value="Operasional">Operasional (ATK, Listrik, Ruko)</option>
                    <option value="Gaji Mekanik">Gaji & Upah Mekanik</option>
                    <option value="Inventori">Belanja Inventori Part</option>
                    <option value="Suntikan Modal">Suntikan Modal Owner</option>
                    <option value="Lain-lain">Lain-lain</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Deskripsi Kegunaan Dana</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Pembelian gas oksigen las / Snack sore mekanik..."
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  className="w-full p-2.5 bg-black/25 border text-white rounded-lg outline-none focus:ring-1 focus:ring-neon-orange"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Jumlah Nominal Dana (Rp)</label>
                  <input
                    type="number"
                    required
                    value={jumlah || ''}
                    onChange={(e) => setJumlah(parseInt(e.target.value) || 0)}
                    placeholder="Nilai Rupiah"
                    className="w-full p-2 bg-black/25 border text-white rounded-lg font-mono text-neon-yellow font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Akun Penyimpanan</label>
                  <select
                    value={metode}
                    onChange={(e) => setMetode(e.target.value as any)}
                    className="w-full p-2 bg-black/25 border text-white rounded-lg font-semibold"
                  >
                    <option value="Kas">👛 Dompet Kasir (Kas Harian)</option>
                    <option value="Bank">🏦 Rekening Bank (Transfer/QRIS)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-carbon-800 text-white font-bold rounded-lg transition"
                >
                  BATAL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 cursor-pointer bg-neon-orange hover:bg-orange-500 text-white font-extrabold rounded-lg transition"
                >
                  SIMPAN RECORD KAS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/30 overflow-hidden shadow-2xl glassmorphism bg-zinc-900 border-2">
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-red-600/20 to-transparent text-white">
              <h3 className="font-display font-black text-sm tracking-wider uppercase text-red-500">KONFIRMASI HAPUS</h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs text-zinc-300">
                Apakah Anda yakin ingin menghapus log keuangan <strong>{deleteConfirmId}</strong>? Tindakan ini tidak bisa dibatalkan.
              </p>
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg uppercase tracking-widest text-xs transition cursor-pointer"
                >
                  BATAL
                </button>
                <button 
                  onClick={confirmDeleteCashflow}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg uppercase tracking-widest text-xs transition cursor-pointer"
                >
                  HAPUS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
