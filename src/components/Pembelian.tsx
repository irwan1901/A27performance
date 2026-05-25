/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Supplier, Sparepart, Pembelian } from '../types';
import { MockDatabase } from '../data/mockDatabase';
import { Truck, Plus, Trash2, Save, ShoppingBag, FileText, CheckCircle } from 'lucide-react';

interface PembelianProps {
  currentUser: User;
  isDarkMode: boolean;
}

export default function PembelianComponent({ currentUser, isDarkMode }: PembelianProps) {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [spareparts, setSpareparts] = useState<Sparepart[]>([]);
  const [pembelianHistory, setPembelianHistory] = useState<Pembelian[]>([]);

  // Form states
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'Lunas' | 'Hutang'>('Lunas');
  
  // Custom cart for buying spare parts
  const [purchaseCart, setPurchaseCart] = useState<Array<{ id: string; nama: string; qty: number; hargaBeli: number; subtotal: number }>>([]);
  const [activePartId, setActivePartId] = useState('');
  const [activeQty, setActiveQty] = useState(10);
  const [activeBeliCost, setActiveBeliCost] = useState(0);

  // Active viewing invoice
  const [viewInvoice, setViewInvoice] = useState<Pembelian | null>(null);

  // Toast alert
  const [alert, setAlert] = useState({ show: false, text: '' });

  useEffect(() => {
    refreshDB();
  }, []);

  const refreshDB = () => {
    setSuppliers(MockDatabase.getSupplier());
    setSpareparts(MockDatabase.getSpareparts());
    setPembelianHistory(MockDatabase.getPembelianSpares());
  };

  const triggerToast = (text: string) => {
    setAlert({ show: true, text });
    setTimeout(() => setAlert({ show: false, text: '' }), 4000);
  };

  // Synchronize base default cost when choosing a spare part
  const handlePartSelect = (id: string) => {
    setActivePartId(id);
    const item = spareparts.find(p => p.id === id);
    if (item) {
      setActiveBeliCost(item.hargaBeli);
    }
  };

  // Add parts to procurement cart
  const addToProcurementCart = () => {
    if (!activePartId) {
      triggerToast('Pilih suku cadang terlebih dahulu!');
      return;
    }

    const item = spareparts.find(p => p.id === activePartId);
    if (!item) return;

    const existingIndex = purchaseCart.findIndex(x => x.id === activePartId);
    if (existingIndex > -1) {
      const updatedCart = [...purchaseCart];
      updatedCart[existingIndex].qty += activeQty;
      updatedCart[existingIndex].subtotal = updatedCart[existingIndex].qty * activeBeliCost;
      setPurchaseCart(updatedCart);
    } else {
      setPurchaseCart([...purchaseCart, {
        id: activePartId,
        nama: item.nama,
        qty: activeQty,
        hargaBeli: activeBeliCost,
        subtotal: activeQty * activeBeliCost
      }]);
    }

    setActivePartId('');
    setActiveQty(10);
    setActiveBeliCost(0);
    triggerToast('Barang dimasukkan ke manifest pembelian.');
  };

  const removeFromCart = (idx: number) => {
    setPurchaseCart(purchaseCart.filter((_, i) => i !== idx));
  };

  const totalBill = purchaseCart.reduce((acc, item) => acc + item.subtotal, 0);

  // Save purchasing order
  const handleSavePurchase = () => {
    if (!selectedSupplierId) {
      triggerToast('Harap pilih supplier pengirim!');
      return;
    }
    if (!invoiceNo) {
      triggerToast('Harap isi nomer invoice pembelian!');
      return;
    }
    if (purchaseCart.length === 0) {
      triggerToast('Keranjang beli kosong!');
      return;
    }

    const matchedSupplier = suppliers.find(s => s.id === selectedSupplierId);
    if (!matchedSupplier) return;

    const nextId = `PMB-20260522-0${pembelianHistory.length + 1}`;

    const newPurchase: Pembelian = {
      id: nextId,
      tanggal: new Date().toISOString(),
      supplierId: selectedSupplierId,
      namaSupplier: matchedSupplier.nama,
      invoiceNo,
      items: purchaseCart,
      total: totalBill,
      statusPembayaran: paymentStatus,
      sisaHutang: paymentStatus === 'Hutang' ? totalBill : 0
    };

    // 1. Automatically increment Unit Stock Levels inside Mock database
    const storeParts = MockDatabase.getSpareparts();
    const updatedParts = storeParts.map(item => {
      const cartMatch = purchaseCart.find(x => x.id === item.id);
      if (cartMatch) {
        return {
          ...item,
          stok: item.stok + cartMatch.qty,
          hargaBeli: cartMatch.hargaBeli // Update cost price if purchased at different rates
        };
      }
      return item;
    });
    MockDatabase.setSpareparts(updatedParts);

    // 2. record Cash Outflow in Keuangan logs
    const keuanganRecords = MockDatabase.getKeuanganLogs();
    const purchaseExpense: any = {
      id: `KEU-O-${Date.now()}`,
      tanggal: new Date().toISOString(),
      tipe: 'Keluar',
      kategori: 'Operasional',
      deskripsi: `Pembelian Resuplai Stok (Supplier: ${matchedSupplier.nama}, Invoice: ${invoiceNo})`,
      jumlah: paymentStatus === 'Lunas' ? totalBill : 0, // only log actual cash out if paid
      metode: 'Bank'
    };
    MockDatabase.setKeuanganLogs([purchaseExpense, ...keuanganRecords]);

    // 3. Save purchase row
    const updatedHistory = [newPurchase, ...pembelianHistory];
    MockDatabase.setPembelianSpares(updatedHistory);

    // Audit logs
    MockDatabase.addLog(
      currentUser.id,
      currentUser.username,
      'INFO',
      'Restock Sparepart',
      `Procurement invoice ${invoiceNo} senilai ${formatRupiah(totalBill)} sukses masuk.`
    );

    // Clear form
    setSelectedSupplierId('');
    setInvoiceNo('');
    setPurchaseCart([]);
    setPaymentStatus('Lunas');
    refreshDB();
    triggerToast('Sukses! Pembelian terverifikasi & stok bertambah otomatis.');
  };

  const formatRupiah = (number: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
  };

  return (
    <div className="space-y-6">
      {/* Alert toast info */}
      {alert.show && (
        <div className="fixed bottom-6 right-6 p-4 rounded-xl shadow-lg z-50 text-xs font-bold leading-none bg-amber-500/10 text-neon-orange border border-neon-orange/25">
          {alert.text}
        </div>
      )}

      {/* Grid: Purchase Form and History ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Purchase Form inputs (Width 7) */}
        <div className={`lg:col-span-7 p-5 rounded-2xl border ${
          isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200'
        }`}>
          <h3 className="font-display font-black text-sm tracking-wider uppercase border-b border-white/5 pb-3 mb-4 text-neon-orange flex items-center gap-2">
            <Truck size={16} />
            <span>MANIFES PEMBELIAN & RESUPLAI STOK</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-[9px] uppercase tracking-wider font-extrabold text-carbon-450 mb-1">Pilih Supplier Pengirim</label>
              <select
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="w-full text-xs p-2.5 bg-black/25 border border-white/5 rounded-lg text-white"
              >
                <option value="">-- Pilih Supplier --</option>
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>{s.nama}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] uppercase tracking-wider font-extrabold text-carbon-450 mb-1">Invoice / Surat Jalan No.</label>
              <input
                type="text"
                placeholder="No: INV-A27/99818"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                className="w-full text-xs p-2.5 bg-black/25 border border-white/5 rounded-lg text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-[9px] uppercase tracking-wider font-extrabold text-carbon-450 mb-1">Status Nota Bayar</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as any)}
                className="w-full text-xs p-2.5 bg-black/25 border border-white/5 rounded-lg text-white font-bold"
              >
                <option value="Lunas">🟢 Lunas Dibayar</option>
                <option value="Hutang">🔴 Hutang Supplier</option>
              </select>
            </div>
          </div>

          {/* Quick item insertion tool */}
          <div className="p-4 rounded-xl bg-black/35 border border-white/5 mb-5 space-y-3">
            <p className="text-[9px] font-black uppercase text-neon-orange tracking-wider">📦 Muat Barang yang Dibeli</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[9px] text-carbon-450 mb-0.5 font-semibold">Pilih Suku Cadang</label>
                <select
                  value={activePartId}
                  onChange={(e) => handlePartSelect(e.target.value)}
                  className="w-full p-2 text-xs bg-black/30 border border-white/5 text-white rounded"
                >
                  <option value="">-- Cari Sparepart --</option>
                  {spareparts.map(p => (
                    <option key={p.id} value={p.id}>{p.nama} (Stok: {p.stok})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] text-carbon-450 mb-0.5 font-semibold">Jumlah (Qty)</label>
                <input
                  type="number"
                  value={activeQty}
                  onChange={(e) => setActiveQty(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full p-1.5 text-xs bg-black/30 border border-white/5 text-white font-mono rounded"
                />
              </div>

              <div>
                <label className="block text-[9px] text-carbon-450 mb-0.5 font-semibold">Harga Beli Baru</label>
                <input
                  type="number"
                  value={activeBeliCost || ''}
                  onChange={(e) => setActiveBeliCost(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full p-1.5 text-xs bg-black/30 border border-white/5 text-white font-mono rounded"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={addToProcurementCart}
              className="py-1.5 px-3 cursor-pointer text-[10px] bg-neon-orange/20 text-neon-orange border border-neon-orange/25 font-bold tracking-wider rounded uppercase hover:bg-neon-orange hover:text-white transition flex items-center gap-1"
            >
              <Plus size={11} />
              <span>MASUKKAN BARANG</span>
            </button>
          </div>

          {/* Cart Item procurement list */}
          <div className="border border-white/5 rounded-xl overflow-hidden max-h-[14rem] overflow-y-auto no-scrollbar">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/40 text-carbon-450">
                <tr>
                  <th className="p-2.5">Barang</th>
                  <th className="p-2.5 text-center">Isi (Qty)</th>
                  <th className="p-2.5 text-right">Harga Beli</th>
                  <th className="p-2.5 text-right">Subtotal</th>
                  <th className="p-2.5 text-center">Menu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {purchaseCart.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-zinc-550 italic">Keranjang belanja supplier kosong.</td>
                  </tr>
                ) : (
                  purchaseCart.map((item, idx) => (
                    <tr key={idx} className="hover:bg-white/2">
                      <td className="p-2.5 font-bold text-white">{item.nama}</td>
                      <td className="p-2.5 text-center font-mono font-bold text-neon-orange">{item.qty} pcs</td>
                      <td className="p-2.5 text-right font-mono">{formatRupiah(item.hargaBeli)}</td>
                      <td className="p-2.5 text-right font-mono font-bold text-white">{formatRupiah(item.subtotal)}</td>
                      <td className="p-2.5 text-center">
                        <button onClick={() => removeFromCart(idx)} className="p-1 text-zinc-500 hover:text-red-400 transition cursor-pointer">
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Total bill calculations */}
          {totalBill > 0 && (
            <div className="mt-5 pt-3 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center bg-black/20 p-4 rounded-xl">
              <div>
                <span className="text-[10px] text-carbon-450 uppercase font-black tracking-widest">ESTIMASI BIAYA KELUAR</span>
                <p className="font-display font-black text-xl text-neon-orange mt-0.5">{formatRupiah(totalBill)}</p>
              </div>
              <button
                onClick={handleSavePurchase}
                className="px-5 py-2.5 cursor-pointer bg-neon-orange hover:bg-orange-500 text-white font-extrabold text-xs tracking-wider rounded-lg transition-all flex items-center gap-1 shadow"
              >
                <Save size={13} />
                <span>ARSIPKAN PEMBELIAN</span>
              </button>
            </div>
          )}
        </div>

        {/* Purchase History Ledger Panel (Width 5) */}
        <div className="lg:col-span-5 space-y-5">
          <div className={`p-5 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200 shadow-sm'
          }`}>
            <h3 className="font-display font-black text-sm tracking-wider uppercase border-b border-white/5 pb-3 mb-4 text-neon-yellow flex items-center gap-2">
              <FileText size={16} />
              <span>RIWAYAT INCOMING NOTA BELI</span>
            </h3>

            <div className="space-y-3.5 max-h-[26rem] overflow-y-auto pr-1">
              {pembelianHistory.map((item, idx) => (
                <div 
                  key={idx}
                  onClick={() => setViewInvoice(item)}
                  className="p-3.5 rounded-xl bg-black/20 border border-white/5 hover:border-neon-yellow/35 cursor-pointer transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-white tracking-tight leading-none text-xs">📄 Invoice: {item.invoiceNo}</p>
                      <p className="text-[10px] text-carbon-450 mt-1 uppercase">Vendor: {item.namaSupplier}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                      item.statusPembayaran === 'Lunas' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {item.statusPembayaran}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs mt-3.5 pt-2 border-t border-white/2-0 flex-row">
                    <span className="text-[9px] text-carbon-500 font-semibold">{new Date(item.tanggal).toLocaleDateString('id-ID')}</span>
                    <span className="font-mono font-bold text-neon-yellow">{formatRupiah(item.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL INVOICE VEWER DETAIL */}
      {viewInvoice && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-lg overflow-hidden glassmorphism border border-white/10 shadow-2xl relative p-6">
            <button onClick={() => setViewInvoice(null)} className="absolute top-4 right-4 text-zinc-400 hover:text-white transition">✕</button>

            <div className="text-center">
              <span className="text-2xl">🏬</span>
              <h4 className="font-display font-black text-base text-white tracking-widest uppercase mt-2">{viewInvoice.namaSupplier}</h4>
              <p className="text-[9px] font-mono text-carbon-450">Invoice # {viewInvoice.invoiceNo}</p>
            </div>

            <div className="border-t border-dashed border-white/10 my-4"></div>

            <div className="space-y-2 text-xs leading-relaxed text-carbon-300">
              {viewInvoice.items.map((srv, idx) => (
                <div key={idx} className="flex justify-between items-start">
                  <div className="max-w-[70%]">
                    <p className="text-white font-bold">{srv.nama}</p>
                    <p className="text-[10px] text-carbon-450">{srv.qty} pcs x {formatRupiah(srv.hargaBeli)}</p>
                  </div>
                  <span className="font-semibold text-white">{formatRupiah(srv.subtotal)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-white/10 my-4"></div>

            <div className="flex justify-between font-mono font-black text-xs text-neon-yellow">
              <span>TOTAL PEMBAYARAN:</span>
              <span>{formatRupiah(viewInvoice.total)}</span>
            </div>

            <div className="mt-6 flex justify-end gap-1 text-xs">
              <button 
                onClick={() => setViewInvoice(null)}
                className="w-full py-2 bg-neon-orange hover:bg-orange-500 text-white font-extrabold rounded-lg transition text-xs"
              >
                VALIDASI INVOICE OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
