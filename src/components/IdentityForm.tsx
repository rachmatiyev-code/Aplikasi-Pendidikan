import React from 'react';
import { SchoolIdentity } from '../types';
import { School, Award, Calendar, BookOpen, GraduationCap } from 'lucide-react';

interface IdentityFormProps {
  identity: SchoolIdentity;
  onChange: (field: keyof SchoolIdentity, value: any) => void;
  darkMode: boolean;
}

export default function IdentityForm({ identity, onChange, darkMode }: IdentityFormProps) {
  // Generate letter choices for Fase A to Z and Paralel A to Z
  const phases = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)); // A - Z
  const paralels = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)); // A - Z

  // Map levels based on selection
  const getGrades = () => {
    if (identity.jenjang === 'SD') return ['I', 'II', 'III', 'IV', 'V', 'VI'];
    if (identity.jenjang === 'SMP') return ['VII', 'VIII', 'IX'];
    return ['X', 'XI', 'XII'];
  };

  return (
    <div className={`p-5 rounded-xl border transition-all ${
      darkMode 
        ? 'bg-slate-900 border-slate-800 text-slate-100 shadow-xl' 
        : 'bg-white border-slate-200 text-slate-800 shadow-sm'
    }`}>
      {/* Geometric Header Accent */}
      <h3 className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-4 flex items-center gap-2">
        <span className="w-4 h-[2px] bg-indigo-600 dark:bg-indigo-400"></span> Identitas Sekolah & Guru
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Nama Sekolah */}
        <div className="md:col-span-2">
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Nama Sekolah / Satuan Pendidikan
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: SMA Negeri 1 Jakarta"
            value={identity.namaSekolah}
            onChange={(e) => onChange('namaSekolah', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
          />
        </div>

        {/* Jenjang */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Jenjang
          </label>
          <div className="grid grid-cols-3 gap-1">
            {(['SD', 'SMP', 'SMA'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  onChange('jenjang', lvl);
                  // Auto set default grade based on jenjang
                  const firstGrade = lvl === 'SD' ? 'I' : lvl === 'SMP' ? 'VII' : 'X';
                  onChange('kelas', firstGrade);
                }}
                className={`py-1.5 text-xs font-bold rounded border transition-all ${
                  identity.jenjang === lvl
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Fase */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Fase Kurikulum
          </label>
          <select
            value={identity.fase}
            onChange={(e) => onChange('fase', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-indigo-500 outline-none"
          >
            {phases.map((char) => (
              <option key={char} value={char}>Fase {char}</option>
            ))}
          </select>
        </div>

        {/* Kelas */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Kelas
          </label>
          <select
            value={identity.kelas}
            onChange={(e) => onChange('kelas', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-indigo-500 outline-none"
          >
            {getGrades().map((grd) => (
              <option key={grd} value={grd}>Kelas {grd}</option>
            ))}
          </select>
        </div>

        {/* Paralel */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Paralel / Rombel
          </label>
          <select
            value={identity.paralel}
            onChange={(e) => onChange('paralel', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-indigo-500 outline-none"
          >
            {paralels.map((char) => (
              <option key={char} value={char}>Rombel {char}</option>
            ))}
          </select>
        </div>

        {/* Kurikulum */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Kurikulum
          </label>
          <select
            value={identity.kurikulum}
            onChange={(e) => onChange('kurikulum', e.target.value as any)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-indigo-500 outline-none"
          >
            <option value="Kurikulum Merdeka">Kurikulum Merdeka</option>
            <option value="K-13">Kurikulum 2013 (K-13)</option>
            <option value="Kombinasi">Kurikulum Kombinasi</option>
          </select>
        </div>

        {/* Semester */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Semester
          </label>
          <div className="grid grid-cols-2 gap-1">
            {(['Ganjil', 'Genap'] as const).map((sem) => (
              <button
                key={sem}
                type="button"
                onClick={() => onChange('semester', sem)}
                className={`py-1.5 text-xs font-bold rounded border transition-all ${
                  identity.semester === sem
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {sem}
              </button>
            ))}
          </div>
        </div>

        {/* Tahun Pelajaran */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Tahun Pelajaran
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: 2023/2024"
            value={identity.tahunPelajaran}
            onChange={(e) => onChange('tahunPelajaran', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-indigo-500 outline-none"
          />
        </div>

        {/* Nama Guru & NIP */}
        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              Nama Guru Pengampu
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Drs. Bambang Hariyanto"
              value={identity.namaGuru}
              onChange={(e) => onChange('namaGuru', e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              NIP Guru
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: 197805122005011002"
              value={identity.nipGuru}
              onChange={(e) => onChange('nipGuru', e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        {/* Nama Kepala Sekolah & NIP */}
        <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              Nama Kepala Sekolah
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: H. Ahmad Dahlan, M.Pd"
              value={identity.namaKepsek}
              onChange={(e) => onChange('namaKepsek', e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              NIP Kepala Sekolah
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: 196501011990021001"
              value={identity.nipKepsek}
              onChange={(e) => onChange('nipKepsek', e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
