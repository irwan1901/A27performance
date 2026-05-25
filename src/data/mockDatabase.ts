/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

import {
  User,
  Sparepart,
  JasaServis,
  Pelanggan,
  Kendaraan,
  Mekanik,
  Supplier,
  Transaksi,
  Servis,
  Pembelian,
  Keuangan,
  Pengaturan,
  LogAktivitas
} from '../types';

// Helper to encrypt passwords in simulated Base64
export function encryptPassword(plain: string): string {
  try {
    return btoa(plain);
  } catch (e) {
    return plain;
  }
}

export function decryptPassword(enc: string): string {
  try {
    return atob(enc);
  } catch (e) {
    return enc;
  }
}

const DEFAULT_USERS: User[] = [
  { id: 'USR-01', username: 'admin', nama: 'Irwan Ahmad (Admin)', role: 'Admin', passwordEnkripsi: encryptPassword('admin123'), active: true, pin: '1122' },
  { id: 'USR-02', username: 'kasir', nama: 'Rani Amelia (Kasir)', role: 'Kasir', passwordEnkripsi: encryptPassword('kasir123'), active: true, pin: '2233' },
  { id: 'USR-03', username: 'mekanik', nama: 'Hendra Wijaya (Mekanik)', role: 'Mekanik', passwordEnkripsi: encryptPassword('mekanik123'), active: true, pin: '3344' },
  { id: 'USR-04', username: 'owner', nama: 'Irfan A27 (Bengkel Owner)', role: 'Owner', passwordEnkripsi: encryptPassword('owner123'), active: true, pin: '8899' }
];

const DEFAULT_SPAREPARTS: Sparepart[] = [
  { id: 'PRD-001', barcode: '8991234001', nama: 'Knalpot Racing A27 Hexagon Carbon', merk: 'A27 Custom', kategori: 'Knalpot', supplier: 'PT Astra Otoparts', satuan: 'Pcs', hargaBeli: 850000, hargaJual: 1250000, stok: 4, minimalStok: 2, rak: 'Rak Performance-A' },
  { id: 'PRD-002', barcode: '8991234002', nama: 'Piston Kit FIM 58.5mm Jupiter Z', merk: 'FIM Racing', kategori: 'Mesin', supplier: 'PT Astra Otoparts', satuan: 'Set', hargaBeli: 145000, hargaJual: 195000, stok: 15, minimalStok: 5, rak: 'Rak Mesin-B' },
  { id: 'PRD-003', barcode: '8991234003', nama: 'Oli Motul 300V 4T FL Road Racing 10W-40', merk: 'Motul', kategori: 'Pelumas', supplier: 'Mega Motor Grosir', satuan: 'Botol', hargaBeli: 280000, hargaJual: 335000, stok: 20, minimalStok: 4, rak: 'Etalase Depan' },
  { id: 'PRD-004', barcode: '8991234004', nama: 'Kampas Kopling Racing Daytona RX King', merk: 'Daytona', kategori: 'Transmisi', supplier: 'Mega Motor Grosir', satuan: 'Set', hargaBeli: 95000, hargaJual: 145000, stok: 2, minimalStok: 5, rak: 'Rak Transmisi-C' }, // Low stock!
  { id: 'PRD-005', barcode: '8991234005', nama: 'Ban Maxxis Victra S98 120/70-13 NMAX', merk: 'Maxxis', kategori: 'Ban', supplier: 'Mega Motor Grosir', satuan: 'Pcs', hargaBeli: 295000, hargaJual: 375000, stok: 12, minimalStok: 3, rak: 'Rak Ban-Belakang' },
  { id: 'PRD-006', barcode: '8991234006', nama: 'Noken As/Camshaft BRT Racing Beat FI T1', merk: 'BRT Racing', kategori: 'Mesin', supplier: 'PT Astra Otoparts', satuan: 'Pcs', hargaBeli: 340000, hargaJual: 450000, stok: 1, minimalStok: 3, rak: 'Rak Mesin-A' }, // Low stock!
  { id: 'PRD-007', barcode: '8991234007', nama: 'Busi Brisk Premium LGS AR12YS', merk: 'Brisk', kategori: 'Kelistrikan', supplier: 'PT Astra Otoparts', satuan: 'Pcs', hargaBeli: 180000, hargaJual: 240000, stok: 8, minimalStok: 2, rak: 'Laci Kelistrikan' }
];

const DEFAULT_JASAS: JasaServis[] = [
  { id: 'JSA-001', nama: 'Servis Ringan + Bersihkan Throttle Body/Karburator', harga: 45000, estimasiWaktu: 20 },
  { id: 'JSA-002', nama: 'Servis Berat / Turun Mesin Paket Tune Up', harga: 250000, estimasiWaktu: 150 },
  { id: 'JSA-003', nama: 'Porting Polish & Dial Noken As Custom', harga: 350000, estimasiWaktu: 180 },
  { id: 'JSA-004', nama: 'Ganti Ban Luar + Air Nitrogen', harga: 15000, estimasiWaktu: 10 },
  { id: 'JSA-005', nama: 'Servis CVT + Greaseline Full Service', harga: 40000, estimasiWaktu: 25 },
  { id: 'JSA-006', nama: 'Mapping ECU Juken / Remap ECU Standar', harga: 120000, estimasiWaktu: 40 }
];

const DEFAULT_PELANGGAN: Pelanggan[] = [
  { id: 'PLG-001', nama: 'Ucup', hp: '081234567890', alamat: 'Jl. Slamet Riyadi No. 120, Solo', email: 'andi.wijaya@gmail.com', platNomor: 'AD 4210 A27', merkKendaraan: 'Yamaha', tipeKendaraan: 'Mio Drag Tune', tahun: '2019' },
  { id: 'PLG-002', nama: 'Opal', hp: '081987654321', alamat: 'Perum Gading Mas Permai, Sukoharjo', email: 'bambang.h@gmail.com', platNomor: 'AD 6788 ZA', merkKendaraan: 'Yamaha', tipeKendaraan: 'NMAX 155 New', tahun: '2021' },
  { id: 'PLG-003', nama: 'Seno', hp: '082133445566', alamat: 'Kampung Kartasura Rt 02/03', email: 'zul.performance@gmail.com', platNomor: 'AD 2727 OP', merkKendaraan: 'Honda', tipeKendaraan: 'Beat FI Roadrace', tahun: '2020' },
  { id: 'PLG-004', nama: 'Dino', hp: '087799001122', alamat: 'Sumber, Surakarta', email: 'gibran.solo@gmail.com', platNomor: 'AD 1 S', merkKendaraan: 'Vespa', tipeKendaraan: 'Sprint 150 i-Get', tahun: '2022' }
];

const DEFAULT_MEKANIK: Mekanik[] = [
  { id: 'MEK-01', nama: 'Abut (Spesialis Tune Up)', hp: '085600113344', status: 'Aktif', absensi: 'Hadir', komisiPersen: 25, totalKomisi: 320000 },
  { id: 'MEK-02', nama: 'Dede(Spesialis Matic/CVT)', hp: '085600223399', status: 'Aktif', absensi: 'Hadir', komisiPersen: 25, totalKomisi: 280000 },
  { id: 'MEK-03', nama: 'Abut A27 (Spesialis ECU & Dyno)', hp: '085799112233', status: 'Aktif', absensi: 'Hadir', komisiPersen: 30, totalKomisi: 450000 }
];

const DEFAULT_SUPPLIER: Supplier[] = [
  { id: 'SPL-001', nama: 'PT Astra Otoparts Solo', kontak: 'Haryanto', telepon: '0271-718223', alamat: 'Jl. Mayor Oking Cibinong' },
  { id: 'SPL-002', nama: 'Kevin Motor', kontak: 'Feri Budiman', telepon: '0812292910', alamat: 'Karang Asep Barat' },
  { id: 'SPL-003', nama: 'BRT Bintang Racing Team', kontak: 'Robby BRT', telepon: '021-879089', alamat: 'Sentul, Bogor' }
];

const DEFAULT_PENGATURAN: Pengaturan = {
  bengkelNama: 'A27 PERFORMANCE',
  bengkelLogo: '🏁',
  bengkelAlamat: 'Jl. Ateng Ilyas Kp. Muhara RT.004 RW.008',
  bengkelTelepon: '0822-1138-8889',
  formatNota: 'Thermal 58mm',
  pajakDefaultPercent: 0,
  diskonDefaultPercent: 0,
  whatsappGatewayToken: 'a27_premium_wa_key_8819xZ',
  whatsappNotificationEnabled: true,
  printerIpAddress: '192.168.1.200',
  autoBackupEnabled: true,
  cabangNama: 'A27 Performance - Citeureup Pusat'
};

// Generate historical payments and daily stats
const DEFAULT_TRANSAKSI: Transaksi[] = [
  {
    id: 'TRX-20260520-0001',
    tanggal: '2026-05-20T08:30:00.000Z',
    kasirId: 'USR-02',
    namaKasir: 'Kasir',
    pelangganId: 'PLG-001',
    namaPelanggan: 'Andi Wijaya',
    platNomor: 'AD 4210 A27',
    tipeKendaraan: 'Mio Drag Tune',
    mekanikId: 'MEK-01',
    namaMekanik: 'Abut',
    spareparts: [
      { id: 'PRD-002', nama: 'Piston Kit FIM 58.5mm Jupiter Z', qty: 1, hargaJual: 195000, subtotal: 195000 }
    ],
    jasas: [
      { id: 'JSA-002', nama: 'Servis Berat / Turun Mesin Paket Tune Up', harga: 250000, subtotal: 250000 }
    ],
    diskonPercent: 5,
    diskonRupiah: 22250,
    pajakPercent: 0,
    totalBayar: 422750,
    bayar: 450000,
    kembali: 27250,
    metodePembayaran: 'Tunai',
    statusPembayaran: 'Selesai'
  },
  {
    id: 'TRX-20260521-0001',
    tanggal: '2026-05-21T10:15:00.000Z',
    kasirId: 'USR-02',
    namaKasir: 'Kasir',
    pelangganId: 'PLG-002',
    namaPelanggan: 'Bambang Hermanto',
    platNomor: 'AD 6788 ZA',
    tipeKendaraan: 'NMAX 155 New',
    mekanikId: 'MEK-02',
    namaMekanik: 'Dede',
    spareparts: [
      { id: 'PRD-003', nama: 'Oli Motul 300V 4T FL Road Racing 10W-40', qty: 1, hargaJual: 335000, subtotal: 335000 },
      { id: 'PRD-005', nama: 'Ban Maxxis Victra S98 120/70-13 NMAX', qty: 1, hargaJual: 375000, subtotal: 375000 }
    ],
    jasas: [
      { id: 'JSA-005', nama: 'Servis CVT + Greaseline Full Service', harga: 40000, subtotal: 40000 },
      { id: 'JSA-004', nama: 'Ganti Ban Luar + Air Nitrogen', harga: 15000, subtotal: 15000 }
    ],
    diskonPercent: 0,
    diskonRupiah: 0,
    pajakPercent: 0,
    totalBayar: 765000,
    bayar: 800000,
    kembali: 35000,
    metodePembayaran: 'Transfer QRIS',
    statusPembayaran: 'Selesai'
  },
  {
    id: 'TRX-20260522-0001',
    tanggal: '2026-05-22T04:10:00.000Z', // Today
    kasirId: 'USR-01',
    namaKasir: 'Abut',
    pelangganId: 'PLG-003',
    namaPelanggan: 'Seno',
    platNomor: 'AD 2727 OP',
    tipeKendaraan: 'Beat FI Roadrace',
    mekanikId: 'MEK-03',
    namaMekanik: 'Dede A27',
    spareparts: [
      { id: 'PRD-007', nama: 'Busi Brisk Premium LGS AR12YS', qty: 1, hargaJual: 240000, subtotal: 240000 }
    ],
    jasas: [
      { id: 'JSA-006', nama: 'Mapping ECU Juken / Remap ECU Standar', harga: 120000, subtotal: 120000 }
    ],
    diskonPercent: 10,
    diskonRupiah: 36000,
    pajakPercent: 0,
    totalBayar: 324000,
    bayar: 330000,
    kembali: 6000,
    metodePembayaran: 'Debit',
    statusPembayaran: 'Selesai'
  }
];

const DEFAULT_SERVIS_QUEUES: Servis[] = [
  {
    id: 'SRV-20260522-001',
    noAntrian: 1,
    tanggal: '2026-05-22T04:00:00.000Z',
    pelangganId: 'PLG-003',
    namaPelanggan: 'Doni',
    platNomor: 'AD 2727 OP',
    merkKendaraan: 'Honda',
    tipeKendaraan: 'Beat FI Roadrace',
    mekanikId: 'MEK-03',
    namaMekanik: 'Abut A27',
    keluhan: 'Remap ECU & check limit putaran atas, busi sering pincang',
    status: 'Sudah Diambil',
    estimasiMenit: 45,
    prioritas: 'Urgent',
    fotoSebelum: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400&auto=format&fit=crop&q=60',
    fotoSesudah: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400&auto=format&fit=crop&q=60',
    tandaTangan: 'M 10 20 L 50 80 L 100 20', // Sample paths
    spareparts: [{ id: 'PRD-007', nama: 'Busi Brisk Premium LGS AR12YS', qty: 1, hargaJual: 240000, subtotal: 240000 }],
    jasas: [{ id: 'JSA-006', nama: 'Mapping ECU Juken / Remap ECU Standar', harga: 120000, subtotal: 120000 }],
    totalEstimasi: 360000,
    catatanMekanik: 'Selesai remap di dyno, busi diganti baru Brisk, performa mantap.'
  },
  {
    id: 'SRV-20260522-002',
    noAntrian: 2,
    tanggal: '2026-05-22T05:30:00.000Z',
    pelangganId: 'PLG-004',
    namaPelanggan: 'Kodok',
    platNomor: 'AD 1 S',
    merkKendaraan: 'Vespa',
    tipeKendaraan: 'Sprint 150 i-Get',
    mekanikId: 'MEK-02',
    namaMekanik: 'Dede',
    keluhan: 'CVT Gredek hebat saat angkatan awal, minta upgrade roller & mangkok CVT',
    status: 'Dikerjakan',
    estimasiMenit: 60,
    prioritas: 'Normal',
    fotoSebelum: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=400&auto=format&fit=crop&q=60',
    spareparts: [],
    jasas: [{ id: 'JSA-005', nama: 'Servis CVT + Greaseline Full Service', harga: 40000, subtotal: 40000 }],
    totalEstimasi: 40000
  },
  {
    id: 'SRV-20260522-003',
    noAntrian: 3,
    tanggal: '2026-05-22T06:15:00.000Z',
    pelangganId: 'PLG-001',
    namaPelanggan: 'Ucup',
    platNomor: 'AD 4210 A27',
    merkKendaraan: 'Yamaha',
    tipeKendaraan: 'Mio Drag Tune',
    mekanikId: 'MEK-01',
    namaMekanik: 'Abut',
    keluhan: 'Minta check piston & setel klep, motor lemot waktu panas',
    status: 'Menunggu',
    estimasiMenit: 90,
    prioritas: 'Normal',
    spareparts: [],
    jasas: [{ id: 'JSA-001', nama: 'Servis Ringan + Bersihkan Throttle Body/Karburator', harga: 45000, subtotal: 45000 }],
    totalEstimasi: 45000
  }
];

const DEFAULT_KEUANGAN_LOGS: Keuangan[] = [
  { id: 'KEU-0001', tanggal: '2026-05-19T10:00:00.000Z', tipe: 'Keluar', kategori: 'Operasional', deskripsi: 'Beli ATK Bengkel, nota kasir bensin', jumlah: 85000, metode: 'Kas' },
  { id: 'KEU-0002', tanggal: '2026-05-20T17:30:00.000Z', tipe: 'Keluar', kategori: 'Gaji Mekanik', deskripsi: 'Bagi hasil komisi harian Mas Joko (TRX-20260520-0001)', jumlah: 62500, metode: 'Kas' },
  { id: 'KEU-0003', tanggal: '2026-05-20T23:59:00.000Z', tipe: 'Masuk', kategori: 'Penjualan Sparepart', deskripsi: 'Pemasukan Kasir total TRX-20260520-0001', jumlah: 422750, metode: 'Kas' },
  { id: 'KEU-0004', tanggal: '2026-05-21T23:59:00.000Z', tipe: 'Masuk', kategori: 'Penjualan Sparepart', deskripsi: 'Pemasukan Kasir total TRX-20260521-0001', jumlah: 765000, metode: 'Bank' },
  { id: 'KEU-0005', tanggal: '2026-05-22T04:10:00.000Z', tipe: 'Masuk', kategori: 'Penjualan Sparepart', deskripsi: 'Pemasukan Kasir total TRX-20260522-0001', jumlah: 324000, metode: 'Bank' }
];

const DEFAULT_PEMBELIAN_SPARES: Pembelian[] = [
  {
    id: 'PMB-20260515-001',
    tanggal: '2026-05-15T09:00:00.000Z',
    supplierId: 'SPL-001',
    namaSupplier: 'PT Astra Otoparts Solo',
    invoiceNo: 'INV/AOP/99812A',
    items: [
      { id: 'PRD-001', nama: 'Knalpot Racing A27 Hexagon Carbon', qty: 5, hargaBeli: 850000, subtotal: 4250000 },
      { id: 'PRD-002', nama: 'Piston Kit FIM 58.5mm Jupiter Z', qty: 10, hargaBeli: 145000, subtotal: 1450000 }
    ],
    total: 5700000,
    statusPembayaran: 'Lunas',
    sisaHutang: 0
  },
  {
    id: 'PMB-20260521-001',
    tanggal: '2026-05-21T14:00:00.000Z',
    supplierId: 'SPL-002',
    namaSupplier: 'Mega Motor Grosir Parts',
    invoiceNo: 'MMG-9881882',
    items: [
      { id: 'PRD-004', nama: 'Kampas Kopling Racing Daytona RX King', qty: 5, hargaBeli: 95000, subtotal: 475000 }
    ],
    total: 475000,
    statusPembayaran: 'Hutang',
    sisaHutang: 475000
  }
];

const DEFAULT_LOGS: LogAktivitas[] = [
  { id: 'LOG-001', tanggal: '2026-05-22T03:30:00.000Z', userId: 'USR-01', username: 'admin', level: 'INFO', aksi: 'Login', detail: 'User admin masuk ke sistem' },
  { id: 'LOG-002', tanggal: '2026-05-22T04:02:00.000Z', userId: 'USR-01', username: 'admin', level: 'INFO', aksi: 'Registrasi Servis', detail: 'Menambahkan antrian baru #1 untuk plat AD 2727 OP' },
  { id: 'LOG-003', tanggal: '2026-05-22T04:11:00.000Z', userId: 'USR-01', username: 'admin', level: 'INFO', aksi: 'Kasir Transaksi', detail: 'Menyelesaikan transaksi TRX-20260522-0001 (Zulkifli - Rp324.000)' }
];

export class MockDatabase {
  static get<T>(key: string, backup: T): T {
    const data = localStorage.getItem(`a27_bengkel_${key}`);
    if (!data) {
      localStorage.setItem(`a27_bengkel_${key}`, JSON.stringify(backup));
      return backup;
    }
    try {
      return JSON.parse(data);
    } catch {
      return backup;
    }
  }

  static set<T>(key: string, val: T): void {
    localStorage.setItem(`a27_bengkel_${key}`, JSON.stringify(val));
  }

  // Tables Accessors
  static getUsers(): User[] { return this.get<User[]>('users', DEFAULT_USERS); }
  static setUsers(data: User[]): void { this.set('users', data); }

  static getSpareparts(): Sparepart[] { return this.get<Sparepart[]>('spareparts', DEFAULT_SPAREPARTS); }
  static setSpareparts(data: Sparepart[]): void { this.set('spareparts', data); }

  static getJasas(): JasaServis[] { return this.get<JasaServis[]>('jasas', DEFAULT_JASAS); }
  static setJasas(data: JasaServis[]): void { this.set('jasas', data); }

  static getPelanggan(): Pelanggan[] { return this.get<Pelanggan[]>('pelanggan', DEFAULT_PELANGGAN); }
  static setPelanggan(data: Pelanggan[]): void { this.set('pelanggan', data); }

  static getMekanik(): Mekanik[] { return this.get<Mekanik[]>('mekanik', DEFAULT_MEKANIK); }
  static setMekanik(data: Mekanik[]): void { this.set('mekanik', data); }

  static getSupplier(): Supplier[] { return this.get<Supplier[]>('supplier', DEFAULT_SUPPLIER); }
  static setSupplier(data: Supplier[]): void { this.set('supplier', data); }

  static getPengaturan(): Pengaturan { return this.get<Pengaturan>('pengaturan', DEFAULT_PENGATURAN); }
  static setPengaturan(data: Pengaturan): void { this.set('pengaturan', data); }

  static getTransaksi(): Transaksi[] { return this.get<Transaksi[]>('transaksi', DEFAULT_TRANSAKSI); }
  static setTransaksi(data: Transaksi[]): void { this.set('transaksi', data); }

  static getServisQueues(): Servis[] { return this.get<Servis[]>('servis_queues', DEFAULT_SERVIS_QUEUES); }
  static setServisQueues(data: Servis[]): void { this.set('servis_queues', data); }

  static getKeuanganLogs(): Keuangan[] { return this.get<Keuangan[]>('keuangan', DEFAULT_KEUANGAN_LOGS); }
  static setKeuanganLogs(data: Keuangan[]): void { this.set('keuangan', data); }

  static getPembelianSpares(): Pembelian[] { return this.get<Pembelian[]>('pembelian', DEFAULT_PEMBELIAN_SPARES); }
  static setPembelianSpares(data: Pembelian[]): void { this.set('pembelian', data); }

  static getLogs(): LogAktivitas[] { return this.get<LogAktivitas[]>('logs', DEFAULT_LOGS); }
  static setLogs(data: LogAktivitas[]): void { this.set('logs', data); }

  // Logging utility
  static addLog(userId: string, username: string, level: 'INFO' | 'WARN' | 'DANGER', aksi: string, detail: string): void {
    const logs = this.getLogs();
    const newLog: LogAktivitas = {
      id: `LOG-${Date.now()}`,
      tanggal: new Date().toISOString(),
      userId,
      username,
      level,
      aksi,
      detail
    };
    this.setLogs([newLog, ...logs]);
  }

  // Backup Trigger Simulator
  static triggerAutoBackup(): string {
    const bundle = {
      users: this.getUsers(),
      spareparts: this.getSpareparts(),
      jasas: this.getJasas(),
      pelanggan: this.getPelanggan(),
      mekanik: this.getMekanik(),
      supplier: this.getSupplier(),
      transaksi: this.getTransaksi(),
      servis_queues: this.getServisQueues(),
      keuangan: this.getKeuanganLogs(),
      pembelian: this.getPembelianSpares(),
      pengaturan: this.getPengaturan(),
      timestamp: new Date().toISOString()
    };
    const stringified = JSON.stringify(bundle);
    localStorage.setItem('a27_bengkel_last_backup', stringified);
    return stringified;
  }

  // Session Accessors
  static validateSession(): User | null {
    const sess = localStorage.getItem('a27_bengkel_session');
    if (!sess) return null;
    try {
      const parsed = JSON.parse(sess) as User;
      // Re-verify user exists and is active
      const match = this.getUsers().find(u => u.id === parsed.id && u.active);
      return match || null;
    } catch {
      return null;
    }
  }

  static saveSession(user: User): void {
    localStorage.setItem('a27_bengkel_session', JSON.stringify(user));
  }

  static logoutSession(): void {
    localStorage.removeItem('a27_bengkel_session');
  }

  static initializeData(): void {
    // Access methods to trigger localStorage seeding of defaults
    this.getUsers();
    this.getSpareparts();
    this.getJasas();
    this.getPelanggan();
    this.getMekanik();
    this.getSupplier();
    this.getTransaksi();
    this.getServisQueues();
    this.getKeuanganLogs();
    this.getPembelianSpares();
    this.getLogs();
    this.getPengaturan();
  }
}
