/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Sparepart, JasaServis, Pelanggan, Mekanik, Supplier } from '../types';
import { MockDatabase } from '../data/mockDatabase';
import { 
  Layers, 
  Wrench, 
  Users, 
  UserSquare2, 
  Truck, 
  PlusCircle, 
  Trash2, 
  Edit, 
  Barcode, 
  Search, 
  Download, 
  QrCode, 
  AlertTriangle,
  Mail,
  CalendarDays,
  Check,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

interface MasterProps {
  currentUser: User;
  isDarkMode: boolean;
}

type ActiveTabMaster = 'spareparts' | 'jasas' | 'pelanggans' | 'mekaniks' | 'suppliers';

export default function MasterData({ currentUser, isDarkMode }: MasterProps) {
  const [activeTab, setActiveTab] = useState<ActiveTabMaster>('spareparts');

  // Core Databases
  const [spareparts, setSpareparts] = useState<Sparepart[]>([]);
  const [jasas, setJasas] = useState<JasaServis[]>([]);
  const [pelanggans, setPelanggans] = useState<Pelanggan[]>([]);
  const [mekaniks, setMekaniks] = useState<Mekanik[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  // Search models
  const [query, setQuery] = useState('');

  // Modals Controller
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);

  // Focus Visual Barcode / QR State
  const [activeCodeShow, setActiveCodeShow] = useState<{ id: string, name: string, code: string } | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Form parameters
  const [partNama, setPartNama] = useState('');
  const [partMerk, setPartMerk] = useState('');
  const [partKategori, setPartKategori] = useState('');
  const [partSupplier, setPartSupplier] = useState('');
  const [partSatuan, setPartSatuan] = useState('Pcs');
  const [partBeli, setPartBeli] = useState(0);
  const [partJual, setPartJual] = useState(0);
  const [partStok, setPartStok] = useState(0);
  const [partMin, setPartMin] = useState(1);
  const [partRak, setPartRak] = useState('');
  const [partBarcode, setPartBarcode] = useState('');

  const [jasaNama, setJasaNama] = useState('');
  const [jasaHarga, setJasaHarga] = useState(0);
  const [jasaWaktu, setJasaWaktu] = useState(15);

  const [pelNama, setPelNama] = useState('');
  const [pelHp, setPelHp] = useState('');
  const [pelAlamat, setPelAlamat] = useState('');
  const [pelEmail, setPelEmail] = useState('');
  const [pelPlat, setPelPlat] = useState('');
  const [pelMerk, setPelMerk] = useState('');
  const [pelTipe, setPelTipe] = useState('');
  const [pelTahun, setPelTahun] = useState('');

  const [mekNama, setMekNama] = useState('');
  const [mekHp, setMekHp] = useState('');
  const [mekStatus, setMekStatus] = useState<'Aktif' | 'Nonaktif'>('Aktif');
  const [mekAbsensi, setMekAbsensi] = useState<'Hadir' | 'Izin' | 'Alpa' | 'Off'>('Hadir');
  const [mekKomisi, setMekKomisi] = useState(25);

  const [supNama, setSupNama] = useState('');
  const [supKontak, setSupKontak] = useState('');
  const [supHp, setSupHp] = useState('');
  const [supAlamat, setSupAlamat] = useState('');

  // Toast
  const [alert, setAlert] = useState({ show: false, type: '', text: '' });

  useEffect(() => {
    refreshDB();
  }, []);

  const refreshDB = () => {
    setSpareparts(MockDatabase.getSpareparts());
    setJasas(MockDatabase.getJasas());
    setPelanggans(MockDatabase.getPelanggan());
    setMekaniks(MockDatabase.getMekanik());
    setSuppliers(MockDatabase.getSupplier());
  };

  const triggerToast = (type: 'success' | 'danger', text: string) => {
    setAlert({ show: true, type, text });
    setTimeout(() => setAlert({ show: false, type: '', text: '' }), 3500);
  };

  const resetFormStates = () => {
    setEditItem(null);
    setPartNama(''); setPartMerk(''); setPartKategori(''); setPartSupplier(''); setPartSatuan('Pcs');
    setPartBeli(0); setPartJual(0); setPartStok(0); setPartMin(1); setPartRak(''); setPartBarcode('');
    setJasaNama(''); setJasaHarga(0); setJasaWaktu(15);
    setPelNama(''); setPelHp(''); setPelAlamat(''); setPelEmail(''); setPelPlat(''); setPelMerk(''); setPelTipe(''); setPelTahun('');
    setMekNama(''); setMekHp(''); setMekStatus('Aktif'); setMekAbsensi('Hadir'); setMekKomisi(25);
    setSupNama(''); setSupKontak(''); setSupHp(''); setSupAlamat('');
  };

  // Open Add logic
  const handleOpenAdd = () => {
    resetFormStates();
    setShowModal(true);
  };

  // Open Edit logic
  const handleOpenEdit = (item: any) => {
    setEditItem(item);
    if (activeTab === 'spareparts') {
      const p = item as Sparepart;
      setPartNama(p.nama); setPartMerk(p.merk); setPartKategori(p.kategori); setPartSupplier(p.supplier); setPartSatuan(p.satuan);
      setPartBeli(p.hargaBeli); setPartJual(p.hargaJual); setPartStok(p.stok); setPartMin(p.minimalStok); setPartRak(p.rak); setPartBarcode(p.barcode);
    } else if (activeTab === 'jasas') {
      const j = item as JasaServis;
      setJasaNama(j.nama); setJasaHarga(j.harga); setJasaWaktu(j.estimasiWaktu);
    } else if (activeTab === 'pelanggans') {
      const plg = item as Pelanggan;
      setPelNama(plg.nama); setPelHp(plg.hp); setPelAlamat(plg.alamat); setPelEmail(plg.email); setPelPlat(plg.platNomor); setPelMerk(plg.merkKendaraan); setPelTipe(plg.tipeKendaraan); setPelTahun(plg.tahun);
    } else if (activeTab === 'mekaniks') {
      const m = item as Mekanik;
      setMekNama(m.nama); setMekHp(m.hp); setMekStatus(m.status); setMekAbsensi(m.absensi); setMekKomisi(m.komisiPersen);
    } else if (activeTab === 'suppliers') {
      const s = item as Supplier;
      setSupNama(s.nama); setSupKontak(s.kontak); setSupHp(s.telepon); setSupAlamat(s.alamat);
    }
    setShowModal(true);
  };

  // Handle Form Submission CRUD
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === 'spareparts') {
      const currentList = MockDatabase.getSpareparts();
      if (editItem) {
        // Edit Mode
        const updated = currentList.map(item => {
          if (item.id === editItem.id) {
            return {
              ...item,
              nama: partNama, merk: partMerk, kategori: partKategori, supplier: partSupplier, satuan: partSatuan,
              hargaBeli: partBeli, hargaJual: partJual, stok: partStok, minimalStok: partMin, rak: partRak, barcode: partBarcode || item.barcode
            };
          }
          return item;
        });
        MockDatabase.setSpareparts(updated);
        MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Edit Sparepart', `Mengubah info barang ${editItem.id} (${partNama})`);
        triggerToast('success', 'Info Sparepart berhasil dimodifikasi!');
      } else {
        // Create Mode
        const nextId = `PRD-00${currentList.length + 1}`;
        const newPart: Sparepart = {
          id: nextId,
          barcode: partBarcode || `899${nextId.replace('PRD-', '522')}`,
          nama: partNama, merk: partMerk, kategori: partKategori, supplier: partSupplier, satuan: partSatuan,
          hargaBeli: partBeli, hargaJual: partJual, stok: partStok, minimalStok: partMin, rak: partRak
        };
        MockDatabase.setSpareparts([...currentList, newPart]);
        MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Tambah Sparepart', `Registrasi produk baru ${partNama}`);
        triggerToast('success', 'Sparepart baru sukses didaftarkan.');
      }
    }

    else if (activeTab === 'jasas') {
      const currentList = MockDatabase.getJasas();
      if (editItem) {
        const updated = currentList.map(j => {
          if (j.id === editItem.id) {
            return { ...j, nama: jasaNama, harga: jasaHarga, estimasiWaktu: jasaWaktu };
          }
          return j;
        });
        MockDatabase.setJasas(updated);
        MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Edit Jasa', `Modifikasi pekerjaan jasa ${editItem.id}`);
        triggerToast('success', 'Jasa Servis berhasil diperbarui.');
      } else {
        const nextId = `JSA-00${currentList.length + 1}`;
        const newJ: JasaServis = { id: nextId, nama: jasaNama, harga: jasaHarga, estimasiWaktu: jasaWaktu };
        MockDatabase.setJasas([...currentList, newJ]);
        MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Tambah Jasa', `Registrasi Jasa Servis: ${jasaNama}`);
        triggerToast('success', 'Jasa Servis baru berhasil ditambahkan.');
      }
    }

    else if (activeTab === 'pelanggans') {
      const currentList = MockDatabase.getPelanggan();
      if (editItem) {
        const updated = currentList.map(plg => {
          if (plg.id === editItem.id) {
            return {
              ...plg,
              nama: pelNama, hp: pelHp, alamat: pelAlamat, email: pelEmail,
              platNomor: pelPlat, merkKendaraan: pelMerk, tipeKendaraan: pelTipe, tahun: pelTahun
            };
          }
          return plg;
        });
        MockDatabase.setPelanggan(updated);
        MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Edit Pelanggan', `Update identitas pelanggan ${editItem.id}`);
        triggerToast('success', 'Profil pelanggan diperbarui.');
      } else {
        const nextId = `PLG-00${currentList.length + 1}`;
        const newP: Pelanggan = {
          id: nextId, nama: pelNama, hp: pelHp, alamat: pelAlamat, email: pelEmail,
          platNomor: pelPlat, merkKendaraan: pelMerk, tipeKendaraan: pelTipe, tahun: pelTahun
        };
        MockDatabase.setPelanggan([...currentList, newP]);
        MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Tambah Pelanggan', `Mendaftarkan member pelanggan baru: ${pelNama}`);
        triggerToast('success', 'Pelanggan baru sukses bermitra.');
      }
    }

    else if (activeTab === 'mekaniks') {
      const currentList = MockDatabase.getMekanik();
      if (editItem) {
        const updated = currentList.map(m => {
          if (m.id === editItem.id) {
            return { ...m, nama: mekNama, hp: mekHp, status: mekStatus, absensi: mekAbsensi, komisiPersen: mekKomisi };
          }
          return m;
        });
        MockDatabase.setMekanik(updated);
        MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Edit Mekanik', `Ubah profil teknisi mekanik ${editItem.id}`);
        triggerToast('success', 'Komisi & status mekanik tersimpan.');
      } else {
        const nextId = `MEK-0${currentList.length + 1}`;
        const newM: Mekanik = { id: nextId, nama: mekNama, hp: mekHp, status: mekStatus, absensi: mekAbsensi, komisiPersen: mekKomisi, totalKomisi: 0 };
        MockDatabase.setMekanik([...currentList, newM]);
        MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Tambah Mekanik', `Merekrut mekanik anyar ${mekNama}`);
        triggerToast('success', 'Mekanik baru terinput aktif.');
      }
    }

    else if (activeTab === 'suppliers') {
      const currentList = MockDatabase.getSupplier();
      if (editItem) {
        const updated = currentList.map(s => {
          if (s.id === editItem.id) {
            return { ...s, nama: supNama, kontak: supKontak, telepon: supHp, alamat: supAlamat };
          }
          return s;
        });
        MockDatabase.setSupplier(updated);
        MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Edit Supplier', `Edit vendor partner ${editItem.id}`);
        triggerToast('success', 'Distribusi supplier divalidasi.');
      } else {
        const nextId = `SPL-00${currentList.length + 1}`;
        const newS: Supplier = { id: nextId, nama: supNama, kontak: supKontak, telepon: supHp, alamat: supAlamat };
        MockDatabase.setSupplier([...currentList, newS]);
        MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Tambah Supplier', `Registrasi kontak supplier baru ${supNama}`);
        triggerToast('success', 'Supplier baru berhasil diarsip.');
      }
    }

    setShowModal(false);
    resetFormStates();
    refreshDB();
  };

  // Delete CRUD helper
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleDeleteItem = (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDeleteItem = () => {
    if (!deleteConfirmId) return;

    if (activeTab === 'spareparts') {
      const remains = spareparts.filter(x => x.id !== deleteConfirmId);
      MockDatabase.setSpareparts(remains);
      triggerToast('success', 'Sparepart terhapus dari log.');
    } else if (activeTab === 'jasas') {
      const remains = jasas.filter(x => x.id !== deleteConfirmId);
      MockDatabase.setJasas(remains);
      triggerToast('success', 'Tipe Jasa Terhapus.');
    } else if (activeTab === 'pelanggans') {
      const remains = pelanggans.filter(x => x.id !== deleteConfirmId);
      MockDatabase.setPelanggan(remains);
      triggerToast('success', 'Arsip pelanggan dibuang.');
    } else if (activeTab === 'mekaniks') {
      const remains = mekaniks.filter(x => x.id !== deleteConfirmId);
      MockDatabase.setMekanik(remains);
      triggerToast('success', 'Mekanik tereliminasi.');
    } else if (activeTab === 'suppliers') {
      const remains = suppliers.filter(x => x.id !== deleteConfirmId);
      MockDatabase.setSupplier(remains);
      triggerToast('success', 'Vendor Supplier dihapus.');
    }
    
    refreshDB();
    setDeleteConfirmId(null);
  };

  // CSV Exporter logic simulation
  const handleExportCSV = () => {
    let rows: any[] = [];
    let headers = '';
    let filename = '';

    if (activeTab === 'spareparts') {
      headers = 'ID,Barcode,Nama,Merk,Kategori,Satuan,HargaBeli,HargaJual,Stok,Rak\n';
      rows = spareparts;
      filename = 'A27_Spareparts_Stock.csv';
    } else if (activeTab === 'pelanggans') {
      headers = 'ID,Nama,HP,Alamat,PlatNomor,MerkKendaraan,TipeKendaraan\n';
      rows = pelanggans;
      filename = 'A27_Pelanggan_Member.csv';
    } else {
      headers = 'ID,DetailInfo\n';
      rows = jasas;
      filename = 'A27_Exported_Book.csv';
    }

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers 
      + rows.map(r => Object.values(r).join(',')).join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Export CSV', `Mengekspor data tab ${activeTab} ke Excel/CSV`);
    triggerToast('success', `Sukses! File "${filename}" berhasil diekspor.`);
  };

  // Search filter
  const getFilteredItems = () => {
    switch (activeTab) {
      case 'spareparts':
        return spareparts.filter(item => 
          item.nama.toLowerCase().includes(query.toLowerCase()) || 
          item.kategori.toLowerCase().includes(query.toLowerCase()) ||
          item.id.toLowerCase().includes(query.toLowerCase())
        );
      case 'jasas':
        return jasas.filter(item => 
          item.nama.toLowerCase().includes(query.toLowerCase())
        );
      case 'pelanggans':
        return pelanggans.filter(item => 
          item.nama.toLowerCase().includes(query.toLowerCase()) ||
          item.platNomor.toLowerCase().includes(query.toLowerCase()) ||
          item.tipeKendaraan.toLowerCase().includes(query.toLowerCase())
        );
      case 'mekaniks':
        return mekaniks.filter(item => 
          item.nama.toLowerCase().includes(query.toLowerCase())
        );
      case 'suppliers':
        return suppliers.filter(item => 
          item.nama.toLowerCase().includes(query.toLowerCase()) ||
          item.kontak.toLowerCase().includes(query.toLowerCase())
        );
      default:
        return [];
    }
  };

  const currentItems = getFilteredItems();
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedItems = currentItems.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(currentItems.length / itemsPerPage);

  const formatRupiah = (number: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert banner */}
      {alert.show && (
        <div className={`fixed bottom-6 right-6 p-4 rounded-xl shadow-lg z-50 text-xs font-bold leading-none flex items-center gap-3 border ${
          alert.type === 'success' 
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' 
            : 'bg-red-500/10 text-red-500 border-red-500/25'
        }`}>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          {alert.text}
        </div>
      )}

      {/* Nav Row for Database Tabs selector */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-carbon-900 border border-white/5 rounded-2xl p-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setActiveTab('spareparts'); setQuery(''); setCurrentPage(1); }}
            className={`py-2 px-4 text-xs font-bold rounded-lg uppercase tracking-wider transition duration-150 flex items-center gap-2 ${
              activeTab === 'spareparts' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-carbon-800'
            }`}
          >
            <Layers size={13} />
            <span>Sparepart Stock</span>
          </button>
          
          <button
            onClick={() => { setActiveTab('jasas'); setQuery(''); setCurrentPage(1); }}
            className={`py-2 px-4 text-xs font-bold rounded-lg uppercase tracking-wider transition duration-150 flex items-center gap-2 ${
              activeTab === 'jasas' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-carbon-800'
            }`}
          >
            <Wrench size={13} />
            <span>Jasa Servis</span>
          </button>

          <button
            onClick={() => { setActiveTab('pelanggans'); setQuery(''); setCurrentPage(1); }}
            className={`py-2 px-4 text-xs font-bold rounded-lg uppercase tracking-wider transition duration-150 flex items-center gap-2 ${
              activeTab === 'pelanggans' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-carbon-800'
            }`}
          >
            <Users size={13} />
            <span>Pelanggan</span>
          </button>

          <button
            onClick={() => { setActiveTab('mekaniks'); setQuery(''); setCurrentPage(1); }}
            className={`py-2 px-4 text-xs font-bold rounded-lg uppercase tracking-wider transition duration-150 flex items-center gap-2 ${
              activeTab === 'mekaniks' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-carbon-800'
            }`}
          >
            <UserSquare2 size={13} />
            <span>Mekanik ABSEN</span>
          </button>

          <button
            onClick={() => { setActiveTab('suppliers'); setQuery(''); setCurrentPage(1); }}
            className={`py-2 px-4 text-xs font-bold rounded-lg uppercase tracking-wider transition duration-150 flex items-center gap-2 ${
              activeTab === 'suppliers' ? 'bg-neon-orange text-white' : 'text-zinc-400 hover:text-white hover:bg-carbon-800'
            }`}
          >
            <Truck size={13} />
            <span>Supplier</span>
          </button>
        </div>

        {/* Global actions: Add and Exporter */}
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="p-2.5 cursor-pointer bg-carbon-800 border border-white/5 hover:border-zinc-500 rounded-lg text-white font-bold transition flex items-center gap-1 text-xs"
          >
            <Download size={14} />
            <span className="hidden sm:inline">EXCEL CSV</span>
          </button>
          
          <button
            onClick={handleOpenAdd}
            className="p-2.5 cursor-pointer bg-neon-orange hover:bg-orange-500 text-white font-bold rounded-lg transition flex items-center gap-1.5 text-xs"
          >
            <PlusCircle size={14} />
            <span>BUAT BARU</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3 text-carbon-450" size={16} />
        <input
          type="text"
          placeholder={`Cari data dalam database tabel ${activeTab}...`}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setCurrentPage(1); }}
          className={`w-full pl-11 pr-4 py-3 text-xs bg-carbon-900 border rounded-2xl outline-none font-medium ${
            isDarkMode ? 'border-white/5 text-white' : 'border-zinc-300 text-zinc-900 bg-white shadow-sm'
          }`}
        />
      </div>

      {/* MAIN DATA TABLES AREA */}
      <div className={`border rounded-2xl overflow-hidden ${
        isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-250 shadow-sm'
      }`}>
        <div className="overflow-x-auto">
          {activeTab === 'spareparts' && (
            <table className="w-full text-left font-sans text-sm">
              <thead>
                <tr className="bg-carbon-950/40 text-[10px] font-extrabold uppercase tracking-widest border-b border-white/5 text-carbon-400">
                  <th className="p-4">SKU ID</th>
                  <th className="p-4">Nama Suku Cadang</th>
                  <th className="p-4 text-center">Rak</th>
                  <th className="p-4 text-right">Harga Beli</th>
                  <th className="p-4 text-right">Harga Jual</th>
                  <th className="p-4 text-center">Stok</th>
                  <th className="p-4 text-center">Bar/QR</th>
                  <th className="p-4 text-center">Menu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedItems.map((part: Sparepart, idx) => (
                  <tr key={idx} className="hover:bg-white/2 transition">
                    <td className="p-4 font-mono font-bold text-xs text-carbon-450">{part.id}</td>
                    <td className="p-4">
                      <p className="font-extrabold text-white leading-none">{part.nama}</p>
                      <p className="text-[10px] text-zinc-500 font-semibold mt-1">Merk: {part.merk} • Kategori: {part.kategori}</p>
                    </td>
                    <td className="p-4 text-center font-mono font-bold text-neon-orange text-xs">{part.rak}</td>
                    <td className="p-4 text-right font-mono text-xs">{formatRupiah(part.hargaBeli)}</td>
                    <td className="p-4 text-right font-mono text-neon-yellow font-bold text-xs">{formatRupiah(part.hargaJual)}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        part.stok <= part.minimalStok ? 'bg-red-500/15 text-red-400 border border-red-500/25' : 'bg-neon-orange/15 text-neon-orange border border-neon-orange/20'
                      }`}>
                        {part.stok} {part.satuan}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex gap-1 justify-center">
                        <button 
                          onClick={() => setActiveCodeShow({ id: part.id, name: part.nama, code: part.barcode })}
                          className="p-1 px-1.5 rounded bg-black/45 border border-white/5 hover:border-neon-orange/35 text-carbon-350 hover:text-white cursor-pointer"
                        >
                          <Barcode size={13} />
                        </button>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <button onClick={() => handleOpenEdit(part)} className="p-1.5 rounded bg-amber-500/10 border border-amber-500/15 text-amber-500 hover:bg-amber-500 hover:text-white transition cursor-pointer">
                          <Edit size={12} />
                        </button>
                        <button onClick={() => handleDeleteItem(part.id)} className="p-1.5 rounded bg-red-500/10 border border-red-500/15 text-red-550 hover:bg-red-550 hover:text-white transition cursor-pointer">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'jasas' && (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-carbon-950/40 text-[10px] font-extrabold uppercase tracking-widest border-b border-white/5 text-carbon-450">
                  <th className="p-4">Jasa Code</th>
                  <th className="p-4">Uraian Nama Pekerjaan</th>
                  <th className="p-4 text-right">Tarif Jasa Bengkel</th>
                  <th className="p-4 text-center">Estimasi Alokasi Waktu</th>
                  <th className="p-4 text-center">Aksi Menu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedItems.map((j: JasaServis, idx) => (
                  <tr key={idx} className="hover:bg-white/2 transition">
                    <td className="p-4 font-mono font-bold text-xs text-carbon-400">{j.id}</td>
                    <td className="p-4 font-extrabold text-white">{j.nama}</td>
                    <td className="p-4 text-right font-mono font-bold text-neon-yellow text-xs">{formatRupiah(j.harga)}</td>
                    <td className="p-4 text-center font-mono font-medium text-xs">⏱️ {j.estimasiWaktu} Menit</td>
                    <td className="p-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <button onClick={() => handleOpenEdit(j)} className="p-1.5 rounded bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white transition cursor-pointer">
                          <Edit size={12} />
                        </button>
                        <button onClick={() => handleDeleteItem(j.id)} className="p-1.5 rounded bg-red-500/10 text-red-550 hover:bg-red-550 hover:text-white transition cursor-pointer">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'pelanggans' && (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-carbon-950/40 text-[10px] font-extrabold uppercase tracking-widest border-b border-white/5 text-carbon-450">
                  <th className="p-4">Reg ID</th>
                  <th className="p-4">Nama Pelanggan</th>
                  <th className="p-4">Kontak Telepon</th>
                  <th className="p-4">Alamat Domisili</th>
                  <th className="p-4 text-center">Nomor Plat Plat</th>
                  <th className="p-4">Spesifikasi Motor</th>
                  <th className="p-4 text-center">Reminder Oli</th>
                  <th className="p-4 text-center">Menu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedItems.map((plg: Pelanggan, idx) => (
                  <tr key={idx} className="hover:bg-white/2 transition">
                    <td className="p-4 font-mono font-bold text-xs text-carbon-400">{plg.id}</td>
                    <td className="p-4 font-extrabold text-white">{plg.nama}</td>
                    <td className="p-4 font-mono text-xs">{plg.hp}</td>
                    <td className="p-4 text-xs italic text-carbon-450">{plg.alamat}</td>
                    <td className="p-4 text-center">
                      <span className="px-2.5 py-1 rounded font-mono font-bold bg-black text-neon-orange border border-neon-orange/20 text-xs">
                        {plg.platNomor}
                      </span>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-xs">{plg.tipeKendaraan}</p>
                      <p className="text-[10px] text-zinc-500">{plg.merkKendaraan} ({plg.tahun})</p>
                    </td>
                    <td className="p-4 text-center">
                      <a 
                        href={`https://wa.me/${plg.hp.replace('+', '').trim()}?text=Halo%20Kak%20${encodeURIComponent(plg.nama)},%20saatnya%20ganti%20oli%20berkala%20untuk%20motor%2520${encodeURIComponent(plg.tipeKendaraan)}%20di%20A27%20PERFORMANCE!`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 p-1 px-2 text-[10px] bg-emerald-500/10 border border-emerald-500/15 text-emerald-400 rounded hover:bg-emerald-555 hover:text-white transition cursor-pointer"
                      >
                        <CalendarDays size={11} />
                        <span>Kirim WA</span>
                      </a>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <button onClick={() => handleOpenEdit(plg)} className="p-1.5 rounded bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white transition cursor-pointer">
                          <Edit size={12} />
                        </button>
                        <button onClick={() => handleDeleteItem(plg.id)} className="p-1.5 rounded bg-red-500/10 text-red-550 hover:bg-red-550 hover:text-white transition cursor-pointer">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'mekaniks' && (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-carbon-950/40 text-[10px] font-extrabold uppercase tracking-widest border-b border-white/5 text-carbon-450">
                  <th className="p-4">Tech ID</th>
                  <th className="p-4">Nama Mekanik</th>
                  <th className="p-4">Telepon HP</th>
                  <th className="p-4 text-center font-bold">Kehadiran Absensi</th>
                  <th className="p-4 text-center">Komisi %</th>
                  <th className="p-4 text-right">Tumpukan Komisi Hari Ini</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedItems.map((m: Mekanik, idx) => (
                  <tr key={idx} className="hover:bg-white/2 transition">
                    <td className="p-4 font-mono font-bold text-xs text-carbon-450">{m.id}</td>
                    <td className="p-4 font-black text-white">{m.nama}</td>
                    <td className="p-4 font-mono text-xs">{m.hp}</td>
                    <td className="p-4 text-center">
                      <select
                        value={m.absensi}
                        onChange={(e) => {
                          const val = e.target.value as any;
                          const currentMech = MockDatabase.getMekanik();
                          const updated = currentMech.map(item => item.id === m.id ? { ...item, absensi: val } : item);
                          MockDatabase.setMekanik(updated);
                          refreshDB();
                          triggerToast('success', `Absen ${m.nama} diubah ke: ${val}`);
                        }}
                        className="text-xs p-1 rounded bg-black/40 border border-white/5 text-white"
                      >
                        <option value="Hadir">🟢 Hadir</option>
                        <option value="Izin">🟡 Izin</option>
                        <option value="Alpa">🔴 Alpa</option>
                        <option value="Off">⚪ Off</option>
                      </select>
                    </td>
                    <td className="p-4 text-center font-mono font-extrabold text-neon-yellow text-xs">{m.komisiPersen}%</td>
                    <td className="p-4 text-right font-mono font-extrabold text-emerald-400 text-xs">{formatRupiah(m.totalKomisi)}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${m.status === 'Aktif' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' : 'bg-red-500/10 text-red-400 border border-red-500/15'}`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <button onClick={() => handleOpenEdit(m)} className="p-1.5 rounded bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white transition cursor-pointer">
                          <Edit size={12} />
                        </button>
                        <button onClick={() => handleDeleteItem(m.id)} className="p-1.5 rounded bg-red-500/10 text-red-550 hover:bg-red-550 hover:text-white transition cursor-pointer">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'suppliers' && (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-carbon-950/40 text-[10px] font-extrabold uppercase tracking-widest border-b border-white/5 text-carbon-450">
                  <th className="p-4">Spl ID</th>
                  <th className="p-4">Syarikat Supplier</th>
                  <th className="p-4">Kontak PIC</th>
                  <th className="p-4">Telepon Telepon</th>
                  <th className="p-4">Lokasi Pabrikan/Gudang</th>
                  <th className="p-4 text-center">Aksi Menu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedItems.map((s: Supplier, idx) => (
                  <tr key={idx} className="hover:bg-white/2 transition">
                    <td className="p-4 font-mono font-bold text-xs text-carbon-450">{s.id}</td>
                    <td className="p-4 font-extrabold text-white">{s.nama}</td>
                    <td className="p-4 text-xs font-semibold">{s.kontak}</td>
                    <td className="p-4 font-mono text-xs">{s.telepon}</td>
                    <td className="p-4 text-xs font-medium text-carbon-400">{s.alamat}</td>
                    <td className="p-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <button onClick={() => handleOpenEdit(s)} className="p-1.5 rounded bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white transition cursor-pointer">
                          <Edit size={12} />
                        </button>
                        <button onClick={() => handleDeleteItem(s.id)} className="p-1.5 rounded bg-red-500/10 text-red-550 hover:bg-red-550 hover:text-white transition cursor-pointer">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Global Tab Pagination controls */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-white/5 flex justify-between items-center bg-black/10">
            <span className="text-[10px] font-bold text-carbon-450 uppercase tracking-widest">Halaman {currentPage} dari {totalPages}</span>
            <div className="flex gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="px-2.5 py-1 rounded bg-carbon-800 disabled:opacity-45 text-white font-semibold text-xs border"
              >
                Kembali
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="px-2.5 py-1 rounded bg-carbon-800 disabled:opacity-45 text-white font-semibold text-xs border"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CORE FORM MODALS (Handle dynamic adding and editing with strict validation checks) */}
      {showModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 overflow-hidden shadow-2xl glassmorphism">
            
            {/* Modal Head */}
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-neon-orange/20 to-transparent flex justify-between items-center text-white">
              <h3 className="font-display font-black text-sm uppercase tracking-wider">
                {editItem ? `📝 EDIT DATA ${activeTab.toUpperCase()}` : `➕ BARU-TAMBAH DATA ${activeTab.toUpperCase()}`}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[30rem] overflow-y-auto">
              
              {/* SPAREPART FORM PANEL */}
              {activeTab === 'spareparts' && (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Nama Suku Cadang (Sparepart)</label>
                    <input type="text" required value={partNama} onChange={(e) => setPartNama(e.target.value)} placeholder="Contoh: CDI Juken 5 BRT Racing Dual Band" className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Merk/Brand</label>
                      <input type="text" required value={partMerk} onChange={(e) => setPartMerk(e.target.value)} placeholder="BRT" className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Kategori Part</label>
                      <input type="text" required value={partKategori} onChange={(e) => setPartKategori(e.target.value)} placeholder="Kelistrikan" className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Harga Pokok (Beli)</label>
                      <input type="number" required value={partBeli || ''} onChange={(e) => setPartBeli(parseInt(e.target.value) || 0)} className="w-full p-2 bg-black/20 border text-white rounded-lg font-mono" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Harga Jual Bengkel</label>
                      <input type="number" required value={partJual || ''} onChange={(e) => setPartJual(parseInt(e.target.value) || 0)} className="w-full p-2 bg-black/20 border text-white rounded-lg font-mono text-neon-yellow font-bold" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Stok Aktif</label>
                      <input type="number" required value={partStok || ''} onChange={(e) => setPartStok(parseInt(e.target.value) || 0)} className="w-full p-2 bg-black/20 border text-white rounded-lg font-mono" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Min. Stok</label>
                      <input type="number" required value={partMin || ''} onChange={(e) => setPartMin(parseInt(e.target.value) || 0)} className="w-full p-2 bg-black/20 border text-white rounded-lg font-mono" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Rak Penyimpanan</label>
                      <input type="text" required value={partRak} onChange={(e) => setPartRak(e.target.value)} placeholder="A-1" className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Supplier Produsen</label>
                      <input type="text" value={partSupplier} onChange={(e) => setPartSupplier(e.target.value)} placeholder="Mega Motor" className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Custom Barcode (Optional)</label>
                      <input type="text" value={partBarcode} onChange={(e) => setPartBarcode(e.target.value)} placeholder="Scan / Ketik" className="w-full p-2 bg-black/20 border text-white rounded-lg font-mono" />
                    </div>
                  </div>
                </div>
              )}

              {/* JASA FORM PANEL */}
              {activeTab === 'jasas' && (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Nama Jasa Servis</label>
                    <input type="text" required value={jasaNama} onChange={(e) => setJasaNama(e.target.value)} placeholder="Contoh: Korter Cylinder Block Custom Tuning" className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Biaya / Tarif Jasa (IDR)</label>
                      <input type="number" required value={jasaHarga || ''} onChange={(e) => setJasaHarga(parseInt(e.target.value) || 0)} className="w-full p-2 bg-black/20 border text-white rounded-lg font-mono" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Estimasi Waktu (Menit)</label>
                      <input type="number" required value={jasaWaktu || ''} onChange={(e) => setJasaWaktu(parseInt(e.target.value) || 15)} className="w-full p-2 bg-black/20 border text-white rounded-lg font-mono" />
                    </div>
                  </div>
                </div>
              )}

              {/* PELANGGAN FORM PANEL */}
              {activeTab === 'pelanggans' && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Nama Pelanggan Resmi</label>
                      <input type="text" required value={pelNama} onChange={(e) => setPelNama(e.target.value)} placeholder="Ahmad Wijaya" className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">No Telepon HP / WA</label>
                      <input type="text" required value={pelHp} onChange={(e) => setPelHp(e.target.value)} placeholder="628123..." className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Plat Nomor Kendaraan</label>
                      <input type="text" required value={pelPlat} onChange={(e) => setPelPlat(e.target.value)} placeholder="AD 27 OP" className="w-full p-2 bg-black/20 border text-white rounded-lg font-mono uppercase font-bold" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Email Pelanggan</label>
                      <input type="email" value={pelEmail} onChange={(e) => setPelEmail(e.target.value)} placeholder="ahmad@gmail.com" className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Merk Motor</label>
                      <input type="text" required value={pelMerk} onChange={(e) => setPelMerk(e.target.value)} placeholder="Honda" className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Tipe Motor</label>
                      <input type="text" required value={pelTipe} onChange={(e) => setPelTipe(e.target.value)} placeholder="Vario 150 Dual Juken" className="w-full p-2 bg-black/20 border text-white rounded-lg font-semibold" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Tahun Keluar</label>
                      <input type="text" value={pelTahun} onChange={(e) => setPelTahun(e.target.value)} placeholder="2021" className="w-full p-2 bg-black/20 border text-white rounded-lg font-mono" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Alamat Tinggal</label>
                    <textarea value={pelAlamat} onChange={(e) => setPelAlamat(e.target.value)} placeholder="Kecamatan Kartasura, Sukoharjo..." rows={2} className="w-full p-2 bg-black/20 border text-white rounded-lg resize-none" />
                  </div>
                </div>
              )}

              {/* MEKANIK FORM PANEL */}
              {activeTab === 'mekaniks' && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Nama Lengkap Mekanik</label>
                      <input type="text" required value={mekNama} onChange={(e) => setMekNama(e.target.value)} placeholder="Supriatna Kopling" className="w-full p-2 bg-black/20 border text-white rounded-lg font-bold" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Nomer HP Aktif</label>
                      <input type="text" required value={mekHp} onChange={(e) => setMekHp(e.target.value)} placeholder="085112..." className="w-full p-2 bg-black/20 border text-white rounded-lg font-mono" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Default Komisi %</label>
                      <input type="number" required value={mekKomisi || ''} onChange={(e) => setMekKomisi(parseInt(e.target.value) || 25)} className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Status Pekerja</label>
                      <select value={mekStatus} onChange={(e) => setMekStatus(e.target.value as any)} className="w-full p-2 bg-black/25 border text-white rounded-lg">
                        <option value="Aktif">Aktif Bekerja</option>
                        <option value="Nonaktif">Non-Aktif (Sack)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Presensi Absen</label>
                      <select value={mekAbsensi} onChange={(e) => setMekAbsensi(e.target.value as any)} className="w-full p-2 bg-black/25 border text-white rounded-lg">
                        <option value="Hadir">Hadir</option>
                        <option value="Izin">Izin</option>
                        <option value="Alpa">Alpa</option>
                        <option value="Off">Libur / Off</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* SUPPLIER FORM PANEL */}
              {activeTab === 'suppliers' && (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Nama Syarikat / Usaha Supplier</label>
                    <input type="text" required value={supNama} onChange={(e) => setSupNama(e.target.value)} placeholder="CV Champion Racing Exhaust" className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Kontak PIC Sales</label>
                      <input type="text" required value={supKontak} onChange={(e) => setSupKontak(e.target.value)} placeholder="Bapak Robby Juergen" className="w-full p-2 bg-black/20 border text-white rounded-lg" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Nomer Telepon Gudang</label>
                      <input type="text" required value={supHp} onChange={(e) => setSupHp(e.target.value)} placeholder="021-..." className="w-full p-2 bg-black/20 border text-white rounded-lg font-mono" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold tracking-wider mb-1 block">Alamat Gudang / Kantor</label>
                    <textarea value={supAlamat} onChange={(e) => setSupAlamat(e.target.value)} placeholder="Sentul industrial park block C9..." rows={2} className="w-full p-2 bg-black/20 border text-white rounded-lg resize-none" />
                  </div>
                </div>
              )}

              {/* Modal footer controls */}
              <div className="pt-4 border-t border-white/5 flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-carbon-800 text-white font-bold rounded-lg hover:bg-carbon-700 transition cursor-pointer"
                >
                  BATAL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 cursor-pointer bg-neon-orange hover:bg-orange-500 text-white font-extrabold rounded-lg transition"
                >
                  SIMPAN RECORD
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OVERLAY VIEWER BARCODE / QR GENERATOR */}
      {activeCodeShow && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl glassmorphism border border-white/10 overflow-hidden shadow-2xl relative text-center text-white">
            <button onClick={() => setActiveCodeShow(null)} className="absolute top-4 right-4 text-carbon-450 hover:text-white transition cursor-pointer">✕</button>

            <div className="p-6 space-y-6">
              <div>
                <span className="text-[9px] uppercase font-bold tracking-wider bg-neon-orange/20 text-neon-orange px-2 py-0.5 rounded leading-none">
                  A27 AUTO-GENERATOR
                </span>
                <h4 className="font-display font-black text-sm tracking-tight text-white mt-2 leading-tight">{activeCodeShow.name}</h4>
                <p className="text-[10px] text-carbon-450 font-mono mt-1">ID: {activeCodeShow.id}</p>
              </div>

              {/* Barcode representation */}
              <div className="bg-white p-5 rounded-xl border border-white/5 max-w-xs mx-auto text-black">
                <div className="flex flex-col items-center justify-center space-y-2">
                  <span className="text-[10px] font-bold text-zinc-400">SIMULATED BARCODE INDEX</span>
                  {/* Drawing virtual line of barcodes */}
                  <div className="h-10 flex items-center justify-center gap-0.5 w-full">
                    {[1,2,4,1,3,1,2,1,4,1,2,3,1,4,1,2,1,4,3,1,2,4,1].map((w, i) => (
                      <div key={i} className="bg-black h-12" style={{ width: `${w}px` }}></div>
                    ))}
                  </div>
                  <span className="font-mono text-xs font-bold leading-none tracking-widest mt-2">{activeCodeShow.code}</span>
                </div>
              </div>

              {/* QR Code description */}
              <div className="bg-white p-4.5 rounded-xl border max-w-xs mx-auto text-black flex flex-col items-center">
                <span className="text-[9px] font-black text-zinc-400 mb-2 uppercase">SMART QR LABEL SCANNER</span>
                {/* Visual grid layout matching high tech product label QR Code */}
                <div className="w-24 h-24 bg-zinc-100 border-2 border-black p-1 flex flex-wrap gap-1">
                  {/* Mocking QR dots */}
                  <div className="w-6 h-6 border-2 border-black bg-white flex items-center justify-center"><div className="w-3 h-3 bg-black"></div></div>
                  <div className="flex-1 bg-black/10"></div>
                  <div className="w-6 h-6 border-2 border-black bg-white flex items-center justify-center"><div className="w-3 h-3 bg-black"></div></div>
                  <div className="w-full h-1.5 bg-black"></div>
                  <div className="w-6 h-6 border-2 border-black bg-white flex items-center justify-center"><div className="w-3 h-3 bg-black"></div></div>
                  <div className="flex-1 bg-black"></div>
                </div>
                <span className="text-[8px] font-bold text-zinc-500 mt-2">PINDAI LOKASI RAK OTOMATIS</span>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    window.print();
                    MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Print Label Stock', `Cetak stiker barcode untuk ${activeCodeShow.id}`);
                  }}
                  className="px-5 py-2.5 bg-neon-orange hover:bg-orange-500 text-white rounded-lg text-xs font-extrabold flex items-center gap-1 mx-auto transition cursor-pointer"
                >
                  <Barcode size={13} />
                  <span>CETAK STIKER LABEL</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/30 overflow-hidden shadow-2xl glassmorphism bg-zinc-900 border-2">
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-red-600/20 to-transparent text-white">
              <h3 className="font-display font-black text-sm tracking-wider uppercase text-red-500">KONFIRMASI HAPUS DATA MASTER</h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs text-zinc-300">
                Apakah Anda yakin ingin menghapus data dengan ID <strong>{deleteConfirmId}</strong> secara permanen?
              </p>
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg uppercase tracking-widest text-xs transition cursor-pointer"
                >
                  BATAL
                </button>
                <button 
                  onClick={confirmDeleteItem}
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
