/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Transaksi, Servis, Sparepart, Pembelian, Keuangan } from '../types';
import { MockDatabase } from '../data/mockDatabase';
import { FileSpreadsheet, Search, Calendar, Download, Printer, TrendingUp, BarChart2, ShieldCheck } from 'lucide-react';

interface LaporanProps {
  currentUser: User;
  isDarkMode: boolean;
}

type KategoriLaporan = 'penjualan' | 'servis' | 'sparepart' | 'pembelian' | 'labarugi';

export default function LaporanComponent({ currentUser, isDarkMode }: LaporanProps) {
  const [activeReport, setActiveReport] = useState<KategoriLaporan>('penjualan');
  
  // Date states
  const [startDate, setStartDate] = useState('2026-05-01');
  const [endDate, setEndDate] = useState('2026-05-31');

  // Master Data
  const [transaksis, setTransaksis] = useState<Transaksi[]>([]);
  const [servises, setServises] = useState<Servis[]>([]);
  const [spareparts, setSpareparts] = useState<Sparepart[]>([]);
  const [pembelians, setPembelians] = useState<Pembelian[]>([]);
  const [keuangans, setKeuangans] = useState<Keuangan[]>([]);

  // Transaction Edit Form State
  const [editTrxId, setEditTrxId] = useState<string | null>(null);
  const [editTrxPelanggan, setEditTrxPelanggan] = useState('');
  const [editTrxPlat, setEditTrxPlat] = useState('');
  const [editTrxMetode, setEditTrxMetode] = useState<'Tunai' | 'Transfer QRIS' | 'Debit' | 'Kredit'>('Tunai');

  // Local alert info
  const [toast, setToast] = useState('');

  useEffect(() => {
    refreshDB();
  }, []);

  const refreshDB = () => {
    setTransaksis(MockDatabase.getTransaksi());
    setServises(MockDatabase.getServisQueues());
    setSpareparts(MockDatabase.getSpareparts());
    setPembelians(MockDatabase.getPembelianSpares());
    setKeuangans(MockDatabase.getKeuanganLogs());
  };

  const handleEditTrxClick = (item: Transaksi) => {
    setEditTrxId(item.id);
    setEditTrxPelanggan(item.namaPelanggan);
    setEditTrxPlat(item.platNomor);
    setEditTrxMetode(item.metodePembayaran);
  };

  const handleSaveEditTrx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTrxId) return;
    const updated = transaksis.map(t => {
      if (t.id === editTrxId) {
        return {
          ...t,
          namaPelanggan: editTrxPelanggan,
          platNomor: editTrxPlat,
          metodePembayaran: editTrxMetode
        };
      }
      return t;
    });
    MockDatabase.setTransaksi(updated);
    MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Edit Transaksi', `Memperbarui nota kasir: ${editTrxId}`);
    refreshDB();
    setEditTrxId(null);
    triggerToast('Invoice kasir diperbarui.');
  };

  const [deleteConfirmTrxId, setDeleteConfirmTrxId] = useState<string | null>(null);

  const handleDeleteTrx = (id: string) => {
    setDeleteConfirmTrxId(id);
  };

  const confirmDeleteTrx = () => {
    if (!deleteConfirmTrxId) return;
    const updated = transaksis.filter(t => t.id !== deleteConfirmTrxId);
    MockDatabase.setTransaksi(updated);
    MockDatabase.addLog(currentUser.id, currentUser.username, 'WARN', 'Hapus Transaksi', `Menghapus nota kasir: ${deleteConfirmTrxId}`);
    refreshDB();
    setDeleteConfirmTrxId(null);
    triggerToast('Transaksi dihapus secara permanen.');
  };

  // Edit Servis State & Handlers
  const [editServisId, setEditServisId] = useState<string | null>(null);
  const [editServisNamaPelanggan, setEditServisNamaPelanggan] = useState('');
  const [editServisPlatNomor, setEditServisPlatNomor] = useState('');
  const [editServisKeluhan, setEditServisKeluhan] = useState('');
  const [editServisStatus, setEditServisStatus] = useState<string>('Menunggu');

  const handleEditServisClick = (item: Servis) => {
    setEditServisId(item.id);
    setEditServisNamaPelanggan(item.namaPelanggan);
    setEditServisPlatNomor(item.platNomor);
    setEditServisKeluhan(item.keluhan);
    setEditServisStatus(item.status);
  };

  const handleSaveEditServis = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editServisId) return;
    const updated = servises.map(s => {
      if (s.id === editServisId) {
        return {
          ...s,
          namaPelanggan: editServisNamaPelanggan,
          platNomor: editServisPlatNomor,
          keluhan: editServisKeluhan,
          status: editServisStatus as any
        };
      }
      return s;
    });
    MockDatabase.setServisQueues(updated);
    MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Edit Servis', `Memperbarui antrian servis: ${editServisId}`);
    refreshDB();
    setEditServisId(null);
    triggerToast('Laporan servis diperbarui.');
  };

  const [deleteConfirmServisId, setDeleteConfirmServisId] = useState<string | null>(null);

  const confirmDeleteServis = () => {
    if (!deleteConfirmServisId) return;
    const updated = servises.filter(s => s.id !== deleteConfirmServisId);
    MockDatabase.setServisQueues(updated);
    MockDatabase.addLog(currentUser.id, currentUser.username, 'WARN', 'Hapus Servis', `Menghapus antrian servis: ${deleteConfirmServisId}`);
    refreshDB();
    setDeleteConfirmServisId(null);
    triggerToast('Antrian servis dihapus permanen.');
  };

  // Edit Pembelian State & Handlers
  const [editPembelianId, setEditPembelianId] = useState<string | null>(null);
  const [editPembelianInvoice, setEditPembelianInvoice] = useState('');
  const [editPembelianSupplier, setEditPembelianSupplier] = useState('');
  const [editPembelianStatus, setEditPembelianStatus] = useState<string>('Lunas');

  const handleEditPembelianClick = (item: Pembelian) => {
    setEditPembelianId(item.id);
    setEditPembelianInvoice(item.invoiceNo || '');
    setEditPembelianSupplier(item.namaSupplier);
    setEditPembelianStatus(item.statusPembayaran);
  };

  const handleSaveEditPembelian = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPembelianId) return;
    const updated = pembelians.map(p => {
      if (p.id === editPembelianId) {
        return {
          ...p,
          invoiceNo: editPembelianInvoice,
          namaSupplier: editPembelianSupplier,
          statusPembayaran: editPembelianStatus as any
        };
      }
      return p;
    });
    MockDatabase.setPembelianSpares(updated);
    MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Edit Pembelian', `Memperbarui nota pembelian: ${editPembelianId}`);
    refreshDB();
    setEditPembelianId(null);
    triggerToast('Laporan pembelian diperbarui.');
  };

  const [deleteConfirmPembelianId, setDeleteConfirmPembelianId] = useState<string | null>(null);

  const confirmDeletePembelian = () => {
    if (!deleteConfirmPembelianId) return;
    const updated = pembelians.filter(p => p.id !== deleteConfirmPembelianId);
    MockDatabase.setPembelianSpares(updated);
    MockDatabase.addLog(currentUser.id, currentUser.username, 'WARN', 'Hapus Pembelian', `Menghapus nota pembelian: ${deleteConfirmPembelianId}`);
    refreshDB();
    setDeleteConfirmPembelianId(null);
    triggerToast('Nota pembelian dihapus permanen.');
  };

  // Date Filtering Logic
  const filterDate = (isoString: string) => {
    const d = isoString.split('T')[0];
    return d >= startDate && d <= endDate;
  };

  const filteredTransaksis = transaksis.filter(t => filterDate(t.tanggal));
  const filteredServises = servises.filter(s => filterDate(s.tanggal));
  const filteredPembelians = pembelians.filter(p => filterDate(p.tanggal));
  const filteredKeuangans = keuangans.filter(k => filterDate(k.tanggal));

  // Compute Laba Rugi components inside filtered dates
  const revenueSparepart = filteredTransaksis.reduce((sum, t) => {
    return sum + t.spareparts.reduce((sub, p) => sub + p.subtotal, 0);
  }, 0);

  const revenueJasaServis = filteredTransaksis.reduce((sum, t) => {
    return sum + t.jasas.reduce((sub, j) => sub + j.subtotal, 0);
  }, 0);

  // COGS logic
  const cogsSpareparts = filteredTransaksis.reduce((sum, t) => {
    return sum + t.spareparts.reduce((sub, p) => {
      // Find matching item to grab purchase cost
      const matchDb = spareparts.find(db => db.id === p.id);
      const buyPrice = matchDb ? matchDb.hargaBeli : p.hargaJual * 0.7; // default average 30% markup if missing
      return sub + (buyPrice * p.qty);
    }, 0);
  }, 0);

  const revenueLainnya = filteredKeuangans
    .filter(k => k.tipe === 'Masuk' && k.kategori === 'Lain-lain')
    .reduce((sum, k) => sum + k.jumlah, 0);

  const totalInflowRevenue = revenueSparepart + revenueJasaServis + revenueLainnya;
  const grossProfitSpareparts = revenueSparepart - cogsSpareparts;
  const totalGrossProfit = grossProfitSpareparts + revenueJasaServis + revenueLainnya;

  // Operating Costs (mutations of Keluar from finance book)
  const operasionalExpenses = filteredKeuangans
    .filter(k => k.tipe === 'Keluar' && k.kategori === 'Operasional')
    .reduce((sum, k) => sum + k.jumlah, 0);

  const laborExpenses = filteredKeuangans
    .filter(k => k.tipe === 'Keluar' && k.kategori === 'Gaji Mekanik')
    .reduce((sum, k) => sum + k.jumlah, 0);

  const lainLainExpenses = filteredKeuangans
    .filter(k => k.tipe === 'Keluar' && k.kategori === 'Lain-lain')
    .reduce((sum, k) => sum + k.jumlah, 0);

  const totalExpenses = operasionalExpenses + laborExpenses + lainLainExpenses;
  const netEarningsProfit = totalGrossProfit - totalExpenses;

  const triggerToast = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(''), 3000);
  };

  const handlePrint = () => {
    window.print();
    MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Cetak Laporan', `Mencetak dokumen laporan ${activeReport}`);
  };

  const formatRupiah = (number: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
  };

  return (
    <div className="space-y-6">
      {/* Toast alert */}
      {toast && (
        <div className="fixed bottom-6 right-6 p-4 rounded-xl shadow-lg z-50 text-xs font-bold leading-none bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
          {toast}
        </div>
      )}

      {/* FILTER DATE CONTROLLERS BAR */}
      <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
        isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200 shadow-sm'
      }`}>
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center text-xs">
          <div>
            <label className="block text-[9px] uppercase font-bold text-carbon-450 mb-1">Mulai Tanggal</label>
            <div className="relative">
              <Calendar size={13} className="absolute left-2.5 top-2.5 text-carbon-450" />
              <input 
                type="date" 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)}
                className="pl-8 pr-3 py-1.5 p-2 bg-black/25 text-white rounded border border-white/5 outline-none font-semibold font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[9px] uppercase font-bold text-carbon-450 mb-1">Sampai Tanggal</label>
            <div className="relative">
              <Calendar size={13} className="absolute left-2.5 top-2.5 text-carbon-450" />
              <input 
                type="date" 
                value={endDate} 
                onChange={(e) => setEndDate(e.target.value)}
                className="pl-8 pr-3 py-1.5 p-2 bg-black/25 text-white rounded border border-white/5 outline-none font-semibold font-mono"
              />
            </div>
          </div>
        </div>

        {/* Action Triggers */}
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2 cursor-pointer bg-carbon-800 hover:bg-carbon-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
          >
            <Printer size={13} />
            <span>CETAK DOKUMEN</span>
          </button>
        </div>
      </div>

      {/* SEGMENTATION TAB SELECTOR BUTTONS */}
      <div className="flex flex-wrap gap-2">
        {(['penjualan', 'servis', 'pembelian', 'labarugi'] as const).map((rep) => (
          <button
            key={rep}
            onClick={() => { setActiveReport(rep); refreshDB(); }}
            className={`py-2 px-4 text-xs font-bold rounded-lg uppercase tracking-wider transition ${
              activeReport === rep ? 'bg-neon-orange text-white' : 'bg-carbon-900 text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            {rep === 'labarugi' ? '📈 Laba Rugi Bisnis' : `📋 Laporan ${rep}`}
          </button>
        ))}
      </div>

      {/* FILTERED REPORT VIEW DISPLAY AREA */}
      <div className={`p-6 rounded-2xl border ${
        isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200 shadow-sm'
      }`}>
        
        {activeReport === 'penjualan' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h4 className="font-display font-black text-sm text-white uppercase">REKAP TRANSAKSI KASIR PENJUALAN MINGGUAN/BULANAN</h4>
              <span className="text-[10px] bg-neon-orange/20 text-neon-orange px-2 py-0.5 rounded font-mono font-bold">{filteredTransaksis.length} Nota</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] font-extrabold uppercase tracking-widest text-carbon-450 pb-2">
                    <th className="pb-3 pl-2">Nomor TRX</th>
                    <th className="pb-3">Tanggal Nota</th>
                    <th className="pb-3">Pelanggan Plat (Tipe)</th>
                    <th className="pb-3 text-center">Bahan Suku Cadang</th>
                    <th className="pb-3 text-right">Total Penerimaan</th>
                    <th className="pb-3 text-center pr-2">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/2">
                  {filteredTransaksis.map((item, idx) => (
                    <tr key={idx} className="hover:bg-white/2 group">
                      <td className="py-3 pl-2 font-mono text-[11px] font-bold text-neon-orange">{item.id}</td>
                      <td className="py-3 font-mono text-xs">{new Date(item.tanggal).toLocaleDateString('id-ID')}</td>
                      <td className="py-3">
                        <p className="font-bold text-white text-xs">{item.namaPelanggan}</p>
                        <p className="text-[10px] text-carbon-450 font-semibold">{item.platNomor} • {item.tipeKendaraan}</p>
                      </td>
                      <td className="py-3 text-xs italic text-center text-carbon-350 font-semibold">
                        {item.spareparts.length} Sparepart • {item.jasas.length} Jasa
                      </td>
                      <td className="py-3 text-right font-mono font-bold text-white text-xs">{formatRupiah(item.totalBayar)}</td>
                      <td className="py-3 text-center pr-2">
                         <div className="flex items-center justify-center gap-3">
                            <button onClick={() => handleEditTrxClick(item)} className="text-zinc-500 hover:text-neon-orange cursor-pointer transition-colors" title="Edit Transaksi">
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                            </button>
                            <button onClick={() => handleDeleteTrx(item.id)} className="text-zinc-500 hover:text-red-500 cursor-pointer transition-colors" title="Hapus Transaksi">
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                            </button>
                         </div>
                      </td>
                    </tr>
                  ))}
                  {filteredTransaksis.length === 0 && (
                    <tr><td colSpan={6} className="py-10 text-center italic text-carbon-500 text-xs">Nir-Transaksi terekam dalam rentang tanggal tersebut.</td></tr>
                  )}
                  {filteredTransaksis.length > 0 && (
                    <tr className="bg-black/30 font-bold border-t border-dashed border-white/10">
                      <td colSpan={4} className="py-3 pl-2 text-xs font-black uppercase text-carbon-400">GRAND TOTAL PENERIMAAN KASIR:</td>
                      <td className="py-3 text-right font-mono text-neon-orange font-black text-sm">{formatRupiah(filteredTransaksis.reduce((a,c)=>a+c.totalBayar,0))}</td>
                      <td></td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeReport === 'servis' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h4 className="font-display font-black text-sm text-white uppercase">REKAP ANTREAN & PENILAIAN JASA SERVIS MEKANIK</h4>
              <span className="text-[10px] bg-neon-orange/20 text-neon-orange px-2.5 py-1 rounded font-mono font-bold">{filteredServises.length} Motor</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] font-extrabold uppercase tracking-widest text-carbon-450 pb-2">
                    <th className="pb-3">No. Antre</th>
                    <th className="pb-3">Kendaraan / Plat</th>
                    <th className="pb-3">Mekanik Handal</th>
                    <th className="pb-3">Diagnosa Penyakit</th>
                    <th className="pb-3 text-center">Status Pengerjaan</th>
                    <th className="pb-3 text-right">Tarif Jasa Servis</th>
                    <th className="pb-3 text-center pr-2">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/2">
                  {filteredServises.map((item, idx) => (
                    <tr key={idx} className="hover:bg-white/2 group">
                      <td className="py-3 font-display font-bold text-neon-orange text-center w-12">#{item.noAntrian}</td>
                      <td className="py-3">
                        <p className="font-black text-white text-xs">{item.platNomor}</p>
                        <p className="text-[10px] text-carbon-450">Pelanggan: {item.namaPelanggan}</p>
                      </td>
                      <td className="py-3 text-xs font-semibold">👨‍🔧 {item.namaMekanik}</td>
                      <td className="py-3 text-xs italic text-carbon-350">"{item.keluhan}"</td>
                      <td className="py-3 text-center text-xs">
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-carbon-800 text-carbon-300 uppercase">{item.status}</span>
                      </td>
                      <td className="py-3 text-right font-mono font-bold text-white text-xs">{formatRupiah(item.totalEstimasi)}</td>
                      <td className="py-3 text-center pr-2">
                         <div className="flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleEditServisClick(item)} className="text-zinc-500 hover:text-neon-orange cursor-pointer transition-colors" title="Edit Servis">
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                            </button>
                            <button onClick={() => setDeleteConfirmServisId(item.id)} className="text-zinc-500 hover:text-red-500 cursor-pointer transition-colors" title="Hapus Servis">
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                            </button>
                         </div>
                      </td>
                    </tr>
                  ))}
                  {filteredServises.length === 0 && (
                    <tr><td colSpan={7} className="py-10 text-center italic text-carbon-500 text-xs">Nir-Laporan pengerjaan bengkel dalam rentang ini.</td></tr>
                  )}
                  {filteredServises.length > 0 && (
                    <tr className="bg-black/30 font-bold border-t border-dashed border-white/10">
                      <td colSpan={5} className="py-3 pl-2 text-xs font-black uppercase text-carbon-400">TOTAL BIAYA SERVIS PENILAIAN:</td>
                      <td className="py-3 text-right font-mono text-neon-yellow font-black text-sm">{formatRupiah(filteredServises.reduce((a,c)=>a+c.totalEstimasi,0))}</td>
                      <td></td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeReport === 'pembelian' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h4 className="font-display font-black text-sm text-white uppercase">REKAP NOTA BELI BELANJA SUPPLIER SPAREPART</h4>
              <span className="text-[10px] bg-neon-orange/20 text-neon-orange px-2 py-0.5 rounded font-mono font-bold">{filteredPembelians.length} Nota</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] font-extrabold uppercase tracking-widest text-carbon-450 pb-2">
                    <th className="pb-3 pl-2">Nota ID</th>
                    <th className="pb-3">Tanggal Surat</th>
                    <th className="pb-3">Syarikat Supplier</th>
                    <th className="pb-3">No. Invoice Gudang</th>
                    <th className="pb-3 text-center">Status</th>
                    <th className="pb-3 text-right">Total Keluar</th>
                    <th className="pb-3 text-center pr-2">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/2 text-wrap">
                  {filteredPembelians.map((item, idx) => (
                    <tr key={idx} className="hover:bg-white/2 group">
                      <td className="py-3 pl-2 font-mono text-xs">{item.id}</td>
                      <td className="py-3 font-mono text-xs">{new Date(item.tanggal).toLocaleDateString('id-ID')}</td>
                      <td className="py-3 font-bold text-white text-xs">{item.namaSupplier}</td>
                      <td className="py-3 font-mono text-xs text-carbon-400">{item.invoiceNo}</td>
                      <td className="py-3 text-center text-xs">
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-carbon-800 text-carbon-350">{item.statusPembayaran}</span>
                      </td>
                      <td className="py-3 text-right font-mono font-bold text-white text-xs">{formatRupiah(item.total)}</td>
                      <td className="py-3 text-center pr-2">
                         <div className="flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleEditPembelianClick(item)} className="text-zinc-500 hover:text-neon-orange cursor-pointer transition-colors" title="Edit Pembelian">
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                            </button>
                            <button onClick={() => setDeleteConfirmPembelianId(item.id)} className="text-zinc-500 hover:text-red-500 cursor-pointer transition-colors" title="Hapus Pembelian">
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                            </button>
                         </div>
                      </td>
                    </tr>
                  ))}
                  {filteredPembelians.length === 0 && (
                    <tr><td colSpan={7} className="py-10 text-center italic text-carbon-500">Nir-Laporan belanja unit sparepart terekam.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeReport === 'labarugi' && (
          <div className="space-y-6">
            <div className="border-b border-white/5 pb-3">
              <h4 className="font-display font-black text-sm text-white uppercase tracking-wider flex items-center gap-2">
                <span>📈 LAPORAN NERACA LABA RUGI KOMPREHENSIF BENGKEL</span>
              </h4>
              <p className="text-[10px] text-carbon-400 mt-1 uppercase">Rentang Laporan Audit: {startDate} s/d {endDate}</p>
            </div>

            {/* Calculations layout (Standard P&L layout) */}
            <div className="space-y-4 max-w-xl mx-auto border border-white/5 rounded-2xl p-6 bg-black/20 text-xs sm:text-sm">
              
              {/* SECTION 1: REVENUE (PENDAPATAN) */}
              <div className="space-y-1.5">
                <p className="font-display font-black text-xs text-neon-orange uppercase tracking-wider">I. PENDAPATAN OPERASIONAL BENGKEL</p>
                <div className="flex justify-between pl-4 text-carbon-300">
                  <span>Pendapatan Kotor Penjualan Spareparts:</span>
                  <span className="font-mono text-white font-bold">{formatRupiah(revenueSparepart)}</span>
                </div>
                <div className="flex justify-between pl-4 text-carbon-300">
                  <span>Pendapatan Kotor Jasa Servis Motor:</span>
                  <span className="font-mono text-white font-bold">{formatRupiah(revenueJasaServis)}</span>
                </div>
                <div className="flex justify-between pl-4 text-carbon-300">
                  <span>Pendapatan Pemasukan Lainnya:</span>
                  <span className="font-mono text-white font-bold">{formatRupiah(revenueLainnya)}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2 font-extrabold text-white">
                  <span>TOTAL PENDAPATAN KOTOR (REVENUE):</span>
                  <span className="font-mono text-neon-yellow">{formatRupiah(totalInflowRevenue)}</span>
                </div>
              </div>

              {/* SECTION 2: COGS (HARGA POKOK PENJUALAN) */}
              <div className="space-y-1.5 pt-4">
                <p className="font-display font-black text-xs text-neon-orange uppercase tracking-wider">II. HARGA POKOK PENJUALAN (COGS)</p>
                <div className="flex justify-between pl-4 text-carbon-300">
                  <span>Biaya HPP (Harga Pokok Beli) Suku Cadang Terjual:</span>
                  <span className="font-mono text-white font-bold">({formatRupiah(cogsSpareparts)})</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2 font-extrabold text-white">
                  <span>TOTAL MARGIN KOTOR (GROSS PROFIT):</span>
                  <span className="font-mono text-emerald-400">{formatRupiah(totalGrossProfit)}</span>
                </div>
              </div>

              {/* SECTION 3: OPERATING EXPENSES (BEBAN OPERASIONAL) */}
              <div className="space-y-1.5 pt-4">
                <p className="font-display font-black text-xs text-neon-orange uppercase tracking-wider">III. PENGELUARAN & BEBAN USAHA (OPERATING EXPENSES)</p>
                <div className="flex justify-between pl-4 text-carbon-300">
                  <span>Beban Operasional (Listrik, Ruko, ATK, dll):</span>
                  <span className="font-mono text-white font-bold">({formatRupiah(operasionalExpenses)})</span>
                </div>
                <div className="flex justify-between pl-4 text-carbon-300">
                  <span>Beban Upah Gaji / Komisi Bagi Hasil Mekanik:</span>
                  <span className="font-mono text-white font-bold">({formatRupiah(laborExpenses)})</span>
                </div>
                <div className="flex justify-between pl-4 text-carbon-300">
                  <span>Beban Pengeluaran Lainnya:</span>
                  <span className="font-mono text-white font-bold">({formatRupiah(lainLainExpenses)})</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2 font-extrabold text-white">
                  <span>TOTAL BEBAN KELUAR OPERASIONAL:</span>
                  <span className="font-mono text-red-400">({formatRupiah(totalExpenses)})</span>
                </div>
              </div>

              {/* SECTION 4: NET PROFIT (LABA BERSIH) */}
              <div className="border-t-2 border-dashed border-white/20 pt-4 mt-6">
                <div className="flex justify-between text-sm sm:text-base font-black px-3.5 py-4.5 rounded-xl bg-neon-orange/15 text-neon-orange neon-border">
                  <span className="font-display tracking-wider uppercase leading-none">IV. ESTIMASI LABA BERSIH (NET EARNINGS):</span>
                  <span className="font-mono leading-none tracking-tight">
                    {netEarningsProfit >= 0 ? '+' : ''}{formatRupiah(netEarningsProfit)}
                  </span>
                </div>
              </div>

              <div className="text-[10px] text-center text-carbon-500 italic pt-4 leading-normal font-medium">
                * Neraca dihitung periodik di dalam server memori web. 
                Gunakan backup berkala untuk mengunci database di Google Drive Anda.
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* EDIT TRANSAKSI MODAL */}
      {editTrxId && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 overflow-hidden shadow-2xl glassmorphism">
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-neon-orange/20 to-transparent flex justify-between items-center text-white">
              <h3 className="font-display font-black text-sm tracking-wider uppercase">MODIFKASI NOTA {editTrxId}</h3>
              <button onClick={() => setEditTrxId(null)} className="text-zinc-400 hover:text-white cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSaveEditTrx} className="p-6 space-y-4 text-xs">
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Nama Pelanggan</label>
                <input
                  type="text"
                  value={editTrxPelanggan}
                  onChange={(e) => setEditTrxPelanggan(e.target.value)}
                  className="w-full p-2 bg-black/25 border border-white/10 text-white rounded-lg focus:border-neon-orange outline-none"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Plat Nomor</label>
                <input
                  type="text"
                  value={editTrxPlat}
                  onChange={(e) => setEditTrxPlat(e.target.value)}
                  className="w-full p-2 bg-black/25 border border-white/10 text-white rounded-lg focus:border-neon-orange outline-none uppercase"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Metode Bayar (Kasir)</label>
                <select
                  value={editTrxMetode}
                  onChange={(e) => setEditTrxMetode(e.target.value as any)}
                  className="w-full p-2 bg-black/25 border border-white/10 text-white rounded-lg focus:border-neon-orange"
                >
                  <option value="Tunai">Tunai / Cash</option>
                  <option value="Transfer QRIS">Transfer QRIS</option>
                  <option value="Debit">Kartu Debit</option>
                  <option value="Kredit">Kartu Kredit</option>
                </select>
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full py-2.5 bg-neon-orange hover:bg-orange-600 text-white font-bold rounded-lg uppercase tracking-widest text-xs transition relative overflow-hidden cursor-pointer">
                  SIMPAN PERUBAHAN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmTrxId && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/30 overflow-hidden shadow-2xl glassmorphism bg-zinc-900 border-2">
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-red-600/20 to-transparent text-white">
              <h3 className="font-display font-black text-sm tracking-wider uppercase text-red-500">KONFIRMASI HAPUS</h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs text-zinc-300">
                Apakah Anda yakin ingin menghapus transaksi <strong>{deleteConfirmTrxId}</strong>? 
                Stok sparepart <strong>TIDAK</strong> akan dikembalikan otomatis. Tindakan ini tidak bisa dibatalkan.
              </p>
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setDeleteConfirmTrxId(null)}
                  className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg uppercase tracking-widest text-xs transition cursor-pointer"
                >
                  BATAL
                </button>
                <button 
                  onClick={confirmDeleteTrx}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg uppercase tracking-widest text-xs transition cursor-pointer"
                >
                  HAPUS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT SERVIS MODAL */}
      {editServisId && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 overflow-hidden shadow-2xl glassmorphism">
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-neon-orange/20 to-transparent flex justify-between items-center text-white">
              <h3 className="font-display font-black text-sm tracking-wider uppercase">MODIFIKASI SERVIS</h3>
              <button onClick={() => setEditServisId(null)} className="text-zinc-400 hover:text-white cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSaveEditServis} className="p-6 space-y-4 text-xs">
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Nama Pelanggan</label>
                <input
                  type="text"
                  value={editServisNamaPelanggan}
                  onChange={(e) => setEditServisNamaPelanggan(e.target.value)}
                  className="w-full p-2 bg-black/25 border border-white/10 text-white rounded-lg focus:border-neon-orange outline-none"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Plat Nomor</label>
                <input
                  type="text"
                  value={editServisPlatNomor}
                  onChange={(e) => setEditServisPlatNomor(e.target.value)}
                  className="w-full p-2 bg-black/25 border border-white/10 text-white rounded-lg focus:border-neon-orange outline-none uppercase"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Keluhan</label>
                <textarea
                  value={editServisKeluhan}
                  onChange={(e) => setEditServisKeluhan(e.target.value)}
                  className="w-full p-2 bg-black/25 border border-white/10 text-white rounded-lg focus:border-neon-orange outline-none"
                  rows={3}
                  required
                ></textarea>
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Status Pengerjaan</label>
                <select
                  value={editServisStatus}
                  onChange={(e) => setEditServisStatus(e.target.value)}
                  className="w-full p-2 bg-black/25 border border-white/10 text-white rounded-lg focus:border-neon-orange"
                >
                  <option value="Menunggu">Menunggu</option>
                  <option value="Dikerjakan">Dikerjakan</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Batal">Batal</option>
                </select>
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full py-2.5 bg-neon-orange hover:bg-orange-600 text-white font-bold rounded-lg uppercase tracking-widest text-xs transition relative overflow-hidden cursor-pointer">
                  SIMPAN PERUBAHAN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION SERVIS MODAL */}
      {deleteConfirmServisId && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/30 overflow-hidden shadow-2xl glassmorphism bg-zinc-900 border-2">
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-red-600/20 to-transparent text-white">
              <h3 className="font-display font-black text-sm tracking-wider uppercase text-red-500">KONFIRMASI HAPUS SERVIS</h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs text-zinc-300">
                Apakah Anda yakin ingin menghapus antrian servis ini? Tindakan ini tidak bisa dibatalkan.
              </p>
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setDeleteConfirmServisId(null)}
                  className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg uppercase tracking-widest text-xs transition cursor-pointer"
                >
                  BATAL
                </button>
                <button 
                  onClick={confirmDeleteServis}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg uppercase tracking-widest text-xs transition cursor-pointer"
                >
                  HAPUS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PEMBELIAN MODAL */}
      {editPembelianId && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 overflow-hidden shadow-2xl glassmorphism">
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-neon-orange/20 to-transparent flex justify-between items-center text-white">
              <h3 className="font-display font-black text-sm tracking-wider uppercase">MODIFKASI PEMBELIAN {editPembelianId}</h3>
              <button onClick={() => setEditPembelianId(null)} className="text-zinc-400 hover:text-white cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSaveEditPembelian} className="p-6 space-y-4 text-xs">
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Nomor Invoice Gudang</label>
                <input
                  type="text"
                  value={editPembelianInvoice}
                  onChange={(e) => setEditPembelianInvoice(e.target.value)}
                  className="w-full p-2 bg-black/25 border border-white/10 text-white rounded-lg focus:border-neon-orange outline-none"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Syarikat Supplier</label>
                <input
                  type="text"
                  value={editPembelianSupplier}
                  onChange={(e) => setEditPembelianSupplier(e.target.value)}
                  className="w-full p-2 bg-black/25 border border-white/10 text-white rounded-lg focus:border-neon-orange outline-none"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block text-carbon-450">Status Pembayaran</label>
                <select
                  value={editPembelianStatus}
                  onChange={(e) => setEditPembelianStatus(e.target.value)}
                  className="w-full p-2 bg-black/25 border border-white/10 text-white rounded-lg focus:border-neon-orange"
                >
                  <option value="Lunas">Lunas</option>
                  <option value="Hutang">Hutang</option>
                </select>
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full py-2.5 bg-neon-orange hover:bg-orange-600 text-white font-bold rounded-lg uppercase tracking-widest text-xs transition relative overflow-hidden cursor-pointer">
                  SIMPAN PERUBAHAN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION PEMBELIAN MODAL */}
      {deleteConfirmPembelianId && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/30 overflow-hidden shadow-2xl glassmorphism bg-zinc-900 border-2">
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-red-600/20 to-transparent text-white">
              <h3 className="font-display font-black text-sm tracking-wider uppercase text-red-500">KONFIRMASI HAPUS PEMBELIAN</h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs text-zinc-300">
                Apakah Anda yakin ingin menghapus nota pembelian <strong>{deleteConfirmPembelianId}</strong>? 
                Stok sparepart <strong>TIDAK</strong> akan dikurangi secara otomatis. Tindakan ini tidak bisa dibatalkan.
              </p>
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setDeleteConfirmPembelianId(null)}
                  className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg uppercase tracking-widest text-xs transition cursor-pointer"
                >
                  BATAL
                </button>
                <button 
                  onClick={confirmDeletePembelian}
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
