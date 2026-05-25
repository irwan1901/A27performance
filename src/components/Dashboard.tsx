/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Transaksi, Servis, Sparepart, LogAktivitas } from '../types';
import { MockDatabase } from '../data/mockDatabase';
import { 
  TrendingUp, 
  ShoppingBag, 
  Wrench, 
  Users, 
  AlertTriangle, 
  Layers, 
  DollarSign, 
  Activity,
  Clock,
  ArrowRight,
  ShieldCheck,
  Award
} from 'lucide-react';

interface DashboardProps {
  currentUser: User;
  onNavigate: (tab: string) => void;
  isDarkMode: boolean;
}

export default function Dashboard({ currentUser, onNavigate, isDarkMode }: DashboardProps) {
  const [transaksiList, setTransaksiList] = useState<Transaksi[]>([]);
  const [servisList, setServisList] = useState<Servis[]>([]);
  const [sparepartList, setSparepartList] = useState<Sparepart[]>([]);
  const [pelangganCount, setPelangganCount] = useState(0);
  const [logsList, setLogsList] = useState<LogAktivitas[]>([]);
  const [bengkelName, setBengkelName] = useState('A27 PERFORMANCE');

  // Load data
  useEffect(() => {
    setTransaksiList(MockDatabase.getTransaksi());
    setServisList(MockDatabase.getServisQueues());
    setSparepartList(MockDatabase.getSpareparts());
    setPelangganCount(MockDatabase.getPelanggan().length);
    setLogsList(MockDatabase.getLogs().slice(0, 5));
    setBengkelName(MockDatabase.getPengaturan().bengkelNama);
  }, []);

  // Filter Today (Using local timestamp 2026-05-22 as "today" for simulation logic)
  const simulatedToday = '2026-05-22';
  
  const todayTransaksi = transaksiList.filter(t => t.tanggal.startsWith(simulatedToday));
  const todayServis = servisList.filter(s => s.tanggal.startsWith(simulatedToday));

  const totalPenjualanHariIni = todayTransaksi.reduce((acc, t) => acc + t.totalBayar, 0);
  const totalTransaksiHariIni = todayTransaksi.length;
  const totalServisHariIni = todayServis.length;
  
  const totalSparepartPcs = sparepartList.reduce((acc, item) => acc + item.stok, 0);
  const stokMenipisList = sparepartList.filter(item => item.stok <= item.minimalStok);

  // Profit calculations for Owner/Admin
  const allTransaksi = transaksiList;
  const montlySalesRevenue = allTransaksi.reduce((acc, t) => acc + t.totalBayar, 0);
  
  // Custom SVG Chart calculations
  const chartDays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  
  // Hardcoded simulated values based on realistic workshop performance logs
  const salesHistoryValues = [450000, 320000, 780000, 420000, 890000, 1150000, totalPenjualanHariIni];
  const serviceHistoryCount = [3, 2, 5, 4, 6, 8, totalServisHariIni];
  
  const maxSalesVal = Math.max(...salesHistoryValues, 100000);
  const maxServiceVal = Math.max(...serviceHistoryCount, 5);

  const formatRupiah = (number: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Menunggu': return 'bg-amber-500/10 text-amber-400 border border-amber-500/35';
      case 'Dikerjakan': return 'bg-blue-500/10 text-blue-400 border border-blue-500/35';
      case 'Pending': return 'bg-red-500/10 text-red-400 border border-red-500/35';
      case 'Selesai': return 'bg-teal-500/10 text-teal-400 border border-teal-500/35';
      case 'Sudah Diambil': return 'bg-purple-500/10 text-purple-400 border border-purple-500/35';
      default: return 'bg-zinc-500/10 text-zinc-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className={`relative p-6 sm:p-8 rounded-2xl overflow-hidden border ${
        isDarkMode ? 'glassmorphism border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
      }`}>
        <div className="absolute top-0 right-0 h-full w-1/3 bg-gradient-to-l from-neon-orange/10 to-transparent pointer-events-none" />
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-extrabold tracking-widest bg-neon-orange/20 text-neon-orange px-2.5 py-1 rounded">
                Status Sistem: Online
              </span>
              <span className="text-xs font-mono text-carbon-400">📅 22 Mei 2026, 06:28 UTC</span>
            </div>
            <h1 className="font-display font-black text-2xl sm:text-3xl tracking-tight mt-3">
              Selamat Datang kembali, <span className="text-neon-orange">{currentUser.nama}</span>!
            </h1>
            <p className="text-sm text-carbon-400 mt-1">
              Bengkel <b>{bengkelName}</b> siap berakselerasi. Kelola pembayaran kasir, antrean servis, dan pantau keuangan dalam satu layar.
            </p>
          </div>
          
          <button
            onClick={() => onNavigate('kasir')}
            className="px-5 py-3 cursor-pointer bg-gradient-to-r from-neon-orange to-amber-600 hover:from-neon-orange hover:to-orange-500 text-white font-semibold text-xs rounded-lg shadow-md flex items-center gap-2 transition"
          >
            <span>BUKA KASIR SEKARANG</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Modern Dashboard KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Penjualan Hari Ini */}
        <div className={`p-5 rounded-2xl border flex items-center justify-between ${
          isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
        }`}>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-carbon-400">Penjualan Hari Ini</p>
            <h3 className="text-base sm:text-lg font-black tracking-tight mt-1 text-neon-orange">
              {formatRupiah(totalPenjualanHariIni)}
            </h3>
            <p className="text-[10px] font-mono text-carbon-500 mt-0.5">{totalTransaksiHariIni} transaksi sukses</p>
          </div>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-neon-orange/15 text-neon-orange">
            <TrendingUp size={20} />
          </div>
        </div>

        {/* Card 2: Antrean Hari Ini */}
        <div className={`p-5 rounded-2xl border flex items-center justify-between ${
          isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
        }`}>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-carbon-400">Total Servis Hari Ini</p>
            <h3 className="text-base sm:text-lg font-black tracking-tight mt-1 text-neon-yellow">
              {totalServisHariIni} Motor
            </h3>
            <p className="text-[10px] font-mono text-carbon-500 mt-0.5">
              {servisList.filter(s => s.status === 'Menunggu' && s.tanggal.startsWith(simulatedToday)).length} antrean pending
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-neon-yellow/15 text-neon-yellow">
            <Wrench size={20} />
          </div>
        </div>

        {/* Card 3: Database Pelanggan */}
        <div className={`p-5 rounded-2xl border flex items-center justify-between ${
          isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
        }`}>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-carbon-400">Total Pelanggan</p>
            <h3 className="text-base sm:text-lg font-black tracking-tight mt-1">
              {pelangganCount} Register
            </h3>
            <p className="text-[10px] font-mono text-carbon-500 mt-0.5">Motoris beraliansi tetap</p>
          </div>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-teal-500/10 text-teal-400">
            <Users size={20} />
          </div>
        </div>

        {/* Card 4: Sparepart Stock */}
        <div className={`p-5 rounded-2xl border flex items-center justify-between ${
          isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
        }`}>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-carbon-400">Inventori Sparepart</p>
            <h3 className="text-base sm:text-lg font-black tracking-tight mt-1">
              {sparepartList.length} SKU
            </h3>
            <p className="text-[10px] font-mono text-carbon-500 mt-0.5">{totalSparepartPcs} pcs unit terhitung</p>
          </div>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-purple-500/10 text-purple-400">
            <Layers size={20} />
          </div>
        </div>

        {/* Card 5: Stok Menipis */}
        <div className={`p-5 rounded-2xl border flex items-center justify-between transition ${
          stokMenipisList.length > 0 
            ? 'neon-border bg-red-500/5' 
            : isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
        }`}>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-carbon-400">Stok Menipis / Habis</p>
            <h3 className={`text-base sm:text-lg font-black tracking-tight mt-1 ${stokMenipisList.length > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
              {stokMenipisList.length} Barang
            </h3>
            <p className="text-[10px] font-mono text-carbon-500 mt-0.5">Butuh pengadaan suplai</p>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            stokMenipisList.length > 0 
              ? 'bg-red-500/25 text-red-400 pulse-slow' 
              : 'bg-emerald-500/10 text-emerald-400'
          }`}>
            <AlertTriangle size={20} />
          </div>
        </div>
      </div>

      {/* Main Charts & Notifications Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Custom Interactive Sales and Services Charts (2 Columns Width) */}
        <div className="lg:col-span-2 space-y-6">
          <div className={`p-6 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
          }`}>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-display font-extrabold text-lg">PROYEKSI GRAFIK PENJUALAN MINGGUAN</h3>
                <p className="text-xs text-carbon-400">Total pendapatan & volume servis bengkel (Simulasi 7 Hari Terakhir)</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-1 uppercase rounded-full bg-neon-orange/20 text-neon-orange">
                REVENUE REALTIME
              </span>
            </div>

            {/* Custom SVG Line Chart */}
            <div className="h-48 w-full mt-4 flex flex-col justify-between">
              <div className="flex-1 w-full flex items-end justify-between relative h-36 border-b border-carbon-700/50 pb-2">
                {/* SVG Path drawing */}
                <svg className="absolute inset-x-0 bottom-2 w-full h-24 overflow-visible pointer-events-none">
                  <path
                    d={`M ${salesHistoryValues.map((v, idx) => `${idx * (100 / 6)}%,${100 - (v / maxSalesVal) * 100}`).join(' L ')}`}
                    fill="none"
                    stroke="#ff5e00"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="w-full h-full"
                    style={{ transform: 'scale(1)', transformOrigin: 'bottom' }}
                  />
                  {/* Fill Area */}
                  <path
                    d={`M 0,100 L ${salesHistoryValues.map((v, idx) => `${idx * (100 / 6)}%,${100 - (v / maxSalesVal) * 100}`).join(' L ')} L 100%,100 Z`}
                    fill="url(#salesGrad)"
                    className="opacity-15"
                  />
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ff5e00" />
                      <stop offset="100%" stopColor="#ff5e00" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>

                {salesHistoryValues.map((v, idx) => {
                  const pct = (v / maxSalesVal) * 100;
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center group relative z-10">
                      <div 
                        className="w-3.5 h-3.5 rounded-full bg-carbon-900 border-2 border-neon-orange flex items-center justify-center transition hover:scale-125 cursor-pointer"
                        style={{ marginBottom: `${pct * 0.7}px` }}
                      >
                        <div className="hidden group-hover:block absolute bottom-full mb-2 bg-black text-white text-[10px] py-1 px-2 rounded tracking-wide shadow-lg whitespace-nowrap">
                          {formatRupiah(v)} ({serviceHistoryCount[idx]} Motor)
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Labels */}
              <div className="flex justify-between text-[10px] font-mono text-carbon-400 mt-2">
                {chartDays.map((day, idx) => (
                  <div key={idx} className="flex-1 text-center font-semibold">{day} ({serviceHistoryCount[idx]} Servis)</div>
                ))}
              </div>
            </div>
          </div>

          {/* Active Services Queue list (Tracking progres servis) */}
          <div className={`p-6 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
          }`}>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-display font-extrabold text-lg">TRACKING PROGRES SERVIS & ANTREAN UNIT</h3>
                <p className="text-xs text-carbon-400">Pekerjaan mekanik hari ini ({simulatedToday}) secara langsung</p>
              </div>
              <button 
                onClick={() => onNavigate('servis')}
                className="text-xs text-neon-orange font-semibold flex items-center gap-1 hover:underline"
              >
                <span>KELOLA SEMUA ANTREAN</span>
                <ArrowRight size={12} />
              </button>
            </div>

            {servisList.filter(s => s.tanggal.startsWith(simulatedToday)).length === 0 ? (
              <div className="text-center py-6 text-carbon-500 text-sm">
                Belum ada servis terdaftar untuk hari ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`border-b text-xs font-bold uppercase tracking-wider text-carbon-400 ${
                      isDarkMode ? 'border-white/5' : 'border-zinc-100'
                    }`}>
                      <th className="pb-3 text-center">Nomer Antre</th>
                      <th className="pb-3">Kendaraan</th>
                      <th className="pb-3">Mekanik Handal</th>
                      <th className="pb-3">Keluhan Kerusakan</th>
                      <th className="pb-3 text-center">Status Pengerjaan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                    {servisList.filter(s => s.tanggal.startsWith(simulatedToday)).map((srv, idx) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 text-center">
                          <span className="w-7 h-7 rounded-full bg-neon-orange/20 text-neon-orange font-display font-bold flex items-center justify-center mx-auto text-xs border border-neon-orange/30">
                            {srv.noAntrian}
                          </span>
                        </td>
                        <td className="py-3">
                          <p className="font-semibold text-xs tracking-tight">{srv.platNomor}</p>
                          <p className="text-[10px] text-carbon-400">{srv.namaPelanggan} ({srv.tipeKendaraan})</p>
                        </td>
                        <td className="py-3 font-semibold text-xs text-carbon-300">
                          🛠️ {srv.namaMekanik}
                        </td>
                        <td className="py-3 text-xs text-carbon-450 italic truncate max-w-[12rem]">
                          "{srv.keluhan}"
                        </td>
                        <td className="py-3 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(srv.status)}`}>
                            {srv.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Stock Limits, Latest System Logs, Owner statistics widget */}
        <div className="space-y-6">
          {/* Stock limit warning alerts */}
          <div className="p-6 rounded-2xl border bg-black/20 border-red-500/10">
            <div className="flex items-center gap-2 text-red-400 border-b border-red-500/10 pb-3 mb-4">
              <AlertTriangle size={18} className="animate-bounce" />
              <h3 className="font-display font-bold text-sm tracking-widest uppercase">NOTIFIKASI STOK MINIM !</h3>
            </div>

            {stokMenipisList.length === 0 ? (
              <p className="text-xs text-emerald-400 text-center py-2 font-medium">✨ Seluruh suku cadang dalam kondisi aman.</p>
            ) : (
              <div className="space-y-3 max-h-[14rem] overflow-y-auto pr-1">
                {stokMenipisList.map((item, idx) => (
                  <div 
                    key={idx} 
                    className="p-3 rounded-lg bg-red-500/5 hover:bg-red-500/10 border border-red-500/15 flex items-center justify-between text-xs transition"
                  >
                    <div>
                      <p className="font-bold text-white tracking-tight leading-none">{item.nama}</p>
                      <p className="text-[10px] text-carbon-450 mt-1">Sisa Stok: <span className="font-mono text-red-400 font-bold">{item.stok} {item.satuan}</span> (Min: {item.minimalStok})</p>
                    </div>
                    <button 
                      onClick={() => onNavigate('pembelian')}
                      className="px-2 py-1 text-[9px] uppercase font-bold tracking-wider rounded bg-red-500/20 text-red-300 hover:bg-neon-orange hover:text-white transition cursor-pointer"
                    >
                      Beli
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Activity Logs (Logs realtime) */}
          <div className={`p-6 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
          }`}>
            <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-4 text-carbon-300">
              <Activity size={16} className="text-neon-orange" />
              <h3 className="font-display font-bold text-sm tracking-widest uppercase">AKTIVITAS TERBARU</h3>
            </div>

            <div className="space-y-4">
              {logsList.map((log, idx) => (
                <div key={idx} className="flex gap-3 text-xs items-start">
                  <div className="w-2 h-2 mt-1.5 rounded-full bg-neon-orange ring-4 ring-neon-orange/15" />
                  <div>
                    <div className="flex gap-2 items-center">
                      <span className="font-semibold text-xs text-carbon-300">@{log.username}</span>
                      <span className="text-[9px] text-carbon-500 font-semibold">{new Date(log.tanggal).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-[10px] text-carbon-400 mt-0.5">{log.aksi}: {log.detail}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-3 border-t border-white/5 text-center">
              <span className="text-[9px] uppercase font-mono tracking-widest text-carbon-400">
                Aktivitas Sistem Realtime
              </span>
            </div>
          </div>

          {/* Owner Dashboard Stats Module */}
          <div className="p-6 rounded-2xl border glassmorphism bg-gradient-to-br from-neon-orange/5 via-transparent to-carbon-900 border-neon-orange/10">
            <div className="flex gap-2 items-center mb-3 text-neon-orange">
              <Award size={18} />
              <h3 className="font-display font-black text-sm tracking-tight uppercase">DASHBOARD OWNER A27</h3>
            </div>
            <p className="text-[10px] text-carbon-400 font-normal leading-relaxed">
              Statistik laba sirkulasi bulanan dihitung berdasarkan total penjualan dikurangi margin harga pokok beli (COGS) produk. Letakkan spreadsheet Anda untuk realtime visualizer.
            </p>

            <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="p-3.5 rounded bg-black/45 border border-white/5">
                <span className="text-[9px] uppercase font-bold text-carbon-450 tracking-wider">Gross Revenue</span>
                <p className="font-mono font-bold text-xs text-neon-yellow mt-1">{formatRupiah(montlySalesRevenue)}</p>
              </div>
              <div className="p-3.5 rounded bg-black/45 border border-white/5">
                <span className="text-[9px] uppercase font-bold text-carbon-450 tracking-wider">Estimasi Profit</span>
                <p className="font-mono font-bold text-xs text-emerald-400 mt-1">
                  {formatRupiah(montlySalesRevenue * 0.32)} {/* Assuming 32% margin on performance parts & services */}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
