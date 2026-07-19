import React, { useState } from 'react';
import { User, Mail, Plus, Trash2, Cloud, RefreshCw, UserCheck } from 'lucide-react';
import { UserProfile } from '../types';

interface LoginScreenProps {
  profiles: UserProfile[];
  activeProfile: UserProfile | null;
  onSelectProfile: (id: string) => void;
  onAddProfile: (profile: Omit<UserProfile, 'id'>) => void;
  onEraseProfile: (id: string) => void;
  onGoogleLogin: () => void;
  googleUser: any;
  onLogoutGoogle: () => void;
  isSyncing: boolean;
  onManualSync: () => void;
  darkMode: boolean;
}

export default function LoginScreen({
  profiles,
  activeProfile,
  onSelectProfile,
  onAddProfile,
  onEraseProfile,
  onGoogleLogin,
  googleUser,
  onLogoutGoogle,
  isSyncing,
  onManualSync,
  darkMode
}: LoginScreenProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [authMethod, setAuthMethod] = useState<'google' | 'email'>('email');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDisplayName || !newEmail) return;
    onAddProfile({
      displayName: newDisplayName,
      email: newEmail,
      authMethod: authMethod
    });
    setNewDisplayName('');
    setNewEmail('');
    setShowAddForm(false);
  };

  return (
    <div id="login-section" className={`p-5 rounded-xl border transition-all ${
      darkMode 
        ? 'bg-slate-900 border-slate-800 text-slate-100 shadow-xl' 
        : 'bg-white border-slate-200 text-slate-800 shadow-sm'
    }`}>
      {/* Geometric Header Accent */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-3 border-b border-dashed border-slate-200 dark:border-slate-800">
        <h3 className="text-[11px] font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-widest flex items-center gap-2">
          <span className="w-4 h-[2px] bg-cyan-600 dark:bg-cyan-400"></span> Profil Pengampu & Google Drive
        </h3>

        {/* Cloud Sync Status */}
        {activeProfile && (
          <div className="flex items-center gap-2">
            <button
              onClick={onManualSync}
              disabled={isSyncing}
              className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded border transition-all ${
                isSyncing 
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed' 
                  : 'bg-cyan-50 dark:bg-cyan-950/20 hover:bg-cyan-100 dark:hover:bg-cyan-900/40 text-cyan-600 dark:text-cyan-400 border-cyan-500/20'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Sinkronisasi...' : 'Sinkronisasi Manual'}
            </button>
            <div className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border ${
              googleUser 
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' 
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
            }`}>
              <Cloud className="w-3.5 h-3.5" />
              {googleUser ? 'Cloud Terkoneksi' : 'Lokal Saja'}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Selector */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Pilih Profil Aktif ({profiles.length})
          </label>
          
          {profiles.length === 0 ? (
            <div className="p-6 text-center rounded border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
              <User className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Belum ada profil lokal.</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 rounded shadow-sm transition"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Profil Baru
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 max-h-[180px] overflow-y-auto pr-1">
              {profiles.map((prof) => {
                const isActive = activeProfile?.id === prof.id;
                return (
                  <div
                    key={prof.id}
                    className={`flex items-center justify-between p-2 rounded border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500/5 border-cyan-500 dark:border-cyan-400'
                        : 'bg-slate-50 dark:bg-slate-950/20 hover:bg-slate-100 dark:hover:bg-slate-950/40 border-slate-200 dark:border-slate-800'
                    }`}
                    onClick={() => onSelectProfile(prof.id)}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded ${
                        isActive 
                          ? 'bg-cyan-500 text-white shadow-sm' 
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                      }`}>
                        {isActive ? <UserCheck className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold leading-tight">{prof.displayName}</h4>
                        <span className="text-[10px] text-slate-400">{prof.email} • {prof.authMethod}</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEraseProfile(prof.id);
                      }}
                      className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded transition"
                      title="Hapus Profil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {profiles.length > 0 && !showAddForm && (
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center justify-center gap-1 py-1.5 rounded border border-dashed border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950/10 text-xs font-semibold text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Profil Pengguna Lain
            </button>
          )}
        </div>

        {/* Google / Email Login Integration */}
        <div className="lg:col-span-5 flex flex-col gap-3 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 lg:pl-5 pt-4 lg:pt-0 justify-center">
          <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Google Drive Cloud Storage
          </label>
          
          {googleUser ? (
            <div className="p-4 rounded border border-emerald-500/20 bg-emerald-500/5 text-center">
              <div className="w-9 h-9 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold mb-1 shadow-sm text-xs">
                {googleUser.displayName?.charAt(0) || googleUser.email?.charAt(0) || 'G'}
              </div>
              <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-400">{googleUser.displayName}</h4>
              <p className="text-[10px] text-slate-400">{googleUser.email}</p>
              
              <button
                onClick={onLogoutGoogle}
                className="mt-3 w-full py-1 text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20 rounded transition"
              >
                Disconnect Google Drive
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Hubungkan dengan Google Drive untuk otomatis menyinkronkan berkas modul ajar Anda ke folder khusus mata pelajaran secara otomatis.
              </p>
              <button
                onClick={onGoogleLogin}
                className="gsi-material-button w-full"
                id="google-signin-btn"
              >
                <div className="gsi-material-button-state"></div>
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                      <path fill="none" d="M0 0h48v48H0z"></path>
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents text-slate-700 font-bold text-xs">Koneksikan Google Drive</span>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add New Profile Modal/Collapse */}
      {showAddForm && (
        <div className="mt-4 p-4 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40">
          <h3 className="text-xs font-bold mb-3 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-cyan-500" /> Buat Profil Baru
          </h3>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">NAMA LENGKAP PENGGUNA</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Drs. Bambang Hariyanto"
                  value={newDisplayName}
                  onChange={(e) => setNewDisplayName(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-cyan-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">EMAIL PRIBADI/SEKOLAH</label>
                <input
                  type="email"
                  required
                  placeholder="Contoh: bambang@sekolah.sch.id"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 focus:ring-1 focus:ring-cyan-500 outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-1">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-1 text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 rounded transition"
              >
                Simpan Profil
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
