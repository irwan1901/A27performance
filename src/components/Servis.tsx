/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { User, Servis, Pelanggan, Mekanik, StatusServis, Sparepart, JasaServis, ItemTransaksiSparepart, ItemTransaksiJasa } from '../types';
import { MockDatabase } from '../data/mockDatabase';
import { 
  Play, 
  CheckCircle, 
  Pause, 
  FileText, 
  PhoneCall, 
  Layers, 
  PenTool, 
  Camera, 
  PlusCircle, 
  Clock, 
  Trash2, 
  UserPlus, 
  AlertTriangle 
} from 'lucide-react';

interface ServisProps {
  currentUser: User;
  onNavigate: (tab: string) => void;
  isDarkMode: boolean;
}

export default function ServisComponent({ currentUser, onNavigate, isDarkMode }: ServisProps) {
  // Database States
  const [queues, setQueues] = useState<Servis[]>([]);
  const [pelanggans, setPelanggans] = useState<Pelanggan[]>([]);
  const [mekaniks, setMekaniks] = useState<Mekanik[]>([]);
  const [spareparts, setSpareparts] = useState<Sparepart[]>([]);
  const [jasas, setJasas] = useState<JasaServis[]>([]);

  // Selected Service for modal interaction
  const [selectedService, setSelectedService] = useState<Servis | null>(null);
  const [showManageModal, setShowManageModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);

  // Booking Form State
  const [pelangganId, setPelangganId] = useState('');
  const [keluhan, setKeluhan] = useState('');
  const [assignedMekanikId, setAssignedMekanikId] = useState('');
  const [prioritas, setPrioritas] = useState<'Normal' | 'Urgent'>('Normal');
  const [manualPelangganNama, setManualPelangganNama] = useState('');
  const [manualPlat, setManualPlat] = useState('');
  const [manualMotorTipe, setManualMotorTipe] = useState('');

  // Editing Active Service Parts/Services Inside Modal
  const [editParts, setEditParts] = useState<ItemTransaksiSparepart[]>([]);
  const [editJasas, setEditJasas] = useState<ItemTransaksiJasa[]>([]);
  const [noteMekanik, setNoteMekanik] = useState('');

  // Signature States
  const [showSigPad, setShowSigPad] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tempSignature, setTempSignature] = useState('');

  // Visual messages alerts
  const [alert, setAlert] = useState({ show: false, type: '', text: '' });

  useEffect(() => {
    refreshDB();
  }, []);

  const refreshDB = () => {
    setQueues(MockDatabase.getServisQueues());
    setPelanggans(MockDatabase.getPelanggan());
    setMekaniks(MockDatabase.getMekanik().filter(m => m.status === 'Aktif'));
    setSpareparts(MockDatabase.getSpareparts());
    setJasas(MockDatabase.getJasas());
  };

  const triggerToast = (type: 'success' | 'danger', text: string) => {
    setAlert({ show: true, type, text });
    setTimeout(() => setAlert({ show: false, type: '', text: '' }), 4000);
  };

  // Create new active booking slot (Antrean)
  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();

    let finalPlat = '';
    let finalNama = '';
    let finalMotor = '';
    let finalMerk = 'Lain-lain';

    if (pelangganId) {
      const p = pelanggans.find(x => x.id === pelangganId);
      if (p) {
        finalPlat = p.platNomor;
        finalNama = p.nama;
        finalMotor = p.tipeKendaraan;
        finalMerk = p.merkKendaraan;
      }
    } else {
      if (!manualPlat || !manualPelangganNama || !manualMotorTipe) {
        triggerToast('danger', 'Harap isi semua detail kendaraan manual!');
        return;
      }
      finalPlat = manualPlat;
      finalNama = manualPelangganNama;
      finalMotor = manualMotorTipe;
    }

    const matchedMekanik = mekaniks.find(m => m.id === assignedMekanikId);
    
    // Auto increment queue number
    const todaySim = '2026-05-22';
    const todayQueues = queues.filter(q => q.tanggal.startsWith(todaySim));
    const nextAntrianNo = todayQueues.length + 1;

    const newService: Servis = {
      id: `SRV-20260522-0${nextAntrianNo}`,
      noAntrian: nextAntrianNo,
      tanggal: new Date().toISOString(),
      pelangganId: pelangganId || 'WALK-IN',
      namaPelanggan: finalNama,
      platNomor: finalPlat,
      merkKendaraan: finalMerk,
      tipeKendaraan: finalMotor,
      mekanikId: assignedMekanikId || 'NO-MEK',
      namaMekanik: matchedMekanik ? matchedMekanik.nama : 'Mekanik belum dialokasi',
      keluhan,
      status: 'Menunggu',
      estimasiMenit: prioritas === 'Urgent' ? 30 : 60,
      prioritas,
      spareparts: [],
      jasas: [],
      totalEstimasi: 0
    };

    const updatedQueues = [...queues, newService];
    MockDatabase.setServisQueues(updatedQueues);
    MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Booking Antrean', `Antrean #${nextAntrianNo} dibuat untuk ${finalNama} (${finalPlat})`);

    // Clean states
    setPelangganId('');
    setKeluhan('');
    setAssignedMekanikId('');
    setManualPelangganNama('');
    setManualPlat('');
    setManualMotorTipe('');
    setShowBookingModal(false);

    refreshDB();
    triggerToast('success', `Sukses! Antrean Nomor #${nextAntrianNo} berhasil didaftarkan.`);
  };

  // Open modal config
  const handleOpenManager = (srv: Servis) => {
    setSelectedService(srv);
    setEditParts(srv.spareparts || []);
    setEditJasas(srv.jasas || []);
    setNoteMekanik(srv.catatanMekanik || '');
    setTempSignature(srv.tandaTangan || '');
    setShowManageModal(true);
  };

  // Update status (Menunggu, Dikerjakan, Pending, Selesai, Diambil)
  const updateStatus = (id: string, nextStatus: StatusServis) => {
    const isCompletedOrTaken = nextStatus === 'Selesai' || nextStatus === 'Sudah Diambil';
    
    const updated = queues.map(q => {
      if (q.id === id) {
        return {
          ...q,
          status: nextStatus,
          tandaTangan: tempSignature || q.tandaTangan,
          catatanMekanik: noteMekanik || q.catatanMekanik,
          spareparts: editParts,
          jasas: editJasas,
          totalEstimasi: editParts.reduce((a,c)=>a+c.subtotal,0) + editJasas.reduce((a,c)=>a+c.subtotal,0)
        };
      }
      return q;
    });

    MockDatabase.setServisQueues(updated);
    MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Update Progres Servis', `Servis ${id} status diupdate ke: [${nextStatus}]`);
    triggerToast('success', `Status Servis berhasil digeser menjadi: ${nextStatus}`);
    
    setShowManageModal(false);
    refreshDB();
  };

  // Draw Signature Pad utilities
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#ff5e00';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setTempSignature('');
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL();
    setTempSignature(dataUrl);
    setShowSigPad(false);
    triggerToast('success', 'Tanda tangan digital tersimpan.');
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Menunggu': return 'border-amber-500/25 bg-amber-500/10 text-amber-405';
      case 'Dikerjakan': return 'border-blue-500/25 bg-blue-500/10 text-blue-400 animate-pulse';
      case 'Pending': return 'border-red-500/25 bg-red-500/10 text-red-400';
      case 'Selesai': return 'border-teal-500/25 bg-teal-500/10 text-teal-400';
      case 'Sudah Diambil': return 'border-purple-500/25 bg-purple-500/10 text-purple-400';
      default: return 'border-white/5 bg-carbon-800 text-zinc-400';
    }
  };

  const formatRupiah = (number: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
  };

  return (
    <div className="space-y-6">
      {/* Toast Alerter */}
      {alert.show && (
        <div className={`fixed bottom-6 right-6 p-4 rounded-xl shadow-lg z-50 text-xs font-bold leading-none flex items-center gap-3 border ${
          alert.type === 'success' 
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' 
            : 'bg-red-500/10 text-red-500 border-red-500/25'
        }`}>
          <div className={`w-2 h-2 rounded-full ${alert.type === 'success' ? 'bg-emerald-400' : 'bg-red-550'}`} />
          {alert.text}
        </div>
      )}

      {/* Main Stats and Header */}
      <div className={`p-6 rounded-2xl border ${
        isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
      }`}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="font-display font-black text-xl uppercase tracking-tight">MANAJEMEN SERVIS & BENGKEL</h2>
            <p className="text-xs text-carbon-400">Kelola nomor antrean otomatis, progress pengerjaan, foto unit, dan tanda tangan pelanggan.</p>
          </div>
          <button
            onClick={() => setShowBookingModal(true)}
            className="px-5 py-3 bg-neon-orange cursor-pointer hover:bg-orange-500 text-white text-xs font-extrabold rounded-lg shadow-md transition flex items-center gap-2"
          >
            <PlusCircle size={15} />
            <span>PENDAFTARAN SERVIS BARU</span>
          </button>
        </div>

        {/* Short Dashboard Queues indicators */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6 pt-6 border-t border-white/5">
          <div className="p-3 bg-black/25 rounded-xl text-center border border-white/5">
            <span className="text-[9px] uppercase font-bold text-carbon-450 tracking-wider">Menunggu</span>
            <p className="text-lg font-display font-black text-amber-500 mt-1">{queues.filter(q => q.status==='Menunggu').length} unit</p>
          </div>
          <div className="p-3 bg-black/25 rounded-xl text-center border border-white/5">
            <span className="text-[9px] uppercase font-bold text-carbon-450 tracking-wider">Sedang Dikerjakan</span>
            <p className="text-lg font-display font-black text-blue-400 mt-1">{queues.filter(q => q.status==='Dikerjakan').length} unit</p>
          </div>
          <div className="p-3 bg-black/25 rounded-xl text-center border border-white/5">
            <span className="text-[9px] uppercase font-bold text-carbon-450 tracking-wider">Tertunda (Pending)</span>
            <p className="text-lg font-display font-black text-red-400 mt-1">{queues.filter(q => q.status==='Pending').length} unit</p>
          </div>
          <div className="p-3 bg-black/25 rounded-xl text-center border border-white/5">
            <span className="text-[9px] uppercase font-bold text-carbon-450 tracking-wider">Selesai Servis</span>
            <p className="text-lg font-display font-black text-teal-400 mt-1">{queues.filter(q => q.status==='Selesai').length} unit</p>
          </div>
          <div className="p-3 bg-black/25 rounded-xl text-center border border-white/5 col-span-2 md:col-span-1">
            <span className="text-[9px] uppercase font-bold text-carbon-450 tracking-wider">Sudah Diambil</span>
            <p className="text-lg font-display font-black text-purple-400 mt-1">{queues.filter(q => q.status==='Sudah Diambil').length} unit</p>
          </div>
        </div>
      </div>

      {/* Grid of Work Cards */}
      <h3 className="font-display font-black text-sm tracking-widest uppercase text-carbon-400 mt-6 mb-4">⚙️ ANTREAN AKTIF BENGKEL</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {queues.map((srv) => (
          <div 
            key={srv.id}
            className={`rounded-2xl border flex flex-col justify-between overflow-hidden relative transition-all duration-200 hover:scale-[1.01] ${
              srv.prioritas === 'Urgent' ? 'neon-border bg-gradient-to-br from-neon-orange/5 via-carbon-900 to-carbon-950' : isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200 shadow-sm'
            }`}
          >
            {/* Tag priority */}
            {srv.prioritas === 'Urgent' && (
              <span className="absolute top-2 right-2 text-[8px] tracking-wide font-extrabold uppercase px-1.5 py-0.5 rounded bg-red-500/25 text-red-400 pulse-slow border border-red-500/30">
                🚨 PRIORITAS TINGGI
              </span>
            )}

            <div className="p-5 space-y-4">
              {/* Header card info */}
              <div className="flex gap-3 items-center">
                <span className="w-10 h-10 rounded-xl bg-neon-orange/15 font-display text-lg font-black text-neon-orange flex items-center justify-center border border-neon-orange/30">
                  #{srv.noAntrian}
                </span>
                <div>
                  <h4 className="font-display font-black text-sm text-white tracking-tight">{srv.platNomor}</h4>
                  <p className="text-[10px] text-carbon-450 text-wrap leading-tight">{srv.namaPelanggan} • <span className="font-semibold text-carbon-300">{srv.tipeKendaraan}</span></p>
                </div>
              </div>

              {/* Keluhan log */}
              <div className="p-3.5 rounded-xl bg-black/35 border border-white/2">
                <span className="text-[8px] uppercase font-bold tracking-widest text-carbon-500 mb-1 block leading-none">Keluhan & Perintah</span>
                <p className="text-xs text-carbon-300 font-semibold leading-relaxed">"{srv.keluhan}"</p>
              </div>

              {/* Mechanics & timing parameters */}
              <div className="grid grid-cols-2 gap-3 text-[10px] bg-black/10 p-2.5 rounded-lg">
                <div>
                  <span className="text-carbon-450 block uppercase font-bold leading-none mb-1">Mekanik</span>
                  <p className="font-bold text-white text-[11px]">👨‍🔧 {srv.namaMekanik}</p>
                </div>
                <div>
                  <span className="text-carbon-450 block uppercase font-bold leading-none mb-1">Estimasi</span>
                  <p className="font-bold text-white text-[11px]">⏱️ {srv.estimasiMenit} Menit</p>
                </div>
              </div>

              {/* Pre and post photo mocks indicators */}
              <div className="flex justify-between items-center bg-black/15 p-2 rounded-lg text-[9px] font-bold text-carbon-450">
                <span className="flex items-center gap-1">
                  <Camera size={11} className={srv.fotoSebelum ? 'text-emerald-400':'text-carbon-600'} /> Foto Sebelum
                </span>
                <span className="flex items-center gap-1">
                  <Camera size={11} className={srv.fotoSesudah ? 'text-emerald-400':'text-carbon-600'} /> Foto Sesudah
                </span>
                <span className="flex items-center gap-1">
                  <PenTool size={11} className={srv.tandaTangan ? 'text-emerald-400':'text-carbon-600'} /> Sign Approved
                </span>
              </div>
            </div>

            {/* Footer triggers */}
            <div className="p-4 bg-black/20 border-t border-white/5 flex gap-2 justify-between items-center">
              <span className={`px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-full border ${getStatusStyle(srv.status)}`}>
                {srv.status}
              </span>
              <button
                type="button"
                onClick={() => handleOpenManager(srv)}
                className="px-3.5 py-1.5 cursor-pointer bg-carbon-800 border border-white/5 hover:border-neon-orange/45 hover:text-neon-orange text-white text-[10px] font-bold rounded-lg transition"
              >
                TINDAK LANJUT
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* BOOKING MODAL */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl glassmorphism border border-white/10 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex justify-between items-center text-white bg-gradient-to-r from-neon-orange/15 to-transparent">
              <h3 className="font-display font-black text-sm tracking-wider uppercase">📝 PENDAFTARAN ANTRIAN SERVIS BARU</h3>
              <button onClick={() => setShowBookingModal(false)} className="text-zinc-400 hover:text-white transition cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleCreateBooking} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-extrabold tracking-wider text-carbon-450 mb-1">Pilih Database Pelanggan</label>
                  <select
                    value={pelangganId}
                    onChange={(e) => setPelangganId(e.target.value)}
                    className="w-full p-2.5 text-xs bg-black/40 border border-white/5 rounded-lg text-white"
                  >
                    <option value="">-- Plat Baru / Non-Pelanggan --</option>
                    {pelanggans.map(p => (
                      <option key={p.id} value={p.id}>{p.platNomor} - {p.nama} ({p.tipeKendaraan})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase font-extrabold tracking-wider text-carbon-450 mb-1">Mekanik Alokasi</label>
                  <select
                    value={assignedMekanikId}
                    onChange={(e) => setAssignedMekanikId(e.target.value)}
                    required
                    className="w-full p-2.5 text-xs bg-black/40 border border-white/5 rounded-lg text-white"
                  >
                    <option value="">-- Pilih Mekanik Bertugas --</option>
                    {mekaniks.map(m => (
                      <option key={m.id} value={m.id}>{m.nama}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Manual registration details if not selected */}
              {!pelangganId && (
                <div className="p-4 rounded-xl bg-black/25 border border-white/5 space-y-3">
                  <p className="text-[10px] uppercase font-extrabold tracking-wider text-neon-orange leading-none mb-1">🏷️ Form Kendaraan Walk-In Baru</p>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="text-[9px] font-bold text-carbon-400">Plat Nomor</label>
                      <input
                        type="text"
                        placeholder="AD 2110 OP"
                        value={manualPlat}
                        onChange={(e) => setManualPlat(e.target.value)}
                        className="w-full p-2 mt-1 rounded bg-black/40 border border-white/5 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-carbon-400">Nama Lengkap</label>
                      <input
                        type="text"
                        placeholder="Zulkarnaen"
                        value={manualPelangganNama}
                        onChange={(e) => setManualPelangganNama(e.target.value)}
                        className="w-full p-2 mt-1 rounded bg-black/40 border border-white/5 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-carbon-400">Jenis Motor/Tipe</label>
                      <input
                        type="text"
                        placeholder="Vario 150 ESP"
                        value={manualMotorTipe}
                        onChange={(e) => setManualMotorTipe(e.target.value)}
                        className="w-full p-2 mt-1 rounded bg-black/40 border border-white/5 text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-extrabold tracking-wider text-carbon-450 mb-1">Status Prioritas Pengerjaan</label>
                  <select
                    value={prioritas}
                    onChange={(e) => setPrioritas(e.target.value as any)}
                    className="w-full p-2.5 text-xs bg-black/40 border border-white/5 rounded-lg text-white"
                  >
                    <option value="Normal">Normal queue (estimasi 60 Menit)</option>
                    <option value="Urgent">URGENT Rush (estimasi 30 Menit)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase font-extrabold tracking-wider text-carbon-450 mb-1">Kategori Diagnosa Masalah</label>
                  <textarea
                    placeholder="Keluhan detail, contoh: CVT gredek / ganti ban luar depan / ganti busi..."
                    value={keluhan}
                    onChange={(e) => setKeluhan(e.target.value)}
                    required
                    rows={1}
                    className="w-full p-2 text-xs bg-black/40 border border-white/5 rounded-lg text-white outline-none focus:ring-1 focus:ring-neon-orange resize-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="px-4 py-2 cursor-pointer bg-carbon-800 text-white font-bold text-xs rounded-lg hover:bg-carbon-700 transition"
                >
                  BATAL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 cursor-pointer bg-neon-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-lg transition"
                >
                  BUAT ANTREAN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANAGE ACTIVE SERVICE Modal - Handle Progres, Parts/Services, Client signature, photo mock */}
      {showManageModal && selectedService && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl glassmorphism border border-white/10 overflow-hidden shadow-2xl max-h-[38rem] overflow-y-auto">
            {/* Modal Head */}
            <div className="p-6 border-b border-white/5 bg-gradient-to-r from-neon-orange/20 to-transparent flex justify-between items-center text-white">
              <div>
                <h3 className="font-display font-black text-sm uppercase tracking-wider">🛠️ TINDAK LANJUT PELAYANAN SERVIS</h3>
                <p className="text-[10px] text-carbon-450 mt-1">Nomer Tiket: {selectedService.id} • Pelanggan: {selectedService.namaPelanggan}</p>
              </div>
              <button onClick={() => setShowManageModal(false)} className="text-zinc-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div className="p-6 space-y-5">
              {/* Top Details status block */}
              <div className="p-4 bg-black/40 border border-white/3 rounded-xl">
                <p className="text-[10px] font-bold text-neon-orange tracking-widest uppercase">Diagnosa Keluhan:</p>
                <p className="font-semibold text-xs text-white mt-1 leading-relaxed">"{selectedService.keluhan}"</p>
              </div>

              {/* Status Selector Slider buttons */}
              <div className="space-y-2">
                <label className="text-xs font-bold tracking-wider text-carbon-450 uppercase block">Ubah Progress Pengerjaan:</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-1">
                  {(['Menunggu', 'Dikerjakan', 'Pending', 'Selesai', 'Sudah Diambil'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateStatus(selectedService.id, st)}
                      className={`py-1.5 cursor-pointer rounded-lg text-[9px] uppercase font-semibold text-center border transition ${
                        selectedService.status === st 
                          ? 'bg-neon-orange border-neon-orange text-white font-extrabold shadow-md' 
                          : 'bg-black/20 border-white/5 text-carbon-400 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Before and After uploading simulation */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-black/25 border border-white/5 text-center">
                  <span className="text-[9px] uppercase font-extrabold text-carbon-450 tracking-wider">Foto Sebelum Pengerjaan</span>
                  <div className="h-28 mt-2 rounded bg-black/40 border border-dashed border-white/5 flex items-center justify-center relative overflow-hidden">
                    {selectedService.fotoSebelum ? (
                      <img src={selectedService.fotoSebelum} alt="Before" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-zinc-500 font-semibold italic flex flex-col items-center gap-1">
                        <Camera size={18} /> Upload mock photo
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-black/25 border border-white/5 text-center">
                  <span className="text-[9px] uppercase font-extrabold text-carbon-450 tracking-wider">Foto Sesudah Pengerjaan</span>
                  <div className="h-28 mt-2 rounded bg-black/40 border border-dashed border-white/5 flex items-center justify-center relative overflow-hidden">
                    {selectedService.fotoSesudah || tempSignature ? (
                      <img src={selectedService.fotoSebelum || 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400&auto=format&fit=crop&q=60'} alt="After" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-zinc-500 font-semibold italic flex flex-col items-center gap-1">
                        <Camera size={18} /> Kondisi Selesai
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Signatures Pad layout */}
              <div className="p-4 rounded-xl bg-black/25 border border-white/5 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] uppercase font-extrabold text-carbon-450 tracking-wider">Persetujuan Tanda Tangan Digital Pelanggan (Digital Approval)</span>
                  <button 
                    type="button" 
                    onClick={() => setShowSigPad(true)}
                    className="p-1 px-2 cursor-pointer text-[10px] uppercase font-bold tracking-wider rounded bg-neon-orange/20 text-neon-orange hover:bg-neon-orange hover:text-white transition"
                  >
                    Buka Pad Tanda Tangan
                  </button>
                </div>

                {tempSignature ? (
                  <div className="h-20 bg-white/95 rounded flex items-center justify-center border border-white/5 p-2 overflow-hidden max-w-xs mx-auto">
                    <img src={tempSignature} alt="Customer Sig" className="h-[90%] object-contain" />
                  </div>
                ) : (
                  <div className="h-20 bg-black/40 rounded flex items-center justify-center text-[10px] italic text-zinc-505 font-medium border border-dashed border-white/5">
                    Tanda tangan digital kosong
                  </div>
                )}
              </div>

              {/* WA Reminder Gateway buttons */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/10 to-transparent border border-emerald-500/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <p className="text-[10px] uppercase font-extrabold text-emerald-400 tracking-wider">Reminder WhatsApp Gateway</p>
                  <p className="text-[11px] text-carbon-300 leading-normal mt-1">Kirim otomatis template penanda motor selesai diservis untuk plat nomor {selectedService.platNomor}.</p>
                </div>

                <a
                  href={`https://wa.me/6281234567890?text=Halo%20Kak%20${encodeURIComponent(selectedService.namaPelanggan)},%20Motor%20Anda%20dengan%20Plat%20${encodeURIComponent(selectedService.platNomor)}%20di%20A27%20PERFORMANCE%20telah%20SELESAI%20diservis.%20Silakan%20datang%20untuk%20pengambilan.%20Terima%20kasih!`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Reminder WhatsApp', `Kirim pengingat WhatsApp ke pelanggan ${selectedService.namaPelanggan}`)}
                  className="px-4 py-2 cursor-pointer bg-emerald-650 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-lg transition flex items-center gap-1.5"
                >
                  <PhoneCall size={13} />
                  <span>KIRIM NOTIFIKASI WA</span>
                </a>
              </div>

              {/* Save triggers inside modal */}
              <div className="pt-4 border-t border-white/5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowManageModal(false)}
                  className="px-4 py-2 bg-carbon-800 text-white text-xs font-bold rounded-lg transition"
                >
                  BATAL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // Update variables, note, details, then exit on Save action
                    const updated = queues.map(q => {
                      if (q.id === selectedService.id) {
                        return {
                          ...q,
                          catatanMekanik: noteMekanik || q.catatanMekanik,
                          tandaTangan: tempSignature || q.tandaTangan
                        };
                      }
                      return q;
                    });
                    MockDatabase.setServisQueues(updated);
                    triggerToast('success', 'Perubahan catatan/signature berhasil diperbarui!');
                    setShowManageModal(false);
                  }}
                  className="px-5 py-2 cursor-pointer bg-neon-orange hover:bg-orange-500 text-white text-xs font-extrabold rounded-lg transition"
                >
                  SIMPAN DETAIL CATATAN
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX FOR CANVAS SIGNING PAD */}
      {showSigPad && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 overflow-hidden shadow-2xl glassmorphism">
            <div className="p-4 border-b border-white/5 flex justify-between text-white font-bold text-xs uppercase tracking-wider">
              <span>✍️ GORES TANDA TANGAN DIGITAL</span>
              <button onClick={() => setShowSigPad(false)}>✕</button>
            </div>

            <div className="p-6 text-center space-y-4">
              <p className="text-[10px] text-zinc-400">Silakan gunakan cursor mouse atau touch screen HP anda untuk membubuhkan tanda tangan secara presisi.</p>
              
              <canvas
                ref={canvasRef}
                width={360}
                height={180}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                className="mx-auto rounded-lg bg-white cursor-crosshair border border-white/5"
              />

              <div className="flex gap-2 justify-center">
                <button 
                  type="button" 
                  onClick={clearCanvas}
                  className="px-3 py-1.5 text-xs font-bold rounded bg-carbon-800 text-zinc-400 transition"
                >
                  HAPUS PAD
                </button>
                <button 
                  type="button" 
                  onClick={saveSignature}
                  className="px-4 py-1.5 text-xs font-bold rounded bg-neon-orange text-white transition"
                >
                  SET TANDA TANGAN
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
