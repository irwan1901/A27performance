/**
 * @license
 * SPDX-License-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { User, Pengaturan } from '../types';
import { MockDatabase } from '../data/mockDatabase';
import { Settings, Save, Database, Copy, Check, Printer, Bell, HelpCircle, Image as ImageIcon, Upload } from 'lucide-react';

interface PengaturanProps {
  currentUser: User;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export default function PengaturanComponent({ currentUser, isDarkMode, toggleDarkMode }: PengaturanProps) {
  const [bengkelName, setBengkelName] = useState('A27 PERFORMANCE');
  const [bengkelLogo, setBengkelLogo] = useState('');
  const [bengkelHp, setBengkelHp] = useState('+62 822-1138-8889');
  const [bengkelAlamat, setBengkelAlamat] = useState('Jl. Ateng Ilyas Kp. Muhara RT.004 RW.008');
  const [bengkelFooter, setBengkelFooter] = useState('Terima Kasih - Semoga Motor Anda Tetap Berperforma Maksimal!');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Printer Config State
  const [printerWidth, setPrinterWidth] = useState<'58mm' | '80mm'>('58mm');
  const [printerPaperFeed, setPrinterPaperFeed] = useState(3);

  // Backup state
  const [backingUp, setBackingUp] = useState(false);
  const [backupStatus, setBackupStatus] = useState('');

  // Copy success feedback state
  const [copiedScript, setCopiedScript] = useState<'Code.gs' | 'Utils.gs' | null>(null);

  // Toast
  const [toast, setToast] = useState('');

  useEffect(() => {
    const config = MockDatabase.getPengaturan();
    setBengkelName(config.bengkelNama);
    setBengkelLogo(config.bengkelLogo || '');
    setBengkelHp(config.bengkelTelepon);
    setBengkelAlamat(config.bengkelAlamat);
    setBengkelFooter(config.catatanNota || 'Terima Kasih - Semoga Motor Anda Tetap Berperforma Maksimal!');
    setPrinterWidth(config.formatNota as any);
  }, []);

  const triggerToast = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(''), 3000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBengkelLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveSettings = () => {
    const currentConfig = MockDatabase.getPengaturan();
    const updatedConfig: Pengaturan = {
      ...currentConfig,
      bengkelNama: bengkelName,
      bengkelTelepon: bengkelHp,
      bengkelAlamat: bengkelAlamat,
      catatanNota: bengkelFooter,
      formatNota: printerWidth,
      bengkelLogo: bengkelLogo
    };
    MockDatabase.setPengaturan(updatedConfig);
    
    // Audit log
    MockDatabase.addLog(
      currentUser.id,
      currentUser.username,
      'INFO',
      'Ubah Pengaturan',
      `Modifikasi profil bengkel "${bengkelName}" & tatanan printer thermal ${printerWidth}`
    );
    triggerToast('Pengaturan profil & printer disimpan.');
    // Force reload window to apply logo globally
    setTimeout(() => window.location.reload(), 1500);
  };

  const triggerBackupMockDrive = () => {
    setBackingUp(true);
    setBackupStatus('Sedang mempersiapkan blueprint meta-data...');
    
    setTimeout(() => {
      setBackupStatus('Mengunggah database ke Google Drive irwanahmad19@gmail.com...');
    }, 1200);

    setTimeout(() => {
      // Create local file backup simulation
      const dbDump = {
        users: MockDatabase.getUsers(),
        spareparts: MockDatabase.getSpareparts(),
        jasas: MockDatabase.getJasas(),
        pelanggan: MockDatabase.getPelanggan(),
        mekanik: MockDatabase.getMekanik(),
        supplier: MockDatabase.getSupplier(),
        transaksi: MockDatabase.getTransaksi(),
        servis: MockDatabase.getServisQueues(),
        keuangan: MockDatabase.getKeuanganLogs()
      };
      
      const jsonContent = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dbDump, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", jsonContent);
      downloadAnchor.setAttribute("download", `A27_PERFORMANCE_BK-${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      document.body.removeChild(downloadAnchor);

      setBackingUp(false);
      setBackupStatus('');
      
      MockDatabase.addLog(currentUser.id, currentUser.username, 'INFO', 'Database Backup', 'Menyimpan bundel pencadangan database JSON ke Google Drive.');
      triggerToast('Pencadangan Google Drive Selesai Otomatis!');
    }, 2800);
  };

  // Google Apps Script source macros
  const gasCodeGs = `/**
 * Google Apps Script - Code.gs
 * Backend controller for A27 PERFORMANCE Workshop Management
 * Spreadsheet ID database mapped automatically.
 */

const SPREADSHEET_ID = "YOUR_SPREADSHEET_ID_HERE";

function doGet(e) {
  const table = e.parameter.table;
  const action = e.parameter.action;
  
  if (action === "read") {
    return handleReadTable(table);
  }
  return ContentService.createTextOutput(JSON.stringify({ status: "error", msg: "Invalid request action" })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const rawData = JSON.parse(e.postData.contents);
    const table = rawData.table;
    const action = rawData.action;
    const payload = rawData.payload;
    
    if (action === "write") {
      return handleWriteTable(table, payload);
    }
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", detail: err.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}

function handleReadTable(tableName) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(tableName);
  if (!sheet) return ContentService.createTextOutput(JSON.stringify([])).setMimeType(ContentService.MimeType.JSON);
  
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return ContentService.createTextOutput(JSON.stringify([])).setMimeType(ContentService.MimeType.JSON);
  
  const headers = values[0];
  const list = [];
  for (let r = 1; r < values.length; r++) {
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = values[r][c];
    }
    list.push(obj);
  }
  return ContentService.createTextOutput(JSON.stringify(list)).setMimeType(ContentService.MimeType.JSON);
}`;

  const gasUtilsGs = `/**
 * Google Apps Script - Utils.gs
 * Automated database scheduler backup to Google Drive
 */
function runAutoBackupA27() {
  try {
    const file = DriveApp.getFileById(SPREADSHEET_ID);
    const destinationFolder = DriveApp.getFolderById("YOUR_DRIVE_BACKUP_FOLDER_ID");
    const copiedFile = file.makeCopy("A27_Spreadsheet_Backup_" + new Date().toDateString(), destinationFolder);
    Logger.log("Backup complete, newly created file: " + copiedFile.getName());
  } catch(err) {
    Logger.log("Automated spreadsheet backup failed: " + err.toString());
  }
}`;

  const handleCopy = (code: string, type: 'Code.gs' | 'Utils.gs') => {
    navigator.clipboard.writeText(code);
    setCopiedScript(type);
    triggerToast(`${type} disalin ke papan klip!`);
    setTimeout(() => setCopiedScript(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert feedback block */}
      {toast && (
        <div className="fixed bottom-6 right-6 p-4 rounded-xl shadow-lg z-50 text-xs font-bold leading-none bg-emerald-500/10 text-emerald-450 border border-emerald-500/25">
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Column 1: Config Panels (Width 7) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Workshop identity config */}
          <div className={`p-5 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200'
          }`}>
            <h3 className="font-display font-black text-sm uppercase border-b border-white/5 pb-3 mb-4 text-neon-orange flex items-center gap-2">
              <Settings size={16} />
              <span>PROFIL DETIL RESMI BENGKEL</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] uppercase font-bold text-carbon-450 mb-1">Nama Bengkel Terdaurat</label>
                  <input
                    type="text"
                    value={bengkelName}
                    onChange={(e) => setBengkelName(e.target.value)}
                    className="w-full p-2.5 bg-black/25 text-white rounded-lg border border-white/5 outline-none focus:ring-1 focus:ring-neon-orange font-bold uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold text-carbon-450 mb-1">Nomer Telepon Bengkel (WA/HP)</label>
                  <input
                    type="text"
                    value={bengkelHp}
                    onChange={(e) => setBengkelHp(e.target.value)}
                    className="w-full p-2.5 bg-black/25 text-white rounded-lg border border-white/5 outline-none focus:ring-1 focus:ring-neon-orange font-mono"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-[9px] uppercase font-bold text-carbon-450 mb-1">Logo Bengkel (PNG/JPG)</label>
                <div className="flex items-center gap-4 p-2 bg-black/25 border border-white/5 rounded-lg">
                  <div className="w-12 h-12 rounded-lg bg-carbon-800 flex items-center justify-center overflow-hidden border border-white/10 shrink-0">
                    {bengkelLogo && bengkelLogo.length > 5 ? (
                      <img src={bengkelLogo} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon size={20} className="text-carbon-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <input 
                      type="file" 
                      accept="image/png, image/jpeg" 
                      className="hidden" 
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                    />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 text-[10px] font-bold uppercase text-white bg-carbon-700 hover:bg-neon-orange transition rounded flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload size={12} />
                      {bengkelLogo && bengkelLogo.length > 5 ? 'Ubah Logo' : 'Unggah Logo'}
                    </button>
                    <p className="text-[9px] text-zinc-500 mt-1">Gunakan resolusi 1:1, format .png transparan untuk hasil terbaik.</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[9px] uppercase font-bold text-carbon-450 mb-1">Alamat Alamat Bengkel Fisik</label>
                <input
                  type="text"
                  value={bengkelAlamat}
                  onChange={(e) => setBengkelAlamat(e.target.value)}
                  className="w-full p-2.5 bg-black/25 text-white rounded-lg border border-white/5 outline-none focus:ring-1 focus:ring-neon-orange"
                />
              </div>

              <div>
                <label className="block text-[9px] uppercase font-bold text-carbon-450 mb-1">Catatan Struk Kaki (Footer Struk)</label>
                <input
                  type="text"
                  value={bengkelFooter}
                  onChange={(e) => setBengkelFooter(e.target.value)}
                  className="w-full p-2.5 bg-black/25 text-white rounded-lg border border-white/5 outline-none focus:ring-1 focus:ring-neon-orange font-medium"
                />
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSaveSettings}
                  className="px-5 py-2.5 bg-neon-orange hover:bg-orange-500 text-white rounded-lg font-black tracking-wide flex items-center gap-1 shadow transition cursor-pointer"
                >
                  <Save size={13} />
                  <span>SIMPAN PROFIL</span>
                </button>
              </div>
            </div>
          </div>

          {/* Thermal Printer Settings */}
          <div className={`p-5 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200'
          }`}>
            <h3 className="font-display font-black text-sm uppercase border-b border-white/5 pb-3 mb-4 text-neon-yellow flex items-center gap-2">
              <Printer size={16} />
              <span>SPESIFIKASI MINI THERMAL PRINTER</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-carbon-450 mb-1">Lebar Kertas Karakter</label>
                  <select
                    value={printerWidth}
                    onChange={(e) => setPrinterWidth(e.target.value as any)}
                    className="w-full p-2.5 bg-black/25 text-white border rounded-lg font-bold"
                  >
                    <option value="58mm">58mm (Kecil - Portabel Bluetooth)</option>
                    <option value="80mm">80mm (Lebar - Dekstop/Lokal USB)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-carbon-450 mb-1">Spasi Tarikan Kertas (Paper Feed)</label>
                  <input
                    type="number"
                    value={printerPaperFeed}
                    onChange={(e) => setPrinterPaperFeed(parseInt(e.target.value) || 3)}
                    className="w-full p-2.5 bg-black/25 text-white rounded-lg border font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Theme & Display Configuration */}
          <div className={`p-5 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200 shadow-sm'
          }`}>
            <h3 className="font-display font-black text-sm uppercase border-b border-white/5 pb-3 mb-4 text-emerald-400 flex items-center gap-2">
              <Settings size={16} />
              <span>PILIHAN TEMA TERAS BENGKEL</span>
            </h3>

            <div className="flex items-center justify-between text-xs sm:text-sm">
              <div>
                <p className="font-bold text-white">Visual Mode Gelap Bengkel (Dark Mode Outline)</p>
                <p className="text-[10px] text-zinc-550">Mengganti ke mode ultra high-contrast malam hari.</p>
              </div>
              <button
                onClick={toggleDarkMode}
                className="p-1 px-3 bg-neon-orange/20 hover:bg-neon-orange hover:text-white transition cursor-pointer text-neon-orange font-bold text-xs rounded border border-neon-orange/25 uppercase font-mono"
              >
                {isDarkMode ? '🌙 DARK ON' : '☀️ LIGHT ON'}
              </button>
            </div>
          </div>
        </div>

        {/* Column 2: Database and Google Apps Script manuals (Width 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Cloud Auto-Backup Google Drive */}
          <div className={`p-5 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-250 shadow-sm'
          }`}>
            <h3 className="font-display font-black text-sm uppercase border-b border-white/5 pb-3 mb-4 text-neon-orange flex items-center gap-2">
              <Database size={16} />
              <span>A27 SINKRONISASI DRIVE CLOUD</span>
            </h3>

            <div className="text-xs space-y-3 leading-relaxed">
              <p className="text-carbon-350 font-semibold leading-relaxed">
                Database terhubung secara hibrida dengan memori server dan Google Spreadsheet. Anda dapat meluncurkan pencadangan manual untuk mengunduh blueprint JSON demi mencegah hilangnya file data.
              </p>

              <div className="p-3 bg-white/5 rounded-xl text-carbon-400 text-[10px] space-y-1">
                <p className="text-neon-orange font-extrabold flex items-center gap-1">🟢 SINKRONISASI AKTIF INDIKATOR</p>
                <p className="font-semibold text-zinc-450 leading-relaxed font-mono">Email: irwanahmad19@gmail.com</p>
                <p className="font-semibold text-zinc-450 leading-normal">Status Autentikasi: Terkoneksi</p>
              </div>

              {backingUp ? (
                <div className="p-3 bg-black/40 rounded-xl space-y-2 text-center border font-semibold border-white/10 text-[10px]">
                  <div className="w-5 h-5 rounded-full border-2 border-neon-orange border-t-transparent animate-spin mx-auto" />
                  <p className="animate-pulse">{backupStatus}</p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={triggerBackupMockDrive}
                  className="w-full py-2.5 bg-neon-orange/20 cursor-pointer text-neon-orange hover:bg-neon-orange hover:text-white border border-neon-orange/25 transition text-xs font-black tracking-widest uppercase rounded-lg"
                >
                  🚀 ARSIP DRIVE MANUAL (SINKRONISASI)
                </button>
              )}
            </div>
          </div>

          {/* Google Apps Script companion generator repository */}
          <div className={`p-5 rounded-2xl border ${
            isDarkMode ? 'bg-carbon-900 border-white/5' : 'bg-white border-zinc-200'
          }`}>
            <h3 className="font-display font-black text-xs uppercase border-b border-white/5 pb-3 mb-4 text-teal-400 flex items-center gap-1.5 leading-none">
              <HelpCircle size={14} />
              <span>GOOGLE APPS SCRIPT DATABASE BUNDLE</span>
            </h3>

            <div className="text-[10px] space-y-4">
              <p className="text-zinc-400 leading-normal">
                Gunakan skrip macro di bawah ini untuk menghubungkan form A27 dengan Google Spreadsheet secara real-time. Salin & tempel kode ini di menu <b>Ekstensi &gt; Apps Script</b> di dalam Spreadsheet Anda.
              </p>

              {/* Box 1: Code.gs copyable */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[9px] font-bold text-zinc-400 uppercase">
                  <span>1. File: Code.gs</span>
                  <button
                    onClick={() => handleCopy(gasCodeGs, 'Code.gs')}
                    className="text-teal-400 hover:text-white transition flex items-center gap-1 cursor-pointer"
                  >
                    {copiedScript === 'Code.gs' ? <Check size={11} /> : <Copy size={11} />}
                    <span>{copiedScript === 'Code.gs' ? 'Tersalin' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="p-2.5 rounded bg-black/40 border text-[9px] font-mono text-zinc-500 overflow-x-auto max-h-24">
                  {gasCodeGs}
                </pre>
              </div>

              {/* Box 2: Utils.gs copyable */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[9px] font-bold text-zinc-400 uppercase">
                  <span>2. File: Utils.gs (Auto-backup trigger)</span>
                  <button
                    onClick={() => handleCopy(gasUtilsGs, 'Utils.gs')}
                    className="text-teal-400 hover:text-white transition flex items-center gap-1 cursor-pointer"
                  >
                    {copiedScript === 'Utils.gs' ? <Check size={11} /> : <Copy size={11} />}
                    <span>{copiedScript === 'Utils.gs' ? 'Tersalin' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="p-2.5 rounded bg-black/40 border text-[9px] font-mono text-zinc-500 overflow-x-auto max-h-24">
                  {gasUtilsGs}
                </pre>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
