import React, { useState, useRef } from 'react';
import { LessonPlanData } from '../types';
import { 
  Printer, FileText, Download, CloudLightning, Check, AlertCircle, 
  BookOpen, Eye, ListTodo, Award, FileSpreadsheet, Sparkles, HelpCircle 
} from 'lucide-react';

interface LivePreviewProps {
  plan: LessonPlanData | null;
  onSaveToGoogleDocs: () => Promise<string>;
  isSavingToDrive: boolean;
  googleUser: any;
  darkMode: boolean;
}

export default function LivePreview({
  plan,
  onSaveToGoogleDocs,
  isSavingToDrive,
  googleUser,
  darkMode
}: LivePreviewProps) {
  const [activeTab, setActiveTab] = useState<'inti' | 'asesmen' | 'lampiran'>('inti');
  const [activeAppendix, setActiveAppendix] = useState<number>(1);
  const [saveSuccessFileId, setSaveSuccessFileId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const printAreaRef = useRef<HTMLDivElement>(null);

  if (!plan) {
    return (
      <div className={`p-10 text-center rounded-2xl border border-dashed flex flex-col items-center justify-center min-h-[350px] ${
        darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50/50 border-slate-200'
      }`}>
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-3">
          <Eye className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-400">Belum Ada Modul yang Di-generate</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">
          Isi data identitas sekolah, mata pelajaran, dan penyusunan modul di sebelah kiri, lalu klik tombol "Generate Modul Ajar" untuk memulai.
        </p>
      </div>
    );
  }

  const subjects = plan.identitas.namaMataPelajaran || "Mata Pelajaran";
  const primarySubject = subjects.split(';')[0].trim();
  const fileName = `Modul_Ajar_${primarySubject}_Kelas_${plan.identitas.kelas}_${plan.identitas.semester}`;

  // Direct .doc export handler
  const handleExportWord = () => {
    const printArea = printAreaRef.current;
    if (!printArea) return;

    const htmlContent = printArea.innerHTML;
    // Standard Office XML/Word wrapping to preserve styles and colors
    const wordHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <title>${fileName}</title>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
          </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          body { font-family: "Arial", sans-serif; line-height: 1.5; color: #333; margin: 40px; }
          h1 { color: #0284c7; text-align: center; border-bottom: 2px solid #cbd5e1; padding-bottom: 10px; }
          h2 { color: #0f172a; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px; margin-top: 30px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; margin-bottom: 15px; }
          th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; vertical-align: top; }
          th { background-color: #f1f5f9; font-weight: bold; }
          .badge { display: inline-block; padding: 2px 8px; background: #e2e8f0; border-radius: 4px; font-size: 11px; margin-right: 5px; }
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + wordHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSaveToDrive = async () => {
    setErrorMsg(null);
    setSaveSuccessFileId(null);
    try {
      const fileId = await onSaveToGoogleDocs();
      setSaveSuccessFileId(fileId);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menyimpan dokumen');
    }
  };

  return (
    <div className={`p-6 rounded-2xl border transition-all ${
      darkMode 
        ? 'bg-slate-900 border-slate-800 text-slate-100 shadow-xl' 
        : 'bg-white border-slate-200 text-slate-800 shadow-sm'
    }`}>
      {/* Top Bar Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-4 pb-3 border-b border-dashed border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-2">
            <span className="w-4 h-[2px] bg-emerald-600 dark:bg-emerald-400"></span> Live Preview Modul Ajar
          </h3>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
            Tinjau hasil generate ajar, cetak fisik, atau simpan ke cloud drive
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex flex-wrap gap-1.5">
          {/* Print */}
          <button
            onClick={handlePrint}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded transition-all"
            title="Cetak RPP & Modul"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak
          </button>

          {/* Word */}
          <button
            onClick={handleExportWord}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded transition-all"
            title="Ekspor ke format Microsoft Word .doc"
          >
            <Download className="w-3.5 h-3.5" /> Simpan .doc
          </button>

          {/* Browser-based PDF Print Instruction */}
          <button
            onClick={handlePrint}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white rounded transition-all"
            title="Simpan PDF menggunakan browser"
          >
            <FileText className="w-3.5 h-3.5" /> Simpan .pdf
          </button>

          {/* Google Docs */}
          <button
            onClick={handleSaveToDrive}
            disabled={isSavingToDrive || !googleUser}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded transition-all ${
              !googleUser
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
                : isSavingToDrive
                  ? 'bg-emerald-500/10 text-emerald-500 cursor-not-allowed animate-pulse'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
            }`}
          >
            <CloudLightning className="w-3.5 h-3.5" />
            {isSavingToDrive ? 'Menyimpan...' : 'Simpan Google Docs'}
          </button>
        </div>
      </div>

      {/* Success / Error Messages */}
      {saveSuccessFileId && (
        <div className="mb-4 p-3 rounded border border-emerald-500/25 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 flex-shrink-0" />
          <span>
            Modul ajar berhasil disinkronkan ke folder <strong>Rencana Ajar AI &gt; {primarySubject}</strong> di Google Drive! 
            <a 
              href={`https://docs.google.com/document/d/${saveSuccessFileId}/edit`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="ml-1.5 underline font-bold hover:text-emerald-500"
            >
              Buka di Google Docs &rarr;
            </a>
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-4 p-3 rounded border border-rose-500/25 bg-rose-500/5 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}. Pastikan Anda telah mengizinkan akses Google Drive di bagian atas.</span>
        </div>
      )}

      {/* Tabs navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 mb-4 overflow-x-auto gap-1">
        <button
          onClick={() => setActiveTab('inti')}
          className={`pb-1.5 px-3 text-xs font-bold transition-all relative ${
            activeTab === 'inti' 
              ? 'text-indigo-600 dark:text-indigo-400 font-extrabold' 
              : 'text-slate-400 hover:text-slate-500'
          }`}
        >
          Konsep & Desain Inti
          {activeTab === 'inti' && <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 dark:bg-indigo-400" />}
        </button>
        <button
          onClick={() => setActiveTab('asesmen')}
          className={`pb-1.5 px-3 text-xs font-bold transition-all relative ${
            activeTab === 'asesmen' 
              ? 'text-indigo-600 dark:text-indigo-400 font-extrabold' 
              : 'text-slate-400 hover:text-slate-500'
          }`}
        >
          Asesmen & Glosarium
          {activeTab === 'asesmen' && <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 dark:bg-indigo-400" />}
        </button>
        <button
          onClick={() => setActiveTab('lampiran')}
          className={`pb-1.5 px-3 text-xs font-bold transition-all relative ${
            activeTab === 'lampiran' 
              ? 'text-indigo-600 dark:text-indigo-400 font-extrabold' 
              : 'text-slate-400 hover:text-slate-500'
          }`}
        >
          9 Lampiran Ajar ({activeAppendix}/9)
          {activeTab === 'lampiran' && <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 dark:bg-indigo-400" />}
        </button>
      </div>

      {/* Outer wrapper to restrict height but allow vertical scroll */}
      <div className="overflow-y-auto max-h-[650px] pr-2 scrollbar-thin scrollbar-thumb-slate-300">
        
        {/* Print-Ready Container Area */}
        <div id="lesson-plan-print-area" ref={printAreaRef} className="print:p-10">
          
          {/* 1. Header Identitas Sekolah (Mandatory on print area) */}
          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 mb-6">
            <h1 className="text-center font-extrabold text-lg text-indigo-600 dark:text-indigo-400 tracking-tight leading-tight uppercase mb-4">
              MODUL AJAR & RENCANA PELAKSANAAN PEMBELAJARAN
            </h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-xs">
              <div><strong>Satuan Pendidikan:</strong> {plan.identitas.namaSekolah}</div>
              <div><strong>Jenjang / Fase:</strong> {plan.identitas.jenjang} / Fase {plan.identitas.fase}</div>
              <div><strong>Kelas / Paralel:</strong> Kelas {plan.identitas.kelas} / Rombel {plan.identitas.paralel}</div>
              <div><strong>Mata Pelajaran:</strong> {subjects}</div>
              <div><strong>Kurikulum:</strong> {plan.identitas.kurikulum}</div>
              <div><strong>Semester / TP:</strong> Semester {plan.identitas.semester} / {plan.identitas.tahunPelajaran}</div>
              <div><strong>Nama Guru:</strong> {plan.identitas.namaGuru} (NIP: {plan.identitas.nipGuru})</div>
              <div><strong>Kepala Sekolah:</strong> {plan.identitas.namaKepsek} (NIP: {plan.identitas.nipKepsek})</div>
              <div><strong>Alokasi Waktu:</strong> {plan.identitas.jamPelajaran} ({plan.identitas.durasiJP} menit/JP)</div>
              <div><strong>Jumlah Siswa:</strong> {plan.identitas.jumlahSiswa} Siswa</div>
            </div>
          </div>

          {/* TAB 1: CONSTRUCTIVE DESIGNS & TABLE STEPS */}
          {activeTab === 'inti' && (
            <div className="flex flex-col gap-6">
              {/* Karakteristik Peserta Didik */}
              {plan.karakteristikPesertaDidik && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <h3 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    A. Identifikasi Karakteristik Peserta Didik
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {plan.karakteristikPesertaDidik}
                  </p>
                </div>
              )}

              {/* Analisis Materi Pelajaran */}
              {plan.analisisMateriPelajaran && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <h3 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    Analisis Materi Pelajaran
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {plan.analisisMateriPelajaran}
                  </p>
                </div>
              )}

              {/* Dimensi Profil Lulusan */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-2">
                  Dimensi Profil Lulusan
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-600 dark:text-slate-400 mb-1">Profil Pelajar Pancasila (PPP):</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {plan.dimensiProfilLulusan.pancasila.map((p, i) => (
                        <span key={i} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-bold text-slate-500">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                  {plan.dimensiProfilLulusan.kaih && plan.dimensiProfilLulusan.kaih.length > 0 && (
                    <div>
                      <h4 className="font-bold text-slate-600 dark:text-slate-400 mb-1">7 KAIH (Khusus Kokurikuler):</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {plan.dimensiProfilLulusan.kaih.map((k, i) => (
                          <span key={i} className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950/40 rounded text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* B. Desain Pembelajaran */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-3">
                  B. Desain Pembelajaran
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/20 rounded-lg">
                    <strong className="block text-indigo-600 dark:text-indigo-400 mb-1">Tujuan Pembelajaran:</strong>
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{plan.desainPembelajaran.tujuanPembelajaran}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/20 rounded-lg">
                    <strong className="block text-indigo-600 dark:text-indigo-400 mb-1">Praktik Pedagogis (Diferensiasi):</strong>
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{plan.desainPembelajaran.praktikPedagogis}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/20 rounded-lg">
                    <strong className="block text-indigo-600 dark:text-indigo-400 mb-1">Lingkungan Belajar:</strong>
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{plan.desainPembelajaran.lingkunganBelajar}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/20 rounded-lg">
                    <strong className="block text-indigo-600 dark:text-indigo-400 mb-1">Pemanfaatan Digital:</strong>
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{plan.desainPembelajaran.pemanfaatanDigital}</p>
                  </div>
                </div>
              </div>

              {/* Tabel Tahapan Belajar (Beautiful Table Layout) */}
              <div>
                <h3 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-3">
                  Langkah-Langkah & Skenario Kegiatan Belajar
                </h3>
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-950/30 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider">
                        <th className="p-3 font-bold w-[100px]">Tahapan</th>
                        <th className="p-3 font-bold w-[180px]">Sintaks / Kondisi</th>
                        <th className="p-3 font-bold">Uraian Kegiatan Belajar</th>
                        <th className="p-3 font-bold w-[100px]">Waktu</th>
                        <th className="p-3 font-bold w-[150px]">Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {plan.tabelKegiatanBelajar.map((step, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                          <td className="p-3 font-bold align-top">
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                              step.tahapan === 'Awal' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' :
                              step.tahapan === 'Inti' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' :
                              'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                            }`}>
                              {step.tahapan}
                            </span>
                          </td>
                          <td className="p-3 font-bold text-indigo-600 dark:text-indigo-400 align-top">{step.sintaks}</td>
                          <td className="p-3 whitespace-pre-line leading-relaxed align-top text-slate-600 dark:text-slate-300">{step.kegiatan}</td>
                          <td className="p-3 font-medium text-slate-400 align-top">{step.alokasiWaktu}</td>
                          <td className="p-3 text-slate-500 align-top italic">{step.keterangan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RESOURCES & ASSESSMENT */}
          {activeTab === 'asesmen' && (
            <div className="flex flex-col gap-6">
              {/* Media dan Sumber Belajar */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                <div>
                  <h3 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-2">
                    Media Belajar yang Digunakan
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
                    {plan.mediaDanSumber.media.map((med, i) => (
                      <li key={i}>{med}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-2">
                    Sumber Belajar Pendukung
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
                    {plan.mediaDanSumber.sumber.map((sum, i) => (
                      <li key={i}>{sum}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Asesmen & Penilaian */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-3">
                  Strategi Asesmen & Penilaian Hasil Belajar
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs mb-4">
                  <div className="p-3 bg-amber-500/5 rounded-lg border border-amber-500/10">
                    <strong className="block text-amber-600 dark:text-amber-400 mb-1">1. Sikap Afektif:</strong>
                    <p className="text-slate-500 leading-relaxed whitespace-pre-wrap">{plan.asesmen.sikapAfektif}</p>
                  </div>
                  <div className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                    <strong className="block text-emerald-600 dark:text-emerald-400 mb-1">2. Keterampilan Psikomotor:</strong>
                    <p className="text-slate-500 leading-relaxed whitespace-pre-wrap">{plan.asesmen.keterampilanPsikomotor}</p>
                  </div>
                  <div className="p-3 bg-rose-500/5 rounded-lg border border-rose-500/10">
                    <strong className="block text-rose-600 dark:text-rose-400 mb-1">3. Penilaian Kognitif:</strong>
                    <p className="text-slate-500 leading-relaxed whitespace-pre-wrap">{plan.asesmen.penilaianKognitif}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/20 rounded-lg">
                    <strong className="block text-slate-600 dark:text-slate-400 mb-1">Asesmen Formatif (Proses):</strong>
                    <p className="text-slate-500 leading-relaxed whitespace-pre-wrap">{plan.asesmen.formatif}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/20 rounded-lg">
                    <strong className="block text-slate-600 dark:text-slate-400 mb-1">Asesmen Sumatif (Akhir):</strong>
                    <p className="text-slate-500 leading-relaxed whitespace-pre-wrap">{plan.asesmen.sumatif}</p>
                  </div>
                </div>
              </div>

              {/* Glosarium KBBI */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-2">
                  Glosarium Istilah Penting (Mengacu KBBI)
                </h3>
                <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  {plan.glosarium.map((item, i) => (
                    <div key={i} className="py-2.5 flex flex-col sm:flex-row gap-1">
                      <dt className="font-extrabold text-indigo-600 dark:text-indigo-400 sm:w-1/4">{item.istilah}</dt>
                      <dd className="text-slate-600 dark:text-slate-300 sm:w-3/4">{item.arti}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}

          {/* TAB 3: THE NINE APPENDIXES */}
          {activeTab === 'lampiran' && (
            <div className="flex flex-col gap-6">
              
              {/* Internal Appendix Selector Button Ribbon */}
              <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                {Array.from({ length: 9 }, (_, i) => i + 1).map((idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveAppendix(idx)}
                    className={`px-2.5 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                      activeAppendix === idx
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-500 hover:bg-slate-200/50 dark:hover:bg-slate-950/80'
                    }`}
                  >
                    Lampiran {idx}
                  </button>
                ))}
              </div>

              {/* Appendix Content Renderer */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/10 min-h-[300px]">
                
                {/* 1. LKPD */}
                {activeAppendix === 1 && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h4 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-1">LAMPIRAN 1: Lembar Kerja Peserta Didik (LKPD)</h4>
                      <p className="text-[11px] text-slate-400">Ringkasan materi penting serta panduan tugas mandiri/kelompok</p>
                    </div>

                    <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      <strong className="block text-slate-800 dark:text-slate-100 mb-1.5 text-sm border-b pb-1">I. Ringkasan Materi Penting</strong>
                      <p className="whitespace-pre-wrap">{plan.lampiran.lkpd.ringkasanMateri}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 leading-relaxed text-slate-600 dark:text-slate-300">
                        <strong className="block text-indigo-600 dark:text-indigo-400 mb-1">II. Kegiatan Kelompok</strong>
                        <p className="whitespace-pre-wrap">{plan.lampiran.lkpd.kegiatanKelompok}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 leading-relaxed text-slate-600 dark:text-slate-300">
                        <strong className="block text-indigo-600 dark:text-indigo-400 mb-1">III. Kegiatan Individu</strong>
                        <p className="whitespace-pre-wrap">{plan.lampiran.lkpd.kegiatanIndividu}</p>
                      </div>
                    </div>

                    {/* SVG Diagram Preview */}
                    {plan.lampiran.lkpd.diagramSvg && (
                      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center">
                        <strong className="block text-center text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Infografis & Visual Alur Materi (Rendered SVG)</strong>
                        <div 
                          className="w-full max-w-xl border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm"
                          dangerouslySetInnerHTML={{ __html: plan.lampiran.lkpd.diagramSvg }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Lembar Penilaian */}
                {activeAppendix === 2 && (
                  <div className="flex flex-col gap-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    <div>
                      <h4 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-1">LAMPIRAN 2: Lembar Penilaian Formatif & Sumatif</h4>
                      <p className="text-[11px] text-slate-400">Instrumen rubrik penilaian beserta pembobotan skoring akhir</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                        <strong className="block text-indigo-600 dark:text-indigo-400 mb-1">Rubrik Penilaian Formatif:</strong>
                        <p className="whitespace-pre-wrap">{plan.lampiran.lembarPenilaian.formatif}</p>
                      </div>
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                        <strong className="block text-indigo-600 dark:text-indigo-400 mb-1">Rubrik Penilaian Sumatif:</strong>
                        <p className="whitespace-pre-wrap">{plan.lampiran.lembarPenilaian.sumatif}</p>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-950/20 rounded-xl border border-slate-200 dark:border-slate-800">
                      <strong className="block text-slate-700 dark:text-slate-300 mb-1">Metodologi & Aturan Skoring Akhir:</strong>
                      <p className="whitespace-pre-wrap">{plan.lampiran.lembarPenilaian.skoring}</p>
                    </div>
                  </div>
                )}

                {/* 3. Kisi-Kisi Soal Sumatif */}
                {activeAppendix === 3 && (
                  <div className="flex flex-col gap-4">
                    <div>
                      <h4 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-1">LAMPIRAN 3: Kisi-Kisi Soal Evaluasi Sumatif</h4>
                      <p className="text-[11px] text-slate-400">Pemetaan level kognitif taksonomi Bloom-Anderson, jenis soal, dan bobot poin</p>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-100 dark:bg-slate-950/30 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider">
                            <th className="p-2.5 font-bold w-[60px]">No Soal</th>
                            <th className="p-2.5 font-bold w-[200px]">Indikator Soal</th>
                            <th className="p-2.5 font-bold w-[120px]">Level Kognitif</th>
                            <th className="p-2.5 font-bold w-[120px]">Jenis Soal</th>
                            <th className="p-2.5 font-bold">Rincian Pertanyaan</th>
                            <th className="p-2.5 font-bold w-[150px]">Kunci Jawaban</th>
                            <th className="p-2.5 font-bold w-[60px]">Poin</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                          {plan.lampiran.kisiKisiSoal.map((soal, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                              <td className="p-2.5 font-bold text-center align-top">{soal.nomor}</td>
                              <td className="p-2.5 align-top">{soal.indikator}</td>
                              <td className="p-2.5 align-top text-indigo-600 dark:text-indigo-400 font-semibold">{soal.levelKognitif}</td>
                              <td className="p-2.5 align-top font-medium">{soal.jenis}</td>
                              <td className="p-2.5 align-top leading-relaxed text-slate-600 dark:text-slate-300">
                                <div>{soal.rincianSoal}</div>
                                {soal.pilihanJawaban && soal.pilihanJawaban.length > 0 && (
                                  <div className="mt-1.5 space-y-0.5 text-[11px] text-slate-400 pl-2 border-l border-dashed border-slate-200 dark:border-slate-700">
                                    {soal.pilihanJawaban.map((opt, oIdx) => <div key={oIdx}>{opt}</div>)}
                                  </div>
                                )}
                              </td>
                              <td className="p-2.5 align-top font-bold text-emerald-600 dark:text-emerald-400">{soal.kunciJawaban}</td>
                              <td className="p-2.5 align-top font-bold text-center">{soal.poin}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 4. Kartu Soal */}
                {activeAppendix === 4 && (
                  <div className="flex flex-col gap-4">
                    <div>
                      <h4 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-1">LAMPIRAN 4: Kartu Deskripsi Soal</h4>
                      <p className="text-[11px] text-slate-400">Penjelasan stimulus dan uraian kompetensi masing-masing nomor soal</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {plan.lampiran.kartuSoal.map((card, i) => (
                        <div key={i} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                          <div className="flex items-center justify-between border-b pb-1.5 mb-2">
                            <span className="font-extrabold text-indigo-500">KARTU SOAL NOMOR: {card.nomorSoal}</span>
                            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-bold text-slate-500">Tingkat {plan.identitas.jenjang}</span>
                          </div>
                          {card.stimulus && (
                            <div className="mb-2 text-slate-500">
                              <strong>Stimulus Belajar:</strong>
                              <p className="mt-0.5 italic">{card.stimulus}</p>
                            </div>
                          )}
                          <div className="text-slate-600 dark:text-slate-300">
                            <strong>Uraian Kompetensi:</strong>
                            <p className="mt-0.5 whitespace-pre-wrap">{card.uraian}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Bentuk Cetak Soal */}
                {activeAppendix === 5 && (
                  <div className="flex flex-col gap-4">
                    <div>
                      <h4 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-1">LAMPIRAN 5: Lembar Ujian Sekolah Siap Cetak</h4>
                      <p className="text-[11px] text-slate-400">Lembaran naskah soal lengkap dengan kop pengenal siap digandakan ke siswa</p>
                    </div>

                    <pre className="p-4 rounded-xl bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 text-xs font-mono whitespace-pre-wrap text-slate-600 dark:text-slate-300 leading-relaxed overflow-x-auto">
                      {plan.lampiran.cetakSoal}
                    </pre>
                  </div>
                )}

                {/* 6. Lembar Umpan-Balik */}
                {activeAppendix === 6 && (
                  <div className="flex flex-col gap-4">
                    <div>
                      <h4 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-1">LAMPIRAN 6: Lembar Refleksi & Umpan-Balik Siswa</h4>
                      <p className="text-[11px] text-slate-400">Pertanyaan reflektif timbal balik untuk menyempurnakan kenyamanan mengajar selanjutnya</p>
                    </div>

                    <pre className="p-4 rounded-xl bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 text-xs font-mono whitespace-pre-wrap text-slate-600 dark:text-slate-300 leading-relaxed">
                      {plan.lampiran.lembarUmpanBalik}
                    </pre>
                  </div>
                )}

                {/* 7. Lembar Portofolio */}
                {activeAppendix === 7 && (
                  <div className="flex flex-col gap-4">
                    <div>
                      <h4 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-1">LAMPIRAN 7: Lembar Portofolio Hasil Karya Terbaik</h4>
                      <p className="text-[11px] text-slate-400">Arsip pencatatan karya kreatif yang berhasil dikumpulkan siswa</p>
                    </div>

                    <pre className="p-4 rounded-xl bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 text-xs font-mono whitespace-pre-wrap text-slate-600 dark:text-slate-300 leading-relaxed">
                      {plan.lampiran.lembarPortofolio}
                    </pre>
                  </div>
                )}

                {/* 8. Lembar Prompt Presentasi */}
                {activeAppendix === 8 && (
                  <div className="flex flex-col gap-4">
                    <div>
                      <h4 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-1">LAMPIRAN 8: Lembar Prompt AI untuk Pembuatan Presentasi Slide</h4>
                      <p className="text-[11px] text-slate-400">Prompt rekayasa instruksi siap pakai untuk di-copy ke ChatGPT/Gemini eksternal demi pembuatan media visual instan</p>
                    </div>

                    <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-xs leading-relaxed">
                      <strong className="block text-indigo-600 dark:text-indigo-400 mb-2">Salin Prompt AI Berikut:</strong>
                      <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px] whitespace-pre-wrap rounded-lg select-all">
                        {plan.lampiran.promptAiPresentasi}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2">
                        *Klik ganda pada kotak teks di atas untuk menyalin prompt secara instan dan menghemat waktu penyusunan slide Anda.
                      </p>
                    </div>
                  </div>
                )}

                {/* 9. Lembar Penilaian Siswa */}
                {activeAppendix === 9 && (
                  <div className="flex flex-col gap-4">
                    <div>
                      <h4 className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider mb-1">LAMPIRAN 9: Daftar Baris Penilaian Otomatis Siswa ({plan.identitas.jumlahSiswa} Baris)</h4>
                      <p className="text-[11px] text-slate-400">Tabel entri nilai manual siap cetak sesuai jumlah siswa aktif</p>
                    </div>

                    <div className="max-h-[300px] overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
                      <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px] font-mono p-3 space-y-1">
                        {plan.lampiran.lembarPenilaianSiswa.barisSiswa.map((line, idx) => (
                          <li key={idx} className="py-1 text-slate-500 dark:text-slate-400 hover:text-indigo-500">
                            {line}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
