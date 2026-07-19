import React from 'react';
import { SubjectIdentity } from '../types';
import { BookOpen, Clock, Users } from 'lucide-react';

interface SubjectFormProps {
  subject: SubjectIdentity;
  onChange: (field: keyof SubjectIdentity, value: any) => void;
  jumlahSiswa: number;
  onChangeJumlahSiswa: (val: number) => void;
  darkMode: boolean;
}

export default function SubjectForm({
  subject,
  onChange,
  jumlahSiswa,
  onChangeJumlahSiswa,
  darkMode
}: SubjectFormProps) {
  // Split subjects by semicolon to show visual badges
  const subjectBadges = subject.namaMataPelajaran
    ? subject.namaMataPelajaran.split(';').map((s) => s.trim()).filter((s) => s.length > 0)
    : [];

  const handleDurasiClick = (min: number) => {
    onChange('durasiJP', min);
  };

  return (
    <div className={`p-5 rounded-xl border transition-all ${
      darkMode 
        ? 'bg-slate-900 border-slate-800 text-slate-100 shadow-xl' 
        : 'bg-white border-slate-200 text-slate-800 shadow-sm'
    }`}>
      {/* Geometric Header Accent */}
      <h3 className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-2">
        <span className="w-4 h-[2px] bg-emerald-600 dark:bg-emerald-400"></span> Mata Pelajaran & Alokasi JP
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        {/* Nama Mata Pelajaran */}
        <div className="lg:col-span-6 flex flex-col">
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Nama Mata Pelajaran (Gunakan ";" untuk integrasi)
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Informatika; Matematika; P5"
            value={subject.namaMataPelajaran}
            onChange={(e) => onChange('namaMataPelajaran', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-emerald-500 outline-none transition-all font-medium italic"
          />
          
          {/* Badges Container */}
          {subjectBadges.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {subjectBadges.map((badge, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                >
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Jam Pelajaran */}
        <div className="lg:col-span-3 flex flex-col">
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Alokasi Waktu
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: 3 x 45 Menit"
            value={subject.jamPelajaran}
            onChange={(e) => onChange('jamPelajaran', e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
          />
        </div>

        {/* Durasi JP */}
        <div className="lg:col-span-3 flex flex-col">
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
            Durasi (Menit)
          </label>
          <div className="grid grid-cols-4 gap-1">
            {[30, 35, 40, 45].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => handleDurasiClick(mins)}
                className={`py-1.5 text-xs font-bold rounded border transition-all ${
                  subject.durasiJP === mins
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {mins}'
              </button>
            ))}
          </div>
        </div>

        {/* Jumlah Siswa */}
        <div className="lg:col-span-12 flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 mt-1 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold leading-tight">Jumlah Peserta Didik Aktif</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Menentukan jumlah baris penilaian otomatis pada Lampiran 9
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeJumlahSiswa(Math.max(1, jumlahSiswa - 1))}
              className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-950 text-xs font-bold transition-all text-slate-700 dark:text-slate-300"
            >
              -
            </button>
            <input
              type="number"
              min="1"
              max="150"
              value={jumlahSiswa}
              onChange={(e) => onChangeJumlahSiswa(Math.max(1, Number(e.target.value)))}
              className="w-14 text-center py-1 text-xs font-bold rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none text-slate-800 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => onChangeJumlahSiswa(Math.min(150, jumlahSiswa + 1))}
              className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-950 text-xs font-bold transition-all text-slate-700 dark:text-slate-300"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
