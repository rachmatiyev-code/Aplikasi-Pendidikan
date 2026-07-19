import React from 'react';
import { LessonPlanInputs } from '../types';

interface LessonPlanFormProps {
  inputs: LessonPlanInputs;
  onChange: (field: keyof LessonPlanInputs, value: any) => void;
  darkMode: boolean;
}

export default function LessonPlanForm({ inputs, onChange, darkMode }: LessonPlanFormProps) {
  return (
    <div className={`p-5 rounded-xl border transition-all ${
      darkMode 
        ? 'bg-slate-900 border-slate-800 text-slate-100 shadow-xl' 
        : 'bg-white border-slate-200 text-slate-800 shadow-sm'
    }`}>
      {/* Geometric Header Accent */}
      <h3 className="text-[11px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-4 flex items-center gap-2">
        <span className="w-4 h-[2px] bg-amber-600 dark:bg-amber-400"></span> Desain Pembelajaran
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Capaian Pembelajaran */}
        <div className="md:col-span-2">
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Capaian Pembelajaran (CP)
          </label>
          <textarea
            required
            rows={2}
            placeholder="Ketik Capaian Pembelajaran resmi dari Kemendikbudristek..."
            value={inputs.capaianPembelajaran}
            onChange={(e) => onChange('capaianPembelajaran', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-amber-500 outline-none transition-all min-h-[50px]"
          />
        </div>

        {/* Elemen CP */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Elemen Capaian Pembelajaran
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Pemahaman Konsep; Keterampilan Proses"
            value={inputs.elemenCP}
            onChange={(e) => onChange('elemenCP', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
          />
        </div>

        {/* Tujuan Pembelajaran */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Tujuan Pembelajaran (TP)
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Peserta didik dapat menganalisis dan membandingkan unsur..."
            value={inputs.tujuanPembelajaran}
            onChange={(e) => onChange('tujuanPembelajaran', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
          />
        </div>

        {/* Materi Pokok */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Materi Pokok Esensial
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Pembagian Pecahan Campuran; Sistem Pernapasan Manusia"
            value={inputs.materiPokok}
            onChange={(e) => onChange('materiPokok', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
          />
        </div>

        {/* Cara Penilaian */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Metode & Cara Penilaian
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Penilaian tertulis (kognitif), observasi perilaku (afektif), unjuk kerja (psikomotor)"
            value={inputs.caraPenilaian}
            onChange={(e) => onChange('caraPenilaian', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
          />
        </div>

        {/* Pendekatan Pembelajaran */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            PENDEKATAN
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Deep Learning; STEM; Saintifik; Kombinasi"
            value={inputs.pendekatan}
            onChange={(e) => onChange('pendekatan', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
          />
        </div>

        {/* Model Pembelajaran */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            MODEL
          </label>
          <select
            value={inputs.modelPembelajaran}
            onChange={(e) => onChange('modelPembelajaran', e.target.value as any)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-amber-500 outline-none"
          >
            <option value="Problem Based Learning">Problem Based Learning</option>
            <option value="Project Based Learning">Project Based Learning</option>
            <option value="Discovery Learning">Discovery Learning</option>
            <option value="Inquiry Learning">Inquiry Learning</option>
          </select>
        </div>

        {/* Media Belajar */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Media Belajar
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Proyektor, Kartu Angka, Alat Peraga, Simulasi Phet"
            value={inputs.mediaBelajar}
            onChange={(e) => onChange('mediaBelajar', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
          />
        </div>

        {/* Sumber Belajar */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Sumber Belajar
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Buku Siswa Kemendikbud, Situs Pembelajaran ID, Artikel Jurnal, Wikipedia"
            value={inputs.sumberBelajar}
            onChange={(e) => onChange('sumberBelajar', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
          />
        </div>

        {/* Prompt Kegiatan Belajar / AI Keyword */}
        <div className="md:col-span-2">
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            AI PROMPT / KEYWORD MATERI
          </label>
          <textarea
            rows={2}
            placeholder="Analisis Data dan Big Data dalam kehidupan sehari-hari disertai contoh studi kasus perbankan digital."
            value={inputs.promptKegiatanBelajar}
            onChange={(e) => onChange('promptKegiatanBelajar', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-amber-500 outline-none transition-all min-h-[50px] resize-none"
          />
        </div>
      </div>
    </div>
  );
}
