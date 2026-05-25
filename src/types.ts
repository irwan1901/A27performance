/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

export type UserRole = 'Admin' | 'Kasir' | 'Mekanik' | 'Owner';

export interface User {
  id: string;
  username: string;
  nama: string;
  role: UserRole;
  passwordEnkripsi: string; // Base64 simple encryption for simulation
  active: boolean;
  pin?: string;
}

export interface Sparepart {
  id: string; // Auto OTP-XXXX
  barcode: string;
  nama: string;
  merk: string;
  kategori: string;
  supplier: string;
  satuan: string;
  hargaBeli: number;
  hargaJual: number;
  stok: number;
  minimalStok: number;
  rak: string;
}

export interface JasaServis {
  id: string; // JSA-XXX
  nama: string;
  harga: number;
  estimasiWaktu: number; // in minutes
}

export interface Pelanggan {
  id: string; // PLG-XXX
  nama: string;
  hp: string;
  alamat: string;
  email: string;
  platNomor: string;
  merkKendaraan: string;
  tipeKendaraan: string;
  tahun: string;
}

export interface Kendaraan {
  platNomor: string;
  merk: string;
  tipe: string;
  tahun: string;
  kilometer: number;
  catatanReminder?: string;
  lastServiceDate?: string;
}

export interface Mekanik {
  id: string; // MEK-XX
  nama: string;
  hp: string;
  status: 'Aktif' | 'Nonaktif';
  absensi: 'Hadir' | 'Izin' | 'Alpa' | 'Off';
  komisiPersen: number;
  totalKomisi: number;
}

export interface Supplier {
  id: string; // SPL-XXX
  nama: string;
  kontak: string;
  telepon: string;
  alamat: string;
}

export interface ItemTransaksiSparepart {
  id: string;
  nama: string;
  qty: number;
  hargaJual: number;
  subtotal: number;
}

export interface ItemTransaksiJasa {
  id: string;
  nama: string;
  harga: number;
  subtotal: number;
}

export interface Transaksi {
  id: string; // TRX-YYYYMMDD-XXXX
  tanggal: string; // ISO date
  kasirId: string;
  namaKasir: string;
  pelangganId: string;
  namaPelanggan: string;
  platNomor: string;
  tipeKendaraan: string;
  mekanikId: string;
  namaMekanik: string;
  spareparts: ItemTransaksiSparepart[];
  jasas: ItemTransaksiJasa[];
  diskonPercent: number;
  diskonRupiah: number;
  pajakPercent: number;
  totalBayar: number;
  bayar: number;
  kembali: number;
  metodePembayaran: 'Tunai' | 'Transfer QRIS' | 'Debit' | 'Kredit';
  statusPembayaran: 'Selesai' | 'Hutang';
}

export type StatusServis = 'Menunggu' | 'Dikerjakan' | 'Pending' | 'Selesai' | 'Sudah Diambil';

export interface Servis {
  id: string; // SRV-YYYYMMDD-XXX
  noAntrian: number;
  tanggal: string;
  pelangganId: string;
  namaPelanggan: string;
  platNomor: string;
  merkKendaraan: string;
  tipeKendaraan: string;
  mekanikId: string;
  namaMekanik: string;
  keluhan: string;
  status: StatusServis;
  estimasiMenit: number;
  prioritas: 'Normal' | 'Urgent';
  fotoSebelum?: string; // base64 URL or abstract link
  fotoSesudah?: string;
  tandaTangan?: string; // SVG or base64 line
  spareparts: ItemTransaksiSparepart[];
  jasas: ItemTransaksiJasa[];
  totalEstimasi: number;
  catatanMekanik?: string;
}

export interface Pembelian {
  id: string; // PMB-YYYYMMDD-XXX
  tanggal: string;
  supplierId: string;
  namaSupplier: string;
  invoiceNo: string;
  items: Array<{
    id: string;
    nama: string;
    qty: number;
    hargaBeli: number;
    subtotal: number;
  }>;
  total: number;
  statusPembayaran: 'Lunas' | 'Hutang';
  sisaHutang: number;
}

export interface Keuangan {
  id: string; // KEU-XXXX
  tanggal: string;
  tipe: 'Masuk' | 'Keluar';
  kategori: string; // Operasional, Gaji Mekanik, Penjualan Sparepart, Biaya Jasa, modal, lapor
  deskripsi: string;
  jumlah: number;
  metode: 'Kas' | 'Bank';
}

export interface Pengaturan {
  bengkelNama: string;
  bengkelLogo: string;
  bengkelAlamat: string;
  bengkelTelepon: string;
  catatanNota?: string;
  formatNota: 'Thermal 58mm' | 'Thermal 80mm' | 'A4 Standard';
  pajakDefaultPercent: number;
  diskonDefaultPercent: number;
  whatsappGatewayToken: string;
  whatsappNotificationEnabled: boolean;
  printerIpAddress: string;
  autoBackupEnabled: boolean;
  cabangNama: string;
}

export interface LogAktivitas {
  id: string;
  tanggal: string;
  userId: string;
  username: string;
  level: 'INFO' | 'WARN' | 'DANGER';
  aksi: string;
  detail: string;
}
