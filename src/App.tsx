import React, { useState, useEffect, useRef } from 'react';
import { 
  initAuth, googleSignIn, logout, getAccessToken 
} from './firebase';
import { 
  saveLessonPlanToDrive, saveBackupToDrive, loadBackupFromDrive 
} from './googleDriveHelper';
import { 
  UserProfile, SchoolIdentity, SubjectIdentity, LessonPlanInputs, LessonPlanData, BackupData 
} from './types';
import LoginScreen from './components/LoginScreen';
import IdentityForm from './components/IdentityForm';
import SubjectForm from './components/SubjectForm';
import LessonPlanForm from './components/LessonPlanForm';
import LivePreview from './components/LivePreview';
import { 
  Sparkles, StopCircle, RefreshCw, Moon, Sun, ShieldAlert, Code2, Copy, Check, Save, ListRestart 
} from 'lucide-react';

const INITIAL_IDENTITY: SchoolIdentity = {
  jenjang: 'SD',
  namaSekolah: '',
  fase: 'A',
  kelas: 'I',
  paralel: 'A',
  namaGuru: '',
  nipGuru: '-',
  namaKepsek: '',
  nipKepsek: '-',
  kurikulum: 'Kurikulum Merdeka',
  semester: 'Ganjil',
  tahunPelajaran: '2026/2027',
};

const INITIAL_SUBJECT: SubjectIdentity = {
  namaMataPelajaran: '',
  jamPelajaran: '3 x JP',
  durasiJP: 35,
};

const INITIAL_INPUTS: LessonPlanInputs = {
  capaianPembelajaran: '',
  elemenCP: '',
  tujuanPembelajaran: '',
  materiPokok: '',
  caraPenilaian: 'Tes Tertulis & Observasi Kinerja',
  pendekatan: 'Deep Learning',
  modelPembelajaran: 'Problem Based Learning',
  mediaBelajar: 'Laptop, LCD Proyektor, Bahan Ajar Visual',
  sumberBelajar: 'Buku Guru Kemendikbudristek Kelas IV, Situs Belajar Kemendikbud',
  promptKegiatanBelajar: '',
};

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [activeProfile, setActiveProfile] = useState<UserProfile | null>(null);
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);

  // Form Inputs
  const [identity, setIdentity] = useState<SchoolIdentity>(INITIAL_IDENTITY);
  const [subject, setSubject] = useState<SubjectIdentity>(INITIAL_SUBJECT);
  const [planInputs, setPlanInputs] = useState<LessonPlanInputs>(INITIAL_INPUTS);
  const [jumlahSiswa, setJumlahSiswa] = useState<number>(28);

  // Saved / Active Lesson Plan
  const [savedPlans, setSavedPlans] = useState<any[]>([]);
  const [activePlan, setActivePlan] = useState<LessonPlanData | null>(null);

  // Status variables
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [providerId, setProviderId] = useState<string>('gemini-3.5-flash');
  const [simulateQuotaExceeded, setSimulateQuotaExceeded] = useState<boolean>(false);
  
  // API Developer Integration info
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [showDeveloperApi, setShowDeveloperApi] = useState<boolean>(false);

  // Abort control for stopping generation
  const abortControllerRef = useRef<AbortController | null>(null);

  // Toggle Dark Mode Classes
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Load local data on mount
  useEffect(() => {
    const localProfiles = localStorage.getItem('rencana_ajar_profiles');
    const localActiveId = localStorage.getItem('rencana_ajar_active_id');
    const localPlans = localStorage.getItem('rencana_ajar_plans');
    
    if (localProfiles) {
      const parsed = JSON.parse(localProfiles);
      setProfiles(parsed);
      if (localActiveId) {
        const found = parsed.find((p: any) => p.id === localActiveId);
        if (found) setActiveProfile(found);
      }
    }

    if (localPlans) {
      setSavedPlans(JSON.parse(localPlans));
    }

    // Auto load current theme
    const theme = localStorage.getItem('rencana_ajar_theme');
    if (theme === 'light') setDarkMode(false);

    // Initial Firebase Auth check
    initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      }
    );
  }, []);

  // Save state back to local storage
  const saveStateToLocalStorage = (updatedProfiles: UserProfile[], activeId: string | null, updatedPlans: any[]) => {
    localStorage.setItem('rencana_ajar_profiles', JSON.stringify(updatedProfiles));
    if (activeId) {
      localStorage.setItem('rencana_ajar_active_id', activeId);
    } else {
      localStorage.removeItem('rencana_ajar_active_id');
    }
    localStorage.setItem('rencana_ajar_plans', JSON.stringify(updatedPlans));
  };

  // Google OAuth Login
  const handleGoogleLogin = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setGoogleToken(result.accessToken);

        // Auto create active profile if none exists
        const existingEmailProfile = profiles.find(p => p.email === result.user.email);
        if (existingEmailProfile) {
          setActiveProfile(existingEmailProfile);
          localStorage.setItem('rencana_ajar_active_id', existingEmailProfile.id);
        } else {
          const newProf: UserProfile = {
            id: 'prof_' + Date.now(),
            displayName: result.user.displayName || 'Pengguna Google',
            email: result.user.email || '',
            authMethod: 'google'
          };
          const nextProfiles = [...profiles, newProf];
          setProfiles(nextProfiles);
          setActiveProfile(newProf);
          saveStateToLocalStorage(nextProfiles, newProf.id, savedPlans);
        }

        // Trigger auto sync load
        await triggerCloudLoad(result.accessToken);
      }
    } catch (err: any) {
      alert('Login Gagal: ' + err.message);
    }
  };

  const handleLogoutGoogle = async () => {
    await logout();
    setGoogleUser(null);
    setGoogleToken(null);
  };

  // Profile management
  const handleSelectProfile = (id: string) => {
    const found = profiles.find(p => p.id === id);
    if (found) {
      setActiveProfile(found);
      localStorage.setItem('rencana_ajar_active_id', id);
    }
  };

  const handleAddProfile = (p: Omit<UserProfile, 'id'>) => {
    const newProf: UserProfile = {
      id: 'prof_' + Date.now(),
      ...p
    };
    const nextProfiles = [...profiles, newProf];
    setProfiles(nextProfiles);
    setActiveProfile(newProf);
    saveStateToLocalStorage(nextProfiles, newProf.id, savedPlans);
  };

  const handleEraseProfile = (id: string) => {
    const confirmed = window.confirm('Apakah Anda yakin ingin menghapus profil pengguna ini beserta identitas lokalnya?');
    if (!confirmed) return;

    const nextProfiles = profiles.filter(p => p.id !== id);
    setProfiles(nextProfiles);
    
    let nextActive = activeProfile;
    if (activeProfile?.id === id) {
      nextActive = nextProfiles[0] || null;
      setActiveProfile(nextActive);
    }
    saveStateToLocalStorage(nextProfiles, nextActive ? nextActive.id : null, savedPlans);
  };

  // Sync state data as JSON with Google Drive
  const handleManualSync = async () => {
    if (!googleToken) {
      alert('Silakan hubungkan Google Drive Anda terlebih dahulu di menu autentikasi.');
      return;
    }

    setIsSyncing(true);
    try {
      const backupObj: BackupData = {
        timestamp: new Date().toISOString(),
        profiles,
        activeProfileId: activeProfile ? activeProfile.id : null,
        savedLessonPlans: savedPlans
      };

      await saveBackupToDrive(googleToken, JSON.stringify(backupObj, null, 2));
      alert('Sinkronisasi Lintas Perangkat Berhasil! Data lokal Anda telah terunggah secara aman di penyimpanan cloud Google Drive.');
    } catch (err: any) {
      alert('Gagal menyinkronkan data: ' + err.message);
    } finally {
      setIsSyncing(false);
    }
  };

  const triggerCloudLoad = async (token: string) => {
    try {
      const backupText = await loadBackupFromDrive(token);
      if (backupText) {
        const backupObj = JSON.parse(backupText) as BackupData;
        const confirmed = window.confirm('Menemukan file cadangan di Google Drive Anda. Apakah Anda ingin memulihkan dan menggabungkan data modul ajar dari cloud ke perangkat ini?');
        if (confirmed) {
          if (backupObj.profiles && backupObj.profiles.length > 0) {
            setProfiles(backupObj.profiles);
          }
          if (backupObj.savedLessonPlans) {
            setSavedPlans(backupObj.savedLessonPlans);
            if (backupObj.savedLessonPlans.length > 0) {
              setActivePlan(backupObj.savedLessonPlans[0].data);
            }
          }
          alert('Sinkronisasi Berhasil! Data ajar Anda telah dimutakhirkan.');
        }
      }
    } catch (err) {
      console.warn('Gagal mengunduh backup otomatis:', err);
    }
  };

  // AI Generation
  const handleGenerate = async () => {
    if (!activeProfile) {
      alert('Silakan pilih atau tambahkan profil pengguna di bagian atas terlebih dahulu.');
      const loginSect = document.getElementById('login-section');
      if (loginSect) loginSect.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    setIsGenerating(true);
    abortControllerRef.current = new AbortController();

    try {
      const res = await fetch('/api/generate-lesson-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identity,
          subject,
          planInputs,
          jumlahSiswa,
          providerId,
          simulateQuotaExceeded
        }),
        signal: abortControllerRef.current.signal
      });

      if (!res.ok) {
        throw new Error('Gagal memproses pembuatan modul ajar');
      }

      const result = await res.json();
      if (result.success && result.data) {
        setActivePlan(result.data);

        // Store to saved plans list
        const primarySub = subject.namaMataPelajaran.split(';')[0] || 'Mata Pelajaran';
        const planTitle = `${primarySub} Kelas ${identity.kelas} - ${identity.semester}`;
        
        const newPlanItem = {
          id: 'plan_' + Date.now(),
          title: planTitle,
          timestamp: new Date().toLocaleString('id-ID'),
          data: result.data
        };

        const nextPlans = [newPlanItem, ...savedPlans];
        setSavedPlans(nextPlans);
        saveStateToLocalStorage(profiles, activeProfile.id, nextPlans);

        if (result.autoFallbackTriggered) {
          alert(`PEMBERITAHUAN GENERATE AI: Kuota untuk penyedia AI utama habis atau tidak tersedia. Aplikasi telah dialihkan secara otomatis ke penyedia AI gratis cadangan (${result.usedProvider}) untuk menyelesaikan pembuatan modul Anda secara instan.`);
        }
      } else {
        throw new Error(result.errorInfo || 'Format respons AI tidak dikenali');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        alert('Pembuatan modul ajar telah dihentikan oleh guru.');
      } else {
        alert('Pembuatan modul gagal: ' + err.message);
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopGenerate = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  // Google Drive Saving trigger from LivePreview component
  const handleSaveToGoogleDocs = async () => {
    if (!googleToken || !activePlan) throw new Error('Akses Google Drive belum siap');
    const printArea = document.getElementById('lesson-plan-print-area');
    if (!printArea) throw new Error('Gagal merender modul');

    const primarySubject = activePlan.identitas.namaMataPelajaran.split(';')[0] || 'Mata Pelajaran';
    const docName = `Modul_Ajar_${primarySubject}_Kelas_${activePlan.identitas.kelas}_${activePlan.identitas.semester}`;
    const htmlContent = printArea.innerHTML;

    return await saveLessonPlanToDrive(googleToken, primarySubject, docName, htmlContent, 'google-doc');
  };

  const copyApiKeyExample = () => {
    const code = `fetch('https://${window.location.host}/api/generate-lesson-plan', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    identity: { jenjang: 'SMP', namaSekolah: 'SMP Global', kurikulum: 'Kurikulum Merdeka' },
    subject: { namaMataPelajaran: 'Informatika', jamPelajaran: '2 x JP', durasiJP: 40 },
    planInputs: { tujuanPembelajaran: 'Siswa memahami algoritma' }
  })
})`;
    navigator.clipboard.writeText(code);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleResetInputs = () => {
    if (window.confirm('Apakah Anda yakin ingin menyetel ulang semua isian data kembali ke kosong?')) {
      setIdentity(INITIAL_IDENTITY);
      setSubject(INITIAL_SUBJECT);
      setPlanInputs(INITIAL_INPUTS);
      setJumlahSiswa(28);
    }
  };

  return (
    <div className={`min-h-screen font-sans transition-all duration-300 pb-16 ${
      darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Dynamic Geometric Header */}
      <header className={`h-16 flex items-center justify-between px-6 shadow-md shrink-0 text-white sticky top-0 z-50 transition-colors ${
        darkMode ? 'bg-indigo-950 border-b border-indigo-900' : 'bg-indigo-700 shadow-lg'
      }`}>
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center font-extrabold text-indigo-700 text-xl border-2 border-indigo-400">
            AI
          </div>
          <div>
            <h1 className="text-white font-extrabold text-lg leading-none">Rencana Ajar AI</h1>
            <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider mt-0.5">Google Drive Integrated</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* API Info Button */}
          <button
            onClick={() => setShowDeveloperApi(!showDeveloperApi)}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-indigo-800 hover:bg-indigo-600 border border-indigo-900 text-white rounded transition-all cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5" />
            Integrasi API
          </button>

          {activeProfile && (
            <div className="hidden sm:flex flex-col items-end text-right mr-1">
              <span className="text-xs font-bold text-slate-100 leading-none">{activeProfile.displayName}</span>
              <span className="text-[10px] text-indigo-200 mt-1">NIP: {identity.nipGuru || '-'}</span>
            </div>
          )}

          {/* Quick Profile Actions */}
          <div className="flex gap-1 bg-indigo-900/60 p-1 rounded border border-indigo-800/40">
            <button
              onClick={() => {
                const element = document.getElementById('login-section');
                if (element) element.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-2 py-1 text-[10px] font-bold bg-indigo-600 text-white rounded hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              Profil
            </button>
            <button
              onClick={() => {
                if (activeProfile) {
                  handleEraseProfile(activeProfile.id);
                }
              }}
              className="px-2 py-1 text-[10px] font-bold text-indigo-200 hover:bg-rose-600 hover:text-white rounded transition-all cursor-pointer"
              disabled={!activeProfile}
            >
              Hapus
            </button>
          </div>

          {activeProfile ? (
            <div className="w-8 h-8 rounded-full bg-emerald-500 border-2 border-white shadow-inner flex items-center justify-center text-xs font-black text-white">
              {activeProfile.displayName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-indigo-800 border-2 border-indigo-600 flex items-center justify-center text-xs font-bold text-slate-300">
              G
            </div>
          )}

          <div className="w-px h-6 bg-indigo-800"></div>

          {/* Theme Switcher */}
          <button
            onClick={() => {
              setDarkMode(!darkMode);
              localStorage.setItem('rencana_ajar_theme', !darkMode ? 'dark' : 'light');
            }}
            className="p-1.5 rounded bg-indigo-800 hover:bg-indigo-600 transition-all text-indigo-200 hover:text-white cursor-pointer"
            title="Ganti Mode Terang/Gelap"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Dynamic Nav Control Bar */}
      <nav className={`h-12 border-b px-6 flex items-center justify-between shrink-0 transition-colors ${
        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${
            googleUser 
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
          }`}>
            <span className={`w-2 h-2 rounded-full ${googleUser ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
            <span className="italic">
              {googleUser 
                ? `Synced: Drive / ${identity.jenjang} / ${subject.namaMataPelajaran.split(';')[0] || ''}`
                : 'Drive Cloud: Offline (Lokal)'
              }
            </span>
          </div>

          <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold ${
            simulateQuotaExceeded
              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
          }`}>
            <span>AI Provider: {providerId === 'gemini-3.5-flash' ? 'Gemini 3.5' : providerId.includes('gemini-3.1') ? 'Gemini Lite' : providerId.includes('llama') ? 'Llama 3' : 'Mistral AI'}</span>
            <span className="text-[10px] opacity-80">Quota: {simulateQuotaExceeded ? 'Exceeded (Simulated)' : 'Active'}</span>
          </div>
        </div>

        <div className="flex gap-2">
          {isGenerating ? (
            <button 
              onClick={handleStopGenerate}
              className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-1.5 rounded text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
            >
              <span>■</span> STOP
            </button>
          ) : (
            <button 
              onClick={handleGenerate}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-sm"
            >
              <span>▶</span> GENERATE
            </button>
          )}
          <div className="w-px h-6 bg-slate-300 dark:bg-slate-850 mx-1"></div>
          <button 
            onClick={handleManualSync}
            disabled={isSyncing}
            className="bg-slate-800 dark:bg-slate-950 text-white hover:opacity-90 px-4 py-1.5 rounded text-xs font-bold transition-all cursor-pointer border border-slate-700 dark:border-slate-800"
          >
            {isSyncing ? 'BACKUPPING...' : 'BACKUP CLOUD'}
          </button>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 pt-6 flex flex-col gap-6">
        
        {/* API Info Showcase Drawer/Box */}
        {showDeveloperApi && (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/20 text-xs">
            <div className="flex items-center justify-between border-b border-purple-500/20 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-purple-500" />
                <h3 className="font-bold">Dokumentasi Integrasi API Pihak Ketiga (LMS / Portal Sekolah)</h3>
              </div>
              <button 
                onClick={() => setShowDeveloperApi(false)}
                className="text-slate-400 hover:text-slate-100"
              >
                &times; Tutup
              </button>
            </div>
            <p className="mb-3 text-slate-500 dark:text-slate-400 leading-relaxed">
              Anda dapat menghubungkan sistem pengelolaan sekolah (LMS) atau aplikasi pihak ketiga Anda dengan modul generator kami melalui endpoint API terbuka yang aman. Cukup kirimkan muatan data identitas dan penyusunan modul via POST:
            </p>
            <div className="relative">
              <pre className="p-3 bg-slate-950 text-[11px] font-mono rounded-xl border border-slate-800 overflow-x-auto text-emerald-400 select-all leading-normal">
                {`POST /api/generate-lesson-plan\nContent-Type: application/json\nAuthorization: Bearer RencanaAjar_DevToken_Secured`}
              </pre>
              <button
                onClick={copyApiKeyExample}
                className="absolute right-3 top-3 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title="Salin contoh kode Javascript"
              >
                {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <p className="mt-2 text-[10px] text-slate-400">
              *Endpoint ini mendukung model format respon JSON terstruktur lengkap yang sama dengan Live Preview ajar.
            </p>
          </div>
        )}

        {/* User login & device profile manager */}
        <LoginScreen
          profiles={profiles}
          activeProfile={activeProfile}
          onSelectProfile={handleSelectProfile}
          onAddProfile={handleAddProfile}
          onEraseProfile={handleEraseProfile}
          onGoogleLogin={handleGoogleLogin}
          googleUser={googleUser}
          onLogoutGoogle={handleLogoutGoogle}
          isSyncing={isSyncing}
          onManualSync={handleManualSync}
          darkMode={darkMode}
        />

        {/* App Workspace Grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Form Inputs (6 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Identity Form */}
            <IdentityForm
              identity={identity}
              onChange={(f, v) => setIdentity(p => ({ ...p, [f]: v }))}
              darkMode={darkMode}
            />

            {/* Subject details & jp allocation */}
            <SubjectForm
              subject={subject}
              onChange={(f, v) => setSubject(p => ({ ...p, [f]: v }))}
              jumlahSiswa={jumlahSiswa}
              onChangeJumlahSiswa={setJumlahSiswa}
              darkMode={darkMode}
            />

            {/* Strategy, approaches & objectives */}
            <LessonPlanForm
              inputs={planInputs}
              onChange={(f, v) => setPlanInputs(p => ({ ...p, [f]: v }))}
              darkMode={darkMode}
            />

            {/* Action Bar (Generate / Stop) */}
            <div className={`p-3.5 rounded-xl border flex flex-wrap gap-3 justify-between items-center ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center gap-2">
                {/* Free Provider Selector */}
                <select
                  value={providerId}
                  onChange={(e) => setProviderId(e.target.value)}
                  className="px-2 py-1.5 text-xs font-bold rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none"
                  title="Pilih Penyedia Layanan AI"
                >
                  <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
                  <option value="gemini-3.1-flash-lite-simulated">Gemini Lite (Simulasi)</option>
                  <option value="llama-3-free-simulated">Meta Llama 3 (Simulasi)</option>
                  <option value="mistral-free-simulated">Mistral AI (Simulasi)</option>
                </select>

                {/* Simulated Quota Limit Toggle */}
                <label className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 cursor-pointer uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={simulateQuotaExceeded}
                    onChange={(e) => setSimulateQuotaExceeded(e.target.checked)}
                    className="rounded text-indigo-500 border-slate-300 focus:ring-0 w-3.5 h-3.5"
                  />
                  Simulasi Kuota
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetInputs}
                  className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition"
                  title="Kosongkan Semua Isian"
                >
                  Reset
                </button>

                {isGenerating ? (
                  <button
                    onClick={handleStopGenerate}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20 rounded transition"
                  >
                    <StopCircle className="w-3.5 h-3.5" /> Hentikan
                  </button>
                ) : (
                  <button
                    onClick={handleGenerate}
                    className="flex items-center gap-1.5 px-4.5 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded transition shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Generate Modul Ajar
                  </button>
                )}
              </div>
            </div>

            {/* Saved Plans List Sidebar Section */}
            {savedPlans.length > 0 && (
              <div className={`p-4 rounded-xl border ${
                darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
                  <ListRestart className="w-4 h-4 text-indigo-500" /> Riwayat Modul Disimpan ({savedPlans.length})
                </h4>
                <div className="flex flex-col gap-1.5 max-h-[160px] overflow-y-auto">
                  {savedPlans.map((planItem) => {
                    const isActive = activePlan && activePlan.identitas.namaMataPelajaran === planItem.data.identitas.namaMataPelajaran && activePlan.identitas.kelas === planItem.data.identitas.kelas;
                    return (
                      <div
                        key={planItem.id}
                        onClick={() => setActivePlan(planItem.data)}
                        className={`p-2.5 rounded border text-xs cursor-pointer transition-all ${
                          isActive
                            ? 'bg-indigo-500/5 border-indigo-500'
                            : 'bg-slate-50 dark:bg-slate-950/20 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-950/30'
                        }`}
                      >
                        <h5 className="font-bold leading-snug">{planItem.title}</h5>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                          <span>{planItem.timestamp}</span>
                          <span className="font-bold text-indigo-500">Pilih & Tampilkan &rarr;</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>

          {/* Right Live Preview Result (7 cols) */}
          <div className="lg:col-span-7">
            <LivePreview
              plan={activePlan}
              onSaveToGoogleDocs={handleSaveToGoogleDocs}
              isSavingToDrive={isSyncing}
              googleUser={googleUser}
              darkMode={darkMode}
            />
          </div>

        </div>

      </main>
    </div>
  );
}
