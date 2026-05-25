/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Sparepart, JasaServis, Pelanggan, Mekanik, Transaksi, ItemTransaksiSparepart, ItemTransaksiJasa } from '../types';
import { MockDatabase } from '../data/mockDatabase';
import { 
  Plus, 
  Minus, 
  Trash2, 
  Search, 
  Barcode, 
  Users, 
  Wrench, 
  Printer, 
  CreditCard, 
  Percent, 
  Save, 
  Check, 
  AlertCircle 
} from 'lucide-react';

interface KasirProps {
  currentUser: User;
  onNavigate: (tab: string) => void;
  isDarkMode: boolean;
}

export default function Kasir({ currentUser, onNavigate, isDarkMode }: KasirProps) {
  // Database States
  const [spareparts, setSpareparts] = useState<Sparepart[]>([]);
  const [jasas, setJasas] = useState<JasaServis[]>([]);
  const [pelanggans, setPelanggans] = useState<Pelanggan[]>([]);
  const [mekaniks, setMekaniks] = useState<Mekanik[]>([]);

  // Search & Filter state
  const [searchPart, setSearchPart] = useState('');
  const [searchJasa, setSearchJasa] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');

  // Cart/Transaction State
  const [cartParts, setCartParts] = useState<ItemTransaksiSparepart[]>([]);
  const [cartJasas, setCartJasas] = useState<ItemTransaksiJasa[]>([]);
  const [selectedPelangganId, setSelectedPelangganId] = useState('');
  const [selectedMekanikId, setSelectedMekanikId] = useState('');
  const [diskonPercent, setDiskonPercent] = useState(0);
  const [diskonRupiah, setDiskonRupiah] = useState(0);
  const [pajakPercent, setPajakPercent] = useState(0);
  const [metodeBayar, setMetodeBayar] = useState<'Tunai' | 'Transfer QRIS' | 'Debit' | 'Kredit'>('Tunai');
  const [uangBayar, setUangBayar] = useState<number>(0);

  // UI state
  const [receiptModel, setReceiptModel] = useState<Transaksi | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptWidth, setReceiptWidth] = useState<'58mm' | '80mm'>('58mm');
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });
  const [trxIdOtomatis, setTrxIdOtomatis] = useState('');

  // Custom metadata for temporary customers
  const [nonPelangganName, setNonPelangganName] = useState('Pelanggan Umum');
  const [nonPelangganPlat, setNonPelangganPlat] = useState('');
  const [nonPelangganTipe, setNonPelangganTipe] = useState('');

  // Refresh database states from memory on load
  useEffect(() => {
    setSpareparts(MockDatabase.getSpareparts());
    setJasas(MockDatabase.getJasas());
    setPelanggans(MockDatabase.getPelanggan());
    setMekaniks(MockDatabase.getMekanik().filter(m => m.status === 'Aktif'));
    generateAutomatedTrxId();
  }, []);

  const generateAutomatedTrxId = () => {
    const d = new Date();
    const yyyymmdd = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    setTrxIdOtomatis(`TRX-${yyyymmdd}-${randomSuffix}`);
  };

  const triggerToast = (type: 'success' | 'danger', text: string) => {
    setAlertMsg({ type, text });
    setTimeout(() => setAlertMsg({ type: '', text: '' }), 4000);
  };

  // Add parts to cart
  const addPartToCart = (part: Sparepart) => {
    if (part.stok <= 0) {
      triggerToast('danger', `Stok ${part.nama} habis!`);
      return;
    }

    const existing = cartParts.find(p => p.id === part.id);
    if (existing) {
      if (existing.qty >= part.stok) {
        triggerToast('danger', `Batas stok tercapai. Tidak bisa melebihi ${part.stok} unit.`);
        return;
      }
      setCartParts(cartParts.map(p => p.id === part.id ? { ...p, qty: p.qty + 1, subtotal: (p.qty + 1) * p.hargaJual } : p));
    } else {
      setCartParts([...cartParts, {
        id: part.id,
        nama: part.nama,
        qty: 1,
        hargaJual: part.hargaJual,
        subtotal: part.hargaJual
      }]);
    }
    triggerToast('success', `${part.nama} ditambahkan ke kasir.`);
  };

  const updatePartQty = (id: string, delta: number) => {
    const partInStore = spareparts.find(p => p.id === id);
    if (!partInStore) return;

    setCartParts(cartParts.map(p => {
      if (p.id === id) {
        const nextQty = p.qty + delta;
        if (nextQty <= 0) return null;
        if (nextQty > partInStore.stok) {
          triggerToast('danger', `Batas stok maksimum (${partInStore.stok}) terpenuhi.`);
          return p;
        }
        return { ...p, qty: nextQty, subtotal: nextQty * p.hargaJual };
      }
      return p;
    }).filter(Boolean) as ItemTransaksiSparepart[]);
  };

  // Add service/jasa to cart
  const addJasaToCart = (jasa: JasaServis) => {
    const existing = cartJasas.find(j => j.id === jasa.id);
    if (existing) {
      triggerToast('danger', `Jasa "${jasa.nama}" sudah ada di keranjang kasir.`);
      return;
    }
    setCartJasas([...cartJasas, {
      id: jasa.id,
      nama: jasa.nama,
      harga: jasa.harga,
      subtotal: jasa.harga
    }]);
    triggerToast('success', `Jasa Servis "${jasa.nama}" ditambahkan.`);
  };

  const removeJasaFromCart = (id: string) => {
    setCartJasas(cartJasas.filter(j => j.id !== id));
    triggerToast('success', `Jasa terhapus dari keranjang.`);
  };

  // Barcode quick logic simulator
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const item = spareparts.find(p => p.barcode === barcodeInput || p.id === barcodeInput);
    if (item) {
      addPartToCart(item);
      setBarcodeInput('');
    } else {
      triggerToast('danger', `Produk dengan barcode/ID "${barcodeInput}" tidak ditemukan.`);
    }
  };

  // Calculate totals
  const totalParts = cartParts.reduce((acc, p) => acc + p.subtotal, 0);
  const totalJasas = cartJasas.reduce((acc, j) => acc + j.subtotal, 0);
  const subtotalBeforeDiscount = totalParts + totalJasas;

  // Compute discount
  let computedDiscount = diskonRupiah;
  if (diskonPercent > 0) {
    computedDiscount = Math.round(subtotalBeforeDiscount * (diskonPercent / 100));
  }

  const subtotalAfterDiscount = subtotalBeforeDiscount - computedDiscount;
  const computedPajak = Math.round(subtotalAfterDiscount * (pajakPercent / 100));
  const finalTotalBayar = Math.max(0, subtotalAfterDiscount + computedPajak);
  const sisaKembali = uangBayar > 0 ? Math.max(0, uangBayar - finalTotalBayar) : 0;

  // Find info
  const activePelanggan = pelanggans.find(p => p.id === selectedPelangganId);
  const activeMekanik = mekaniks.find(m => m.id === selectedMekanikId);

  // Submit and save transaction
  const handleSaveTransaction = () => {
    if (cartParts.length === 0 && cartJasas.length === 0) {
      triggerToast('danger', 'Keranjang transaksi kosong. Masukkan minimal 1 barang/jasa.');
      return;
    }

    if (uangBayar < finalTotalBayar && metodeBayar === 'Tunai') {
      triggerToast('danger', `Pembayaran Tunai kurang! Total tagihan: ${formatRupiah(finalTotalBayar)}`);
      return;
    }

    // Prepare Customer metadata
    const finalPelangganName = activePelanggan ? activePelanggan.nama : nonPelangganName;
    const finalPlat = activePelanggan ? activePelanggan.platNomor : nonPelangganPlat;
    const finalTipe = activePelanggan ? activePelanggan.tipeKendaraan : nonPelangganTipe;

    // Build model
    const newTrx: Transaksi = {
      id: trxIdOtomatis,
      tanggal: new Date().toISOString(),
      kasirId: currentUser.id,
      namaKasir: currentUser.nama,
      pelangganId: selectedPelangganId || 'UMUM',
      namaPelanggan: finalPelangganName,
      platNomor: finalPlat,
      tipeKendaraan: finalTipe,
      mekanikId: selectedMekanikId || 'NO-MEK',
      namaMekanik: activeMekanik ? activeMekanik.nama : 'Bukan Mekanik Khusus',
      spareparts: cartParts,
      jasas: cartJasas,
      diskonPercent,
      diskonRupiah: computedDiscount,
      pajakPercent,
      totalBayar: finalTotalBayar,
      bayar: uangBayar || finalTotalBayar,
      kembali: metodeBayar === 'Tunai' ? sisaKembali : 0,
      metodePembayaran: metodeBayar,
      statusPembayaran: 'Selesai'
    };

    // 1. Update Inventory Stock parts automatically
    const inventory = MockDatabase.getSpareparts();
    const updatedInventory = inventory.map(item => {
      const matchCart = cartParts.find(cp => cp.id === item.id);
      if (matchCart) {
        return {
          ...item,
          stok: Math.max(0, item.stok - matchCart.qty)
        };
      }
      return item;
    });
    MockDatabase.setSpareparts(updatedInventory);

    // 2. Add Mechanic commission if allocated
    if (activeMekanik && totalJasas > 0) {
      const komisiRupiah = Math.round(totalJasas * (activeMekanik.komisiPercent / 100));
      const mechanicians = MockDatabase.getMekanik();
      const updatedMechanics = mechanicians.map(m => {
        if (m.id === activeMekanik.id) {
          return {
            ...m,
            totalKomisi: m.totalKomisi + komisiRupiah
          };
        }
        return m;
      });
      MockDatabase.setMekanik(updatedMechanics);

      // Log Keuangan Cashflow for Mechanic share
      const keuanganList = MockDatabase.getKeuanganLogs();
      const mechanicFee: any = {
        id: `KEU-M-${Date.now()}`,
        tanggal: new Date().toISOString(),
        tipe: 'Keluar',
        kategori: 'Gaji Mekanik',
        deskripsi: `Komisi servis ${activeMekanik.nama} dari nota ${trxIdOtomatis}`,
        jumlah: komisiRupiah,
        metode: 'Kas'
      };
      MockDatabase.setKeuanganLogs([mechanicFee, ...keuanganList]);
    }

    // 3. Save cash inflow in finance books
    const currentCashLogs = MockDatabase.getKeuanganLogs();
    const invoiceSale: any = {
      id: `KEU-S-${Date.now()}`,
      tanggal: new Date().toISOString(),
      tipe: 'Masuk',
      kategori: 'Penjualan Sparepart',
      deskripsi: `Pendapatan Kasir Nota ${trxIdOtomatis} (${finalPelangganName})`,
      jumlah: finalTotalBayar,
      metode: metodeBayar === 'Tunai' ? 'Kas' : 'Bank'
    };
    MockDatabase.setKeuanganLogs([invoiceSale, ...currentCashLogs]);

    // 4. Record the final transaction in Spreadsheet
    const allTrx = MockDatabase.getTransaksi();
    MockDatabase.setTransaksi([newTrx, ...allTrx]);

    // 5. Audit logs
    MockDatabase.addLog(
      currentUser.id,
      currentUser.username,
      'INFO',
      'Simpan Transaksi',
      `Cashier nota ${trxIdOtomatis} total bayar ${formatRupiah(finalTotalBayar)} tersimpan.`
    );

    // Load Receipt overlay modal for visual proof
    setReceiptModel(newTrx);
    setShowReceiptModal(true);

    // Clean cart states
    setCartParts([]);
    setCartJasas([]);
    setSelectedPelangganId('');
    setSelectedMekanikId('');
    setDiskonPercent(0);
    setDiskonRupiah(0);
    setPajakPercent(0);
    setUangBayar(0);
    generateAutomatedTrxId();

    // Trigger local update metrics
    setSpareparts(MockDatabase.getSpareparts());
  };

  const formatRupiah = (number: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
  };

  // Filter lists based on input queries
  const filteredParts = spareparts.filter(item => 
    item.nama.toLowerCase().includes(searchPart.toLowerCase()) || 
    item.kategori.toLowerCase().includes(searchPart.toLowerCase()) ||
    item.barcode.includes(searchPart)
  );

  const filteredJasas = jasas.filter(item => 
    item.nama.toLowerCase().includes(searchJasa.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Alert banner */}
      {alertMsg.text && (
        <div className={`fixed bottom-6 right-6 p-4 rounded-xl shadow-lg z-50 text-xs font-bold leading-none flex items-center gap-3 border ${
          alertMsg.type === 'success' 
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' 
            : 'bg-red-500/10 text-red-500 border-red-500/25'
        }`}>
          <div className={`w-2 h-2 rounded-full ${alertMsg.type === 'success' ? 'bg-emerald-400' : 'bg-red-500'}`} />
          {alertMsg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Products and services catalogue (Width 7) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Header catalog selector */}
          <div className={`p-5 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
          }`}>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="font-display font-black text-xl tracking-tight uppercase">TRANSAKSI BARU POS</h2>
                <p className="text-xs text-carbon-400">Pilih suku cadang performa & jasa bengkel A27</p>
              </div>
              <div className="text-xs px-3 py-1 font-mono rounded bg-black/45 border border-white/5 text-neon-orange font-bold">
                🔒 TICKET: {trxIdOtomatis}
              </div>
            </div>

            {/* Quick barcode scanner inputs */}
            <form onSubmit={handleBarcodeSubmit} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Barcode size={18} className="absolute left-3 top-3.5 text-carbon-450" />
                <input
                  type="text"
                  placeholder="Simulasi scan barcode sparepart atau ketik ID barang..."
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-lg text-xs bg-black/20 border transition-all outline-none focus:ring-1 focus:ring-neon-orange focus:border-neon-orange ${
                    isDarkMode ? 'border-white/5 text-white' : 'border-zinc-350 text-zinc-900 bg-white'
                  }`}
                />
              </div>
              <button 
                type="submit"
                className="px-4 py-2 bg-carbon-800 border border-white/5 hover:border-neon-orange/40 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
              >
                <span>INPUT</span>
              </button>
            </form>
          </div>

          {/* Sparepart Grid selection */}
          <div className={`p-5 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
          }`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display font-extrabold text-sm tracking-widest text-carbon-300 uppercase">SUKU CADANG (SPAREPART)</h3>
              <div className="relative w-48">
                <Search size={14} className="absolute left-2.5 top-2.5 text-carbon-450" />
                <input
                  type="text"
                  placeholder="Cari sparepart..."
                  value={searchPart}
                  onChange={(e) => setSearchPart(e.target.value)}
                  className={`w-full pl-8 pr-3 py-1.5 rounded-md text-[10px] bg-black/20 border outline-none font-medium ${
                    isDarkMode ? 'border-white/5 text-white' : 'border-zinc-350 text-zinc-900 bg-white'
                  }`}
                />
              </div>
            </div>

            {filteredParts.length === 0 ? (
              <p className="text-center py-6 text-xs text-carbon-500 font-semibold">Toko kehabisan kata kunci pencarian.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[16rem] overflow-y-auto pr-1">
                {filteredParts.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => addPartToCart(item)}
                    className={`p-3 rounded-xl border cursor-pointer hover:neon-border transition flex items-center justify-between text-xs ${
                      item.stok <= 0 
                        ? 'opacity-40 bg-zinc-900 border-transparent cursor-not-allowed'
                        : isDarkMode ? 'bg-carbon-950 border-white/5' : 'bg-zinc-50 border-zinc-250'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-white tracking-tight text-xs">{item.nama}</p>
                      <p className="text-[9px] text-carbon-450 mt-1 uppercase font-mono">{item.merk} • <span className="text-neon-orange font-bold font-mono">{item.rak}</span></p>
                      <p className="text-xs font-mono font-bold text-neon-orange mt-1">{formatRupiah(item.hargaJual)}</p>
                    </div>
                    <div className="text-right flex flex-col items-end">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                        item.stok <= item.minimalStok ? 'bg-red-500/10 text-red-400' : 'bg-neon-orange/10 text-neon-orange'
                      }`}>
                        Stok {item.stok}
                      </span>
                      <span className="text-[8px] text-carbon-450 font-semibold mt-1">ID: {item.id}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Jasa Servis grid selection */}
          <div className={`p-5 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
          }`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display font-extrabold text-sm tracking-widest text-carbon-300 uppercase">JASA BENGKEL (SERVICE OPERATIONS)</h3>
              <div className="relative w-48">
                <Search size={14} className="absolute left-2.5 top-2.5 text-carbon-450" />
                <input
                  type="text"
                  placeholder="Cari jasa..."
                  value={searchJasa}
                  onChange={(e) => setSearchJasa(e.target.value)}
                  className={`w-full pl-8 pr-3 py-1.5 rounded-md text-[10px] bg-black/20 border outline-none font-medium ${
                    isDarkMode ? 'border-white/5 text-white' : 'border-zinc-350 text-zinc-900 bg-white'
                  }`}
                />
              </div>
            </div>

            {filteredJasas.length === 0 ? (
              <p className="text-center py-6 text-xs text-carbon-500">Jasa pekerjaan tidak terdaftar dalam kamus.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[14rem] overflow-y-auto pr-1">
                {filteredJasas.map((jasa) => (
                  <div 
                    key={jasa.id}
                    onClick={() => addJasaToCart(jasa)}
                    className={`p-3 rounded-xl border border-white/5 cursor-pointer hover:neon-border-yellow transition flex justify-between items-center text-xs ${
                      isDarkMode ? 'bg-carbon-950 border-white/5' : 'bg-zinc-50 border-zinc-250'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-white tracking-tight leading-none text-xs">{jasa.nama}</p>
                      <p className="text-[10px] text-carbon-450 mt-1.5">⏱️ Estimasi: <span className="font-semibold text-neon-yellow">{jasa.estimasiWaktu} Menit</span></p>
                    </div>
                    <div className="text-right flex flex-col items-end">
                      <p className="font-mono font-bold text-xs text-neon-yellow">{formatRupiah(jasa.harga)}</p>
                      <span className="text-[8px] text-carbon-450 font-semibold mt-1 uppercase tracking-wider">{jasa.id}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Keranjang cashier, details ticket, settings of cost (Width 5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className={`p-5 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200/80 shadow-sm'
          }`}>
            <h3 className="font-display font-black text-sm tracking-wider uppercase border-b border-white/5 pb-3 mb-4 text-neon-orange flex items-center gap-2">
              🛒 KERANJANG KASIR AKTIF
            </h3>

            {/* CUSTOMER LOOKUP & PLATES */}
            <div className="space-y-3 mb-5">
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-[9px] uppercase font-bold tracking-widest text-carbon-450 mb-1">Cari Pelanggan</label>
                  <select
                    value={selectedPelangganId}
                    onChange={(e) => setSelectedPelangganId(e.target.value)}
                    className={`w-full p-2 rounded-lg text-xs bg-black/20 border transition ${
                      isDarkMode ? 'border-white/5 text-white' : 'border-zinc-350 text-zinc-900 bg-white'
                    }`}
                  >
                    <option value="">-- Pelanggan Umum / Input Manual --</option>
                    {pelanggans.map(p => (
                      <option key={p.id} value={p.id}>{p.nama} • {p.platNomor} ({p.tipeKendaraan})</option>
                    ))}
                  </select>
                </div>

                <div className="w-1/2">
                  <label className="block text-[9px] uppercase font-bold tracking-widest text-carbon-450 mb-1">Mekanik Handal</label>
                  <select
                    value={selectedMekanikId}
                    onChange={(e) => setSelectedMekanikId(e.target.value)}
                    className={`w-full p-2 rounded-lg text-xs bg-black/20 border transition ${
                      isDarkMode ? 'border-white/5 text-white' : 'border-zinc-350 text-zinc-900 bg-white'
                    }`}
                  >
                    <option value="">-- Pilih Mekanik --</option>
                    {mekaniks.map(m => (
                      <option key={m.id} value={m.id}>{m.nama}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Temporary Customer details if not found */}
              {!selectedPelangganId && (
                <div className="p-3 rounded-lg bg-black/20 border border-white/5 space-y-2">
                  <p className="text-[8px] uppercase tracking-wider font-extrabold text-neon-orange leading-none mb-1">Detail Pelanggan Manual</p>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Nama Pelanggan"
                      value={nonPelangganName}
                      onChange={(e) => setNonPelangganName(e.target.value)}
                      className={`p-1.5 text-[10px] rounded bg-black/30 border border-white/5 text-white outline-none`}
                    />
                    <input
                      type="text"
                      placeholder="Plat Nomor"
                      value={nonPelangganPlat}
                      onChange={(e) => setNonPelangganPlat(e.target.value)}
                      className={`p-1.5 text-[10px] rounded bg-black/30 border border-white/5 text-white outline-none`}
                    />
                    <input
                      type="text"
                      placeholder="Jenis Motor/Tipe"
                      value={nonPelangganTipe}
                      onChange={(e) => setNonPelangganTipe(e.target.value)}
                      className={`p-1.5 text-[10px] rounded bg-black/30 border border-white/5 text-white outline-none`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* List of checkout items (Parts) */}
            <div className="space-y-2 max-h-[14rem] overflow-y-auto no-scrollbar border-b border-white/5 pb-4 mb-4">
              {cartParts.length === 0 && cartJasas.length === 0 ? (
                <p className="text-center py-6 text-xs text-carbon-550 italic font-semibold">Keranjang masih steril. Masukkan suku cadang.</p>
              ) : (
                <>
                  {cartParts.map((item) => (
                    <div key={item.id} className="p-2 px-3 rounded-lg bg-black/25 border border-white/5 flex items-center justify-between text-xs transition">
                      <div className="flex-1 pr-2">
                        <p className="font-extrabold text-white leading-tight tracking-tight text-xs">{item.nama}</p>
                        <p className="text-[10px] text-neon-orange mt-0.5 font-mono">{formatRupiah(item.hargaJual)} / pcs</p>
                      </div>
                      <div className="flex items-center gap-3">
                        {/* +/- Controller */}
                        <div className="flex items-center bg-black/30 rounded-md border border-white/5 overflow-hidden">
                          <button 
                            onClick={() => updatePartQty(item.id, -1)}
                            className="p-1 px-2 text-carbon-400 hover:text-white transition"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="text-xs font-bold font-mono text-white px-1.5">{item.qty}</span>
                          <button 
                            onClick={() => updatePartQty(item.id, 1)}
                            className="p-1 px-2 text-carbon-400 hover:text-white transition"
                          >
                            <Plus size={11} />
                          </button>
                        </div>
                        <span className="w-18 text-right font-mono font-bold text-xs text-white">{formatRupiah(item.subtotal)}</span>
                      </div>
                    </div>
                  ))}

                  {cartJasas.map((jasa) => (
                    <div key={jasa.id} className="p-2 px-3 rounded-lg bg-black/25 border border-amber-500/10 flex items-center justify-between text-xs transition">
                      <div className="flex-1">
                        <p className="font-extrabold text-white leading-none text-xs">{jasa.nama}</p>
                        <p className="text-[9px] text-neon-yellow mt-1">Jasa Bengkel</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => removeJasaFromCart(jasa.id)}
                          className="p-1.5 text-zinc-500 hover:text-red-400 transition"
                        >
                          <Trash2 size={13} />
                        </button>
                        <span className="w-18 text-right font-mono font-bold text-xs text-neon-yellow">{formatRupiah(jasa.harga)}</span>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>

            {/* Calculations layout (Discount, tax, total cost, money validation) */}
            <div className="space-y-3 pt-2 text-xs">
              <div className="flex justify-between text-carbon-400">
                <span>Subtotal Barang & Jasa:</span>
                <span className="font-mono text-white font-bold">{formatRupiah(subtotalBeforeDiscount)}</span>
              </div>

              {/* Discount custom inputs */}
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Percent size={11} className="absolute left-2.5 top-2 text-carbon-450" />
                  <input
                    type="number"
                    placeholder="Diskon %"
                    value={diskonPercent || ''}
                    onChange={(e) => {
                      setDiskonPercent(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)));
                      setDiskonRupiah(0);
                    }}
                    className={`w-full pl-7 pr-2 py-1 text-[11px] rounded bg-black/20 border outline-none ${
                      isDarkMode ? 'border-white/5 text-white' : 'border-zinc-350 text-zinc-900 bg-white'
                    }`}
                  />
                </div>

                <div className="flex-1 relative">
                  <span className="absolute left-2.5 top-1 font-bold text-[10px] text-carbon-450">Rp</span>
                  <input
                    type="number"
                    placeholder="Diskon Rp"
                    value={diskonRupiah || ''}
                    onChange={(e) => {
                      setDiskonRupiah(Math.max(0, parseInt(e.target.value) || 0));
                      setDiskonPercent(0);
                    }}
                    className={`w-full pl-7 pr-2 py-1 text-[11px] rounded bg-black/20 border outline-none ${
                      isDarkMode ? 'border-white/5 text-white' : 'border-zinc-350 text-zinc-900 bg-white'
                    }`}
                  />
                </div>

                <div className="w-1/3 relative">
                  <span className="absolute left-2.5 top-1 font-bold text-[9px] text-carbon-450">% Tax</span>
                  <input
                    type="number"
                    placeholder="Pajak"
                    value={pajakPercent || ''}
                    onChange={(e) => setPajakPercent(Math.max(0, parseInt(e.target.value) || 0))}
                    className={`w-full pl-10 pr-2 py-1 text-[11px] rounded bg-black/20 border outline-none ${
                      isDarkMode ? 'border-white/5 text-white' : 'border-zinc-350 text-zinc-900 bg-white'
                    }`}
                  />
                </div>
              </div>

              {/* Payment methods */}
              <div className="flex gap-1.5 pt-2">
                {(['Tunai', 'Transfer QRIS', 'Debit', 'Kredit'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setMetodeBayar(mode)}
                    className={`flex-1 py-1.5 rounded text-[10px] uppercase font-bold tracking-wider transition ${
                      metodeBayar === mode 
                        ? 'bg-neon-orange text-white shadow-sm' 
                        : isDarkMode ? 'bg-carbon-950 border border-white/5 text-carbon-400 hover:text-white' : 'bg-zinc-100 border border-zinc-200 text-zinc-700 hover:bg-zinc-200'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {/* Total Bayar Big and Cash change checker */}
              <div className="p-4 rounded-xl bg-black/40 border border-white/5 text-center mt-3">
                <span className="text-[10px] font-bold text-carbon-450 uppercase tracking-widest leading-none">TOTAL AKHIR BILL</span>
                <p className="font-display font-black text-2xl text-neon-orange mt-1 tracking-tight">
                  {formatRupiah(finalTotalBayar)}
                </p>
              </div>

              {/* Input Uang cash */}
              {metodeBayar === 'Tunai' && (
                <div className="space-y-1.5">
                  <label className="block text-[9px] uppercase tracking-widest font-extrabold text-carbon-450">Input Nominal Bayar (Uang Tunai)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 font-bold text-xs text-carbon-450">Rp</span>
                    <input
                      type="number"
                      value={uangBayar || ''}
                      onChange={(e) => setUangBayar(parseInt(e.target.value) || 0)}
                      placeholder="Masukkan uang yang dibayarkan..."
                      className={`w-full pl-8 pr-4 py-2 rounded-lg text-sm bg-black/30 border transition text-neon-yellow font-mono font-bold uppercase outline-none focus:ring-1 focus:ring-neon-orange ${
                        isDarkMode ? 'border-white/5' : 'border-zinc-350 text-zinc-900 bg-white'
                      }`}
                    />
                  </div>
                  {uangBayar > 0 && (
                    <div className="flex justify-between items-center text-xs px-2 mt-1">
                      <span className="text-carbon-450 font-bold uppercase tracking-wider text-[9px]">Uang Kembali:</span>
                      <span className="font-mono font-black text-emerald-400">{formatRupiah(sisaKembali)}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Submit triggers */}
              <button
                type="button"
                onClick={handleSaveTransaction}
                className="w-full mt-4 cursor-pointer py-3.5 bg-gradient-to-r from-neon-orange to-amber-600 hover:from-neon-orange hover:to-orange-500 text-white font-extrabold text-xs rounded-xl shadow-lg tracking-widest uppercase flex items-center justify-center gap-2"
              >
                <Save size={16} />
                <span>BAYAR & CETAK NOTA</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* RECEIPT MODAL OVERLAY: Simulates dynamic physical thermal invoices */}
      {showReceiptModal && receiptModel && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-lg overflow-hidden glassmorphism border border-white/10 shadow-2xl relative">
            <button 
              onClick={() => setShowReceiptModal(false)}
              className="absolute top-4 right-4 text-carbon-400 hover:text-white transition cursor-pointer"
            >
              ✕ Close
            </button>

            <div className="p-4 border-b border-white/5 flex gap-2 justify-center items-center">
              <button 
                onClick={() => setReceiptWidth('58mm')}
                className={`px-3 py-1 text-[10px] font-bold rounded uppercase ${receiptWidth === '58mm' ? 'bg-neon-orange text-white' : 'bg-carbon-800 text-zinc-400'}`}
              >
                Notepad (58mm)
              </button>
              <button 
                onClick={() => setReceiptWidth('80mm')}
                className={`px-3 py-1 text-[10px] font-bold rounded uppercase ${receiptWidth === '80mm' ? 'bg-neon-orange text-white' : 'bg-carbon-800 text-zinc-400'}`}
              >
                Thermal (80mm)
              </button>
            </div>

            {/* Simulated Receipt paper layout */}
            <div className="p-6 bg-zinc-50 text-black max-h-[28rem] overflow-y-auto font-mono text-[11px] leading-relaxed select-text">
              <div className="text-center font-bold">
                <p className="text-base tracking-tight leading-none">*** A27 PERFORMANCE ***</p>
                <p className="text-[10px] font-medium leading-tight mt-1">{MockDatabase.getPengaturan().bengkelAlamat}</p>
                <p className="text-[10px] font-medium">Tlp: {MockDatabase.getPengaturan().bengkelTelepon}</p>
              </div>

              <div className="border-t border-dashed border-black/30 my-3"></div>

              <div className="space-y-1">
                <p>Nomer Nota: {receiptModel.id}</p>
                <p>Tanggal : {new Date(receiptModel.tanggal).toLocaleString('id-ID')}</p>
                <p>Kasir   : {receiptModel.namaKasir}</p>
                <p>Mekanik : {receiptModel.namaMekanik}</p>
                {receiptModel.platNomor && (
                  <p>Pelanggan: {receiptModel.namaPelanggan} ({receiptModel.platNomor} - {receiptModel.tipeKendaraan})</p>
                )}
              </div>

              <div className="border-t border-dashed border-black/30 my-3"></div>

              {/* Items List */}
              <div className="space-y-1.5">
                {receiptModel.spareparts.map((p, idx) => (
                  <div key={idx} className="flex justify-between items-start">
                    <div className="max-w-[70%]">
                      <p>{p.nama}</p>
                      <p className="text-[10px] text-zinc-600">{p.qty} x {formatRupiah(p.hargaJual)}</p>
                    </div>
                    <span className="font-semibold">{formatRupiah(p.subtotal)}</span>
                  </div>
                ))}

                {receiptModel.jasas.map((j, idx) => (
                  <div key={idx} className="flex justify-between items-start">
                    <div className="max-w-[70%]">
                      <p>JASA: {j.nama}</p>
                    </div>
                    <span className="font-semibold">{formatRupiah(j.harga)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-black/30 my-3"></div>

              {/* Sums */}
              <div className="space-y-1 text-right">
                <div className="flex justify-between font-semibold">
                  <span>SUBTOTAL:</span>
                  <span>{formatRupiah(receiptModel.spareparts.reduce((a,c)=>a+c.subtotal,0) + receiptModel.jasas.reduce((a,c)=>a+c.subtotal,0))}</span>
                </div>
                {receiptModel.diskonRupiah > 0 && (
                  <div className="flex justify-between text-zinc-700">
                    <span>POTONGAN DISKON:</span>
                    <span>-{formatRupiah(receiptModel.diskonRupiah)}</span>
                  </div>
                )}
                {receiptModel.pajakPercent > 0 && (
                  <div className="flex justify-between text-zinc-700">
                    <span>PAJAK %:</span>
                    <span>{receiptModel.pajakPercent}%</span>
                  </div>
                )}
                <div className="border-t border-black/25 my-1"></div>
                <div className="flex justify-between text-xs font-black">
                  <span>TOTAL BILL:</span>
                  <span>{formatRupiah(receiptModel.totalBayar)}</span>
                </div>
                <div className="flex justify-between">
                  <span>BAYAR:</span>
                  <span>{formatRupiah(receiptModel.bayar)}</span>
                </div>
                {receiptModel.metodePembayaran === 'Tunai' && (
                  <div className="flex justify-between">
                    <span>KEMBALI:</span>
                    <span>{formatRupiah(receiptModel.kembali)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[10px]">
                  <span>METODE:</span>
                  <span className="font-bold">{receiptModel.metodePembayaran}</span>
                </div>
              </div>

              <div className="border-t border-dashed border-black/30 my-3"></div>

              <div className="text-center text-[10px] leading-relaxed">
                <p>Terima kasih atas kunjungan anda !</p>
                <p className="font-bold">A27 PERFORMANCE TUNED MOTORSPORT</p>
                <p className="italic text-[9px] text-zinc-650 mt-1">Cetak nota thermal didukung via WiFi/LAN POS</p>
              </div>
            </div>

            {/* Print action buttons */}
            <div className="p-4 border-t border-white/5 bg-black/40 flex justify-end gap-2">
              <button
                onClick={() => {
                  window.print();
                  MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Print Nota', `Mencetak ulang nota ${receiptModel.id}`);
                }}
                className="px-4 py-2 cursor-pointer bg-neon-orange text-white text-xs font-bold rounded-lg hover:bg-orange-500 transition flex items-center gap-1"
              >
                <Printer size={13} />
                <span>CETAK FISIK</span>
              </button>
              <button 
                onClick={() => setShowReceiptModal(false)}
                className="px-4 py-2 cursor-pointer bg-carbon-700 text-white text-xs font-bold rounded-lg transition"
              >
                SELESAI TRX
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
