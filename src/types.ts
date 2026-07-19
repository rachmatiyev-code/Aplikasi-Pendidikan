export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  authMethod: 'google' | 'email';
}

export interface SchoolIdentity {
  jenjang: 'SD' | 'SMP' | 'SMA';
  namaSekolah: string;
  fase: string; // A to Z
  kelas: string; // I to XII
  paralel: string; // A to Z
  namaGuru: string;
  nipGuru: string;
  namaKepsek: string;
  nipKepsek: string;
  kurikulum: 'K-13' | 'Kurikulum Merdeka' | 'Kombinasi';
  semester: 'Ganjil' | 'Genap';
  tahunPelajaran: string;
}

export interface SubjectIdentity {
  namaMataPelajaran: string; // can contain multiple separated by ";"
  jamPelajaran: string; // e.g. "3 x JP"
  durasiJP: number; // 30, 35, 40, 45 minutes
}

export interface LessonPlanInputs {
  capaianPembelajaran: string;
  elemenCP: string;
  tujuanPembelajaran: string;
  materiPokok: string;
  caraPenilaian: string;
  pendekatan: string; // deep learning, STEM, kombinasi, manual
  modelPembelajaran: 'Project Based Learning' | 'Problem Based Learning' | 'Discovery Learning' | 'Inquiry Learning';
  mediaBelajar: string;
  sumberBelajar: string;
  promptKegiatanBelajar: string;
}

export interface StepBelajar {
  tahapan: 'Awal' | 'Inti' | 'Akhir';
  sintaks: string;
  kegiatan: string;
  alokasiWaktu: string;
  keterangan: string;
}

export interface AsesmenDetail {
  jenis: string; // afektif, psikomotor, kognitif
  caraPenilaian: string;
  indikator: string[];
}

export interface SoalSumatif {
  nomor: number;
  indikator: string;
  levelKognitif: string; // C1-C6 (Bloom)
  jenis: string; // Pilihan Ganda, Esai
  rincianSoal: string;
  pilihanJawaban?: string[]; // PG options
  kunciJawaban: string;
  poin: number;
}

export interface LessonPlanData {
  identitas: SchoolIdentity & SubjectIdentity & { jumlahSiswa: number };
  karakteristikPesertaDidik?: string;
  analisisMateriPelajaran?: string;
  dimensiProfilLulusan: {
    pancasila: string[];
    kaih?: string[]; // 7 KAIH for co-curricular/kokurikuler
  };
  desainPembelajaran: {
    tujuanPembelajaran: string;
    praktikPedagogis: string;
    lingkunganBelajar: string;
    pemanfaatanDigital: string;
  };
  tabelKegiatanBelajar: StepBelajar[];
  mediaDanSumber: {
    media: string[];
    sumber: string[];
  };
  asesmen: {
    sikapAfektif: string;
    keterampilanPsikomotor: string;
    penilaianKognitif: string;
    formatif: string;
    sumatif: string;
  };
  glosarium: { istilah: string; arti: string }[];
  lampiran: {
    lkpd: {
      ringkasanMateri: string;
      kegiatanKelompok: string;
      kegiatanIndividu: string;
      diagramSvg?: string; // AI generated crisp diagram
    };
    lembarPenilaian: {
      formatif: string;
      sumatif: string;
      skoring: string;
    };
    kisiKisiSoal: SoalSumatif[];
    kartuSoal: { nomorSoal: number; uraian: string; stimulus?: string }[];
    cetakSoal: string; // printable test sheet
    lembarUmpanBalik: string;
    lembarPortofolio: string;
    promptAiPresentasi: string; // ai prompts to make presentation
    lembarPenilaianSiswa: { barisSiswa: string[] }; // row items for class size
  };
}

export interface BackupData {
  timestamp: string;
  profiles: UserProfile[];
  activeProfileId: string | null;
  savedLessonPlans: {
    id: string;
    title: string;
    timestamp: string;
    data: LessonPlanData;
    driveFileId?: string;
  }[];
}
