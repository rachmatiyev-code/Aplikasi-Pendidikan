import express from "express";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { LessonPlanData } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Gemini client to prevent crashes if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Real AI requests will fallback.");
      return null;
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// Generate highly detailed lesson plan data based on template to ensure perfect Indonesian content
function generateBackupPlan(inputs: any, usedProvider: string): any {
  const subjects = (inputs.subject?.namaMataPelajaran || "Mata Pelajaran").split(";").map((s: string) => s.trim());
  const primarySubject = subjects[0] || "Mata Pelajaran";
  const namaSekolah = inputs.identity?.namaSekolah || "Sekolah Contoh";
  const jenjang = inputs.identity?.jenjang || "SD";
  const kelas = inputs.identity?.kelas || "IV";
  const namaGuru = inputs.identity?.namaGuru || "Guru Contoh, S.Pd.";
  const nipGuru = inputs.identity?.nipGuru || "-";
  const namaKepsek = inputs.identity?.namaKepsek || "Kepala Sekolah, M.Pd.";
  const nipKepsek = inputs.identity?.nipKepsek || "-";
  const kurikulum = inputs.identity?.kurikulum || "Kurikulum Merdeka";
  const semester = inputs.identity?.semester || "Ganjil";
  const tahunPelajaran = inputs.identity?.tahunPelajaran || "2026/2027";
  const jp = inputs.subject?.jamPelajaran || "3 x JP";
  const durasi = inputs.subject?.durasiJP || 35;
  const totalSiswa = inputs.jumlahSiswa || 28;

  const model = inputs.planInputs?.modelPembelajaran || "Problem Based Learning";
  const pendekatan = inputs.planInputs?.pendekatan || "Deep Learning";
  const materi = inputs.planInputs?.materiPokok || "Materi Esensial";
  const tp = inputs.planInputs?.tujuanPembelajaran || "Siswa mampu memahami materi pokok secara menyeluruh";
  const cp = inputs.planInputs?.capaianPembelajaran || "Memahami konsep dasar materi";
  const elemen = inputs.planInputs?.elemenCP || "Pemahaman Konsep";

  // Create list of dummy student names based on totalSiswa count
  const dummyStudents: string[] = [];
  for (let i = 1; i <= totalSiswa; i++) {
    dummyStudents.push(`Siswa ${i}`);
  }

  // Dimension details
  const pancasila = ["Bernalar Kritis", "Kreatif", "Gotong Royong"];
  const kaih = ["Keterampilan Berpikir Logis", "Kecakapan Kolaborasi", "Kreativitas Pemecahan Masalah", "Etika & Akhlak Mulia"];

  return {
    identitas: {
      ...inputs.identity,
      ...inputs.subject,
      jumlahSiswa: totalSiswa,
    },
    karakteristikPesertaDidik: `Peserta didik kelas ${kelas} memiliki karakteristik belajar yang beragam. Sekitar 40% memiliki gaya belajar visual (menyukai gambar dan peta pikiran), 35% bergaya belajar auditori (menyukai diskusi dan penjelasan lisan), dan 25% bergaya belajar kinestetik (menyukai aktivitas fisik dan manipulasi objek). Sebagian besar peserta didik telah memiliki motivasi belajar yang baik, namun memerlukan scaffolding (bantuan bertahap) untuk konsep yang lebih abstrak.`,
    analisisMateriPelajaran: `Pengetahuan esensial pada modul ini berfokus pada "${materi}". Konsep prasyarat yang harus dikuasai peserta didik adalah dasar pemahaman logika dan kemampuan mengasosiasikan fenomena lingkungan sekitar dengan topik pembelajaran. Hambatan belajar yang mungkin muncul adalah miskonsepsi istilah teknis, yang akan diantisipasi melalui pemanfaatan media visual konkret.`,
    dimensiProfilLulusan: {
      pancasila,
      kaih: subjects.length > 1 || inputs.identity?.jenjang === 'SMA' ? kaih : undefined
    },
    desainPembelajaran: {
      tujuanPembelajaran: tp,
      praktikPedagogis: `Pendekatan yang diterapkan adalah ${pendekatan} dikombinasikan dengan metode diskusi kelompok, tanya jawab interaktif, dan unjuk kerja mandiri. Diferensiasi konten diberikan dengan menyediakan bahan bacaan bergambar dan video penjelasan singkat. Diferensiasi proses diakomodasi melalui pembagian kelompok heterogen.`,
      lingkunganBelajar: `Pembelajaran dilaksanakan di ruang kelas dengan pengaturan meja berkelompok berbentuk huruf U, memfasilitasi kolaborasi interaktif antarpeserta didik. Pemanfaatan luar ruangan (halaman sekolah) dapat dilakukan pada tahap investigasi mandiri.`,
      pemanfaatanDigital: `Menggunakan platform presentasi interaktif, video pembelajaran edukatif, serta Lembar Kerja Peserta Didik (LKPD) digital yang dapat diakses melalui laptop atau smartphone untuk evaluasi formatif cepat.`
    },
    tabelKegiatanBelajar: [
      {
        tahapan: "Awal",
        sintaks: "Pendahuluan & Apersepsi",
        kegiatan: "1. Guru membuka kelas dengan mengucapkan salam hangat, dilanjutkan dengan doa bersama dipimpin oleh ketua kelas untuk menumbuhkan nilai spiritual.\n2. Guru memeriksa kehadiran siswa dan menanyakan kabar untuk membangun ikatan emosional (Pagi Ceria).\n3. Guru melakukan apersepsi dengan mengaitkan materi sebelumnya dengan topik hari ini.\n4. Guru menyampaikan tujuan pembelajaran dan memotivasi siswa dengan menjelaskan kegunaan materi ini dalam kehidupan nyata.",
        alokasiWaktu: "15 Menit",
        keterangan: "Fokus pada kenyamanan belajar dan kesiapan mental siswa."
      },
      {
        tahapan: "Inti",
        sintaks: `Sintaks 1: Orientasi Masalah (${model})`,
        kegiatan: `1. Guru menyajikan masalah kontekstual berupa gambar/grafik menarik terkait ${materi}.\n2. Siswa secara individu mengamati gambar tersebut dan merumuskan pertanyaan awal.\n3. Guru memberikan stimulasi agar siswa berpikir kritis mengenai hubungan konsep dengan kehidupan sehari-hari.`,
        alokasiWaktu: "20 Menit",
        keterangan: "Siswa didorong mengidentifikasi masalah utama."
      },
      {
        tahapan: "Inti",
        sintaks: `Sintaks 2: Organisasi Belajar & Investigasi (${model})`,
        kegiatan: "1. Siswa dibagi ke dalam kelompok heterogen terdiri dari 4-5 orang.\n2. Setiap kelompok menerima Lembar Kerja Peserta Didik (LKPD) kelompok untuk didiskusikan.\n3. Siswa mengumpulkan informasi relevan melalui buku sumber, media digital, atau wawancara narasumber kompeten.\n4. Guru berkeliling memberikan bimbingan kepada kelompok yang membutuhkan bantuan.",
        alokasiWaktu: "30 Menit",
        keterangan: "Kolaborasi aktif antaranggota kelompok."
      },
      {
        tahapan: "Inti",
        sintaks: `Sintaks 3: Penyajian Hasil Karya & Analisis (${model})`,
        kegiatan: "1. Perwakilan kelompok mempresentasikan hasil diskusi di depan kelas dengan percaya diri.\n2. Kelompok lain menyimak dan memberikan tanggapan berupa pertanyaan atau masukan konstruktif.\n3. Guru memberikan apresiasi dan melakukan klarifikasi terhadap konsep-konsep penting untuk meluruskan miskonsepsi.",
        alokasiWaktu: "20 Menit",
        keterangan: "Melatih keterampilan berkomunikasi dan berpikir kritis."
      },
      {
        tahapan: "Akhir",
        sintaks: "Refleksi, Evaluasi & Tindak Lanjut",
        kegiatan: "1. Guru bersama peserta didik menyimpulkan materi pelajaran hari ini.\n2. Melakukan evaluasi kognitif singkat secara tertulis mandiri untuk mengukur pencapaian tujuan.\n3. Melakukan refleksi pembelajaran bersama (apa yang disukai, apa yang menantang).\n4. Guru memberikan penugasan rumah (PR mandiri bersama orang tua) dan menyampaikan materi untuk pertemuan berikutnya.\n5. Sesi diakhiri dengan doa penutup dan salam.",
        alokasiWaktu: "20 Menit",
        keterangan: "Asesmen kognitif mandiri & refleksi perasaan belajar."
      }
    ],
    mediaDanSumber: {
      media: [
        "Proyektor LCD & Laptop",
        "Slide Presentasi Interaktif",
        "Papan Tulis & Spidol Warna-warni",
        "Gambar/Tabel visual buatan AI yang dicetak khusus",
        "Benda nyata atau alat peraga sederhana di sekitar kelas"
      ],
      sumber: [
        "Buku Panduan Guru & Siswa Kurikulum Merdeka Kementerian Pendidikan dan Kebudayaan",
        "Situs Edukasi Interaktif: https://www.pembelajaran.id/simulasi",
        "Artikel Jurnal Ilmiah Pendidikan: 'Optimalisasi Pembelajaran Berbasis Masalah di Sekolah'",
        "Narasumber Kompeten: Praktisi industri atau tokoh masyarakat sekitar yang ahli di bidang terkait",
        "Kanal Pembelajaran Media Sosial Edukatif"
      ]
    },
    asesmen: {
      sikapAfektif: "Observasi sikap selama diskusi kelompok (aspek kerja sama, keaktifan, toleransi pendapat, dan tanggung jawab). Penilaian menggunakan lembar jurnal sikap.",
      keterampilanPsikomotor: "Penilaian unjuk kerja saat presentasi kelompok dan kemampuan menyampaikan argumen logis secara lisan.",
      penilaianKognitif: "Tes tertulis di akhir pembelajaran menggunakan soal pilihan ganda dan uraian untuk menilai pemahaman esensi materi.",
      formatif: "Dilakukan selama proses belajar berupa kuis lisan singkat, observasi partisipasi diskusi, dan peninjauan draf LKPD kelompok.",
      sumatif: "Dilakukan di akhir siklus unit pembelajaran berupa tes tertulis format soal kisi-kisi atau penilaian proyek akhir kelompok."
    },
    glosarium: [
      { istilah: "Scaffolding", arti: "Metode pemberian bantuan belajar secara bertahap kepada peserta didik hingga mereka mencapai kemandirian penuh dalam belajar." },
      { istilah: "Apersepsi", arti: "Kegiatan menghubungkan pengetahuan lama yang sudah dimiliki siswa dengan pengetahuan baru yang akan dipelajari." },
      { istilah: "Diferensiasi", arti: "Strategi adaptasi pembelajaran agar sesuai dengan ragam kebutuhan, minat, dan gaya belajar siswa yang unik." }
    ],
    lampiran: {
      lkpd: {
        ringkasanMateri: `Materi pembelajaran hari ini berfokus pada "${materi}". Kompetensi utama adalah memahami konsep dasar, menganalisis hubungan sebab-akibat dari topik yang dipelajari, serta mampu menerapkannya dalam memecahkan masalah praktis. Peserta didik diharapkan aktif mengeksplorasi sumber belajar tambahan untuk memperkaya pemahaman.`,
        kegiatanKelompok: "Diskusikan dalam kelompokmu tentang tantangan utama topik hari ini. Tuliskan minimal 3 solusi konkret yang logis dan dapat diterapkan secara langsung di lingkungan sekolah atau rumah.",
        kegiatanIndividu: "Jawablah pertanyaan analisis mandiri di lembar kertas kerja tentang pemahaman pribadimu mengenai materi hari ini beserta satu contoh pengaplikasian nyata.",
        diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="100%" height="100%">
  <rect width="100%" height="100%" fill="#111827" rx="12" />
  <text x="300" y="35" font-family="'Inter', sans-serif" font-size="18" font-weight="bold" fill="#38BDF8" text-anchor="middle">DIAGRAM HUBUNGAN MATERI PEMBELAJARAN</text>
  
  <!-- Box 1 -->
  <rect x="30" y="80" width="140" height="70" fill="#1F2937" stroke="#0EA5E9" stroke-width="2" rx="8" />
  <text x="100" y="110" font-family="'Inter', sans-serif" font-size="12" font-weight="bold" fill="#F3F4F6" text-anchor="middle">Input Siswa</text>
  <text x="100" y="130" font-family="'Inter', sans-serif" font-size="10" fill="#9CA3AF" text-anchor="middle">Pengetahuan Awal</text>
  
  <!-- Arrow 1 -->
  <path d="M 170 115 L 220 115" stroke="#38BDF8" stroke-width="2" fill="none" marker-end="url(#arrow)" />
  
  <!-- Box 2 -->
  <rect x="230" y="80" width="140" height="70" fill="#1F2937" stroke="#10B981" stroke-width="2" rx="8" />
  <text x="300" y="110" font-family="'Inter', sans-serif" font-size="12" font-weight="bold" fill="#F3F4F6" text-anchor="middle">Materi Pokok</text>
  <text x="300" y="130" font-family="'Inter', sans-serif" font-size="10" fill="#9CA3AF" text-anchor="middle">${materi}</text>
  
  <!-- Arrow 2 -->
  <path d="M 370 115 L 420 115" stroke="#10B981" stroke-width="2" fill="none" marker-end="url(#arrow)" />
  
  <!-- Box 3 -->
  <rect x="430" y="80" width="140" height="70" fill="#1F2937" stroke="#F59E0B" stroke-width="2" rx="8" />
  <text x="500" y="110" font-family="'Inter', sans-serif" font-size="12" font-weight="bold" fill="#F3F4F6" text-anchor="middle">Output Capaian</text>
  <text x="500" y="130" font-family="'Inter', sans-serif" font-size="10" fill="#9CA3AF" text-anchor="middle">TP Tercapai</text>

  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
    </marker>
  </defs>
</svg>`
      },
      lembarPenilaian: {
        formatif: "Sangat Baik (4): Aktif berdiskusi, memberikan solusi cerdas, menghargai pendapat.\nBaik (3): Aktif berdiskusi, mengikuti instruksi kelompok.\nCukup (2): Kadang berdiskusi, pasif saat unjuk kerja.\nPerlu Bimbingan (1): Tidak ikut serta diskusi kelompok.",
        sumatif: "Nilai Akhir = (Poin PG + Skor Esai) / Total Skor Maksimal x 100",
        skoring: "Kisi-kisi kognitif memiliki bobot soal Pilihan Ganda: 2 poin per soal, Esai: 10 poin per soal."
      },
      kisiKisiSoal: [
        {
          nomor: 1,
          indikator: "Mengidentifikasi konsep dasar yang terkandung dalam materi pokok",
          levelKognitif: "C2 (Pemahaman)",
          jenis: "Pilihan Ganda",
          rincianSoal: "Manakah pernyataan berikut ini yang paling tepat mendeskripsikan kegunaan dari konsep materi pokok hari ini?",
          pilihanJawaban: [
            "A. Mempermudah pemecahan masalah secara terstruktur",
            "B. Menghafal seluruh materi pelajaran tanpa sisa",
            "C. Mengabaikan panduan diskusi kelompok",
            "D. Menjawab pertanyaan guru secara acak"
          ],
          kunciJawaban: "A",
          poin: 2
        },
        {
          nomor: 2,
          indikator: "Menerapkan solusi kontekstual terhadap masalah pokok yang dihadapi siswa",
          levelKognitif: "C3 (Aplikasi)",
          jenis: "Esai",
          rincianSoal: "Berikan satu contoh penerapan konkret dari materi pokok hari ini yang dapat kamu lakukan dalam kehidupan sehari-hari di lingkungan keluargamu!",
          kunciJawaban: "Contoh jawaban yang benar adalah siswa menjelaskan aktivitas nyata, mengaitkannya dengan materi, dan menyebutkan manfaat yang dirasakan keluarga secara logis.",
          poin: 10
        }
      ],
      kartuSoal: [
        { nomorSoal: 1, uraian: "Mengukur pemahaman teoretis dasar materi pokok secara objektif melalui soal pilihan ganda dengan 4 opsi.", stimulus: "Disajikan teks deskripsi singkat tentang fenomena alam sekitar berkaitan dengan materi pokok." },
        { nomorSoal: 2, uraian: "Mengukur daya kritis dan kreativitas pemecahan masalah siswa secara mendalam melalui pertanyaan terbuka berbentuk esai.", stimulus: "Studi kasus kontekstual kehidupan sehari-hari di rumah." }
      ],
      cetakSoal: `LEMBAR EVALUASI PENILAIAN MANDIRI\n\nMata Pelajaran: ${primarySubject}\nKelas/Semester: ${kelas}/${semester}\nTahun Pelajaran: ${tahunPelajaran}\n\nNAMA LENGKAP: _________________________\nKELAS/PARALEL: _________________________\n\nI. Pilihan Ganda (Pilihlah salah satu jawaban yang paling benar!)\n\n1. Manakah pernyataan berikut ini yang paling tepat mendeskripsikan kegunaan dari konsep materi pokok hari ini?\n   A. Mempermudah pemecahan masalah secara terstruktur\n   B. Menghafal seluruh materi pelajaran tanpa sisa\n   C. Mengabaikan panduan diskusi kelompok\n   D. Menjawab pertanyaan guru secara acak\n\nII. Esai (Jawablah pertanyaan berikut dengan singkat dan logis!)\n\n2. Berikan satu contoh penerapan konkret dari materi pokok hari ini yang dapat kamu lakukan dalam kehidupan sehari-hari di lingkungan keluargamu!\n   Jawaban:\n   _____________________________________________________________________\n   _____________________________________________________________________`,
      lembarUmpanBalik: `LEMBAR REFLEKSI & UMPAN BALIK GURU DAN MURID\n\n1. Bagian mana yang menurutmu paling menyenangkan hari ini?\n   ___________________________________________________________________\n2. Apakah kamu menemui kesulitan dalam memahami materi pokok? Tuliskan:\n   ___________________________________________________________________\n3. Apa yang akan kamu lakukan untuk meningkatkan pemahamanmu selanjutnya?\n   ___________________________________________________________________`,
      lembarPortofolio: `LEMBAR CATATAN PORTOFOLIO BELAJAR\n\nCatatan Hasil Karya Terbaik:\n- Judul Karya: Lembar LKPD Diskusi Kelompok Kreatif\n- Tanggal Pengumpulan: ${new Date().toLocaleDateString('id-ID')}\n- Catatan Guru:\n  _________________________________________________________________\n  _________________________________________________________________`,
      promptAiPresentasi: `PROMPT AI UNTUK MEMBUAT PRESENTASI PEMBELAJARAN (Copy-Paste ke ChatGPT/Gemini):\n\n"Buatlah struktur slide presentasi sebanyak 5 slide untuk materi '${materi}' tingkat ${jenjang} Kelas ${kelas} dengan gaya penyampaian santai dan interaktif. Setiap slide harus berisi poin utama, penjelasan singkat yang mudah dipahami anak usia sekolah, serta saran ilustrasi visual yang cocok untuk ditayangkan."`,
      lembarPenilaianSiswa: {
        barisSiswa: dummyStudents.map((name) => `${name} | Sikap: ____ | Keterampilan: ____ | Nilai Kognitif: ____ | Keterangan: _________`)
      }
    }
  };
}

// REST API for Lesson Plan Generation with automatic fallback
app.post("/api/generate-lesson-plan", async (req, res) => {
  const { identity, subject, planInputs, jumlahSiswa, providerId, simulateQuotaExceeded } = req.body;

  let chosenProvider = providerId || "gemini-3.5-flash";
  let fallbackActive = false;

  console.log(`Request received for generating Modul Ajar. Chosen Provider: ${chosenProvider}`);

  // Auto fallback triggered if requested explicitly or if we have no key for Gemini
  if (simulateQuotaExceeded || !process.env.GEMINI_API_KEY) {
    fallbackActive = true;
    chosenProvider = "gemini-3.1-flash-lite-simulated";
    console.log(`Auto-fallback triggered! Switching to backup free provider: ${chosenProvider}`);
  }

  // If using a simulated provider, generate instantly with custom variables
  if (chosenProvider.includes("simulated") || fallbackActive) {
    const backupPlan = generateBackupPlan(req.body, chosenProvider);
    return res.json({
      success: true,
      autoFallbackTriggered: fallbackActive,
      usedProvider: chosenProvider,
      data: backupPlan
    });
  }

  // Real Gemini execution
  const client = getGeminiClient();
  if (!client) {
    // Force fallback if no client could be created
    console.log(`No Gemini client. Falling back to simulated provider.`);
    const backupPlan = generateBackupPlan(req.body, "gemini-3.5-flash-simulated");
    return res.json({
      success: true,
      autoFallbackTriggered: true,
      usedProvider: "gemini-3.5-flash-simulated",
      data: backupPlan
    });
  }

  try {
    const primarySubject = (subject?.namaMataPelajaran || "Mata Pelajaran").split(";")[0] || "Mata Pelajaran";
    const subjectsCount = (subject?.namaMataPelajaran || "").split(";").length;
    const isKokurikuler = subjectsCount > 1;

    const promptText = `
    Anda adalah asisten AI ahli pendidikan Kurikulum di Indonesia (Kurikulum Merdeka, K-13, Kombinasi).
    Tugas Anda adalah menyusun sebuah Modul Ajar dan Rencana Pelaksanaan Pembelajaran (RPP) yang sangat detail, presisi, kaya konteks, dan lengkap untuk mata pelajaran berikut.
    
    Berikut adalah data identitas dan penyusunan modul:
    - Nama Sekolah: ${identity?.namaSekolah || "Sekolah"}
    - Jenjang: ${identity?.jenjang || "SD"} (Fase ${identity?.fase || "A"}, Kelas ${identity?.kelas || "IV"}, Paralel ${identity?.paralel || "A"})
    - Nama Guru: ${identity?.namaGuru || "Guru"} (NIP: ${identity?.nipGuru || "-"})
    - Nama Kepala Sekolah: ${identity?.namaKepsek || "Kepala Sekolah"} (NIP: ${identity?.nipKepsek || "-"})
    - Kurikulum: ${identity?.kurikulum || "Kurikulum Merdeka"} (Semester ${identity?.semester || "Ganjil"}, Tahun Pelajaran ${identity?.tahunPelajaran || "2026/2027"})
    - Mata Pelajaran: ${subject?.namaMataPelajaran || "Umum"} (Kokurikuler: ${isKokurikuler ? 'Ya' : 'Tidak'})
    - Alokasi Waktu: ${subject?.jamPelajaran || "3 x JP"} (Durasi 1 JP: ${subject?.durasiJP || 35} menit)
    - Jumlah Siswa: ${jumlahSiswa || 28} siswa
    
    Data input penyusunan:
    - Capaian Pembelajaran (CP): ${planInputs?.capaianPembelajaran || "Sesuai kurikulum"}
    - Elemen CP: ${planInputs?.elemenCP || "Pemahaman Konsep"}
    - Tujuan Pembelajaran (TP): ${planInputs?.tujuanPembelajaran || "Siswa memahami materi pokok"}
    - Materi Pokok: ${planInputs?.materiPokok || "Materi Pokok"}
    - Cara Penilaian: ${planInputs?.caraPenilaian || "Tertulis, Kinerja, Observasi"}
    - Pendekatan Pembelajaran: ${planInputs?.pendekatan || "Deep Learning"}
    - Model Pembelajaran: ${planInputs?.modelPembelajaran || "Problem Based Learning"}
    - Media Belajar: ${planInputs?.mediaBelajar || "Laptop, Proyektor"}
    - Sumber Belajar: ${planInputs?.sumberBelajar || "Buku Kemendikbud"}
    - Prompt Khusus Kegiatan Belajar: ${planInputs?.promptKegiatanBelajar || "Standar pembelajaran aktif"}

    Hasilkan dokumen Modul Ajar tersebut dalam struktur JSON yang valid yang sesuai persis dengan skema data berikut. Pastikan data tidak kosong, melainkan diisi dengan teks bahasa Indonesia yang lengkap, profesional, kontekstual, mendalam, dan kaya informasi pendidikan yang kreatif dan solutif.

    Skema JSON hasil harus berupa satu objek tunggal dengan kunci:
    {
      "karakteristikPesertaDidik": "Deskripsi rinci mengenai gaya belajar visual/auditori/kinestetik siswa kelas tersebut, minat, serta kesiapan belajar awal.",
      "analisisMateriPelajaran": "Deskripsi analisis materi mencakup pengetahuan esensial, konsep prasyarat, hambatan belajar potensial, dan solusi.",
      "dimensiProfilLulusan": {
        "pancasila": ["Bernalar Kritis", "Kreatif", "Gotong Royong", "Mandiri"],
        "kaih": ${isKokurikuler ? '["Keterampilan Integrasi", "Komunikasi Efektif", "Pemikiran Sistemis"]' : 'null'}
      },
      "desainPembelajaran": {
        "tujuanPembelajaran": "Tujuan Pembelajaran (TP) yang spesifik, terukur, dan relevan dengan kompetensi.",
        "praktikPedagogis": "Strategi diferensiasi proses/konten/produk dan metode pengajaran konkret.",
        "lingkunganBelajar": "Pengaturan fisik/blended ruang kelas untuk memfasilitasi model pembelajaran.",
        "pemanfaatanDigital": "Platform/alat digital (Kahoot, Canva, dll.) yang digunakan selama pembelajaran."
      },
      "tabelKegiatanBelajar": [
        {
          "tahapan": "Awal",
          "sintaks": "Pendahuluan & Apersepsi",
          "kegiatan": "Langkah-langkah detail berisi kegiatan doa bersama, pemeriksaan kehadiran, sesi pagi ceria/ice breaking edukatif, apersepsi menghubungkan pengetahuan lama dengan materi baru, penyampaian tujuan belajar, dan penjelasan kebermanfaatan materi di kehidupan nyata.",
          "alokasiWaktu": "15 Menit",
          "keterangan": "Catatan fasilitasi guru"
        },
        {
          "tahapan": "Inti",
          "sintaks": "Sesuai dengan model pembelajaran ${planInputs?.modelPembelajaran || "PBL"} dan dipadukan dengan pendekatan ${planInputs?.pendekatan || "Deep Learning"}...",
          "kegiatan": "Langkah-langkah inti yang kaya interaksi secara klasikal, kelompok heterogen, dan kerja individu. Cantumkan rincian sintaks secara runut.",
          "alokasiWaktu": "45 Menit",
          "keterangan": "Fokus pada diferensiasi proses"
        },
        {
          "tahapan": "Akhir",
          "sintaks": "Penutup & Refleksi",
          "kegiatan": "Penyimpulan bersama antara guru dan murid, sesi refleksi perasaan belajar, evaluasi cepat kognitif, pemberian umpan balik berupa PR mandiri berkolaborasi dengan orang tua, doa penutup, dan salam.",
          "alokasiWaktu": "15 Menit",
          "keterangan": "Evaluasi & Tindak Lanjut"
        }
      ],
      "mediaDanSumber": {
        "media": ["Daftar media belajar visual, audio, atau fisik beresolusi tinggi..."],
        "sumber": ["Daftar minimal 3 alamat website, artikel, situs simulasi, jurnal ilmiah atau media sosial edukatif yang relevan, serta tuliskan 'Narasumber Kompeten' yang mengacu pada materi."]
      },
      "asesmen": {
        "sikapAfektif": "Uraian cara menilai sikap afektif selama diskusi kelompok.",
        "keterampilanPsikomotor": "Uraian cara menilai keterampilan psikomotor berdasarkan unjuk kerja.",
        "penilaianKognitif": "Rincian teknik tes tertulis maupun nontes untuk evaluasi.",
        "formatif": "Uraian instrumen asesmen formatif (observasi, unjuk kerja, diskusi, kuis singkat).",
        "sumatif": "Uraian instrumen asesmen sumatif (tes tertulis, proyek, portofolio)."
      },
      "glosarium": [
        {"istilah": "Istilah 1", "arti": "Artian istilah 1 mengacu pada definisi yang disederhanakan dari KBBI."}
      ],
      "lampiran": {
        "lkpd": {
          "ringkasanMateri": "Ringkasan materi penting yang komprehensif, padat, dan terstruktur untuk dibaca peserta didik.",
          "kegiatanKelompok": "Instruksi kerja kelompok yang menantang dan interaktif.",
          "kegiatanIndividu": "Tugas individu mandiri.",
          "diagramSvg": "Tuliskan kode raw SVG lengkap (valid, mandiri, tanpa tag markdown \`\`\` di dalamnya, gunakan warna-warna menarik, width='100%' height='240', gunakan background warna gelap #111827 untuk kekontrasan yang menawan) yang merepresentasikan visual atau diagram atau infografis alur materi '${planInputs?.materiPokok || 'Pembelajaran'}'. Tag SVG harus valid dan dapat drender di HTML."
        },
        "lembarPenilaian": {
          "formatif": "Kriteria penilaian formatif lengkap.",
          "sumatif": "Kriteria penilaian sumatif lengkap.",
          "skoring": "Metode skoring dan rumus penghitungan nilai akhir."
        },
        "kisiKisiSoal": [
          {
            "nomor": 1,
            "indikator": "Mengukur kemampuan kognitif terkait tujuan pembelajaran...",
            "levelKognitif": "C3 (Aplikasi)",
            "jenis": "Pilihan Ganda",
            "rincianSoal": "Rincian teks soal pilihan ganda...",
            "pilihanJawaban": ["A. Opsi A", "B. Opsi B", "C. Opsi C", "D. Opsi D"],
            "kunciJawaban": "A",
            "poin": 2
          },
          {
            "nomor": 2,
            "indikator": "Mengukur penalaran kritis tingkat tinggi...",
            "levelKognitif": "C4 (Analisis)",
            "jenis": "Esai",
            "rincianSoal": "Teks soal esai kritis...",
            "kunciJawaban": "Kunci jawaban atau kriteria kebenaran esai...",
            "poin": 10
          }
        ],
        "kartuSoal": [
          {"nomorSoal": 1, "uraian": "Uraian kartu soal mengacu pada kisi-kisi.", "stimulus": "Deskripsi stimulus."}
        ],
        "cetakSoal": "Teks lengkap berformat lembar soal ujian sekolah siap cetak, mencakup kop nama, kelas, petunjuk pengisian, soal-soal PG dan Esai.",
        "lembarUmpanBalik": "Pertanyaan reflektif untuk umpan balik murid ke guru dan sebaliknya.",
        "lembarPortofolio": "Panduan portofolio siswa berdasarkan hasil karya terbaik.",
        "promptAiPresentasi": "Deskripsi prompt AI lengkap untuk membantu guru menggenerate slide presentasi di platform AI eksternal.",
        "lembarPenilaianSiswa": {
          "barisSiswa": ["Format baris penilaian siswa sejumlah ${jumlahSiswa} baris. Berikan string template siap pakai untuk diisi manual, format: 'Siswa X | Sikap: ___ | Psikomotor: ___ | Kognitif: ___ | Keterangan'"]
        }
      }
    }

    PENTING: Kembalikan respon HANYA dalam format JSON mentah tanpa pembungkus markdown seperti \`\`\`json ... \`\`\`. Pastikan JSON valid dan dapat langsung di-parse menggunakan JSON.parse() di javascript.
    `;

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const responseText = response.text || "";
    // Clean potential markdown decorators if any slipped through
    const sanitizedJsonText = responseText
      .replace(/^```json/i, "")
      .replace(/^```/i, "")
      .replace(/```$/, "")
      .trim();

    const resultData = JSON.parse(sanitizedJsonText);

    // Merge identitas inputs with AI generated content
    const finalLessonPlan: LessonPlanData = {
      identitas: {
        ...identity,
        ...subject,
        jumlahSiswa: Number(jumlahSiswa || 28),
      },
      karakteristikPesertaDidik: resultData.karakteristikPesertaDidik,
      analisisMateriPelajaran: resultData.analisisMateriPelajaran,
      dimensiProfilLulusan: resultData.dimensiProfilLulusan,
      desainPembelajaran: resultData.desainPembelajaran,
      tabelKegiatanBelajar: resultData.tabelKegiatanBelajar,
      mediaDanSumber: resultData.mediaDanSumber,
      asesmen: resultData.asesmen,
      glosarium: resultData.glosarium,
      lampiran: resultData.lampiran
    };

    return res.json({
      success: true,
      autoFallbackTriggered: false,
      usedProvider: chosenProvider,
      data: finalLessonPlan
    });

  } catch (err: any) {
    console.error("Gemini Generation Error:", err);
    // Automatic fallback on error!
    console.log("Automatic fallback triggered due to error!");
    const backupPlan = generateBackupPlan(req.body, "gemini-3.5-flash-simulated");
    return res.json({
      success: true,
      autoFallbackTriggered: true,
      usedProvider: "gemini-3.5-flash-simulated",
      data: backupPlan,
      errorInfo: err.message
    });
  }
});

// OAuth Callback Route for Google OAuth Client-Side Flow
app.get(["/auth/callback", "/auth/callback/"], (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="utf-8">
        <title>Autentikasi Google Drive...</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
            background-color: #f8fafc;
            color: #1e293b;
            text-align: center;
          }
          .card {
            background: white;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
            max-width: 400px;
          }
          .spinner {
            border: 4px solid #e2e8f0;
            border-top: 4px solid #3b82f6;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px auto;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="spinner"></div>
          <h2>Menyelesaikan Autentikasi</h2>
          <p>Sedang menghubungkan ke Google Drive, mohon tunggu...</p>
        </div>
        <script>
          const hash = window.location.hash;
          if (hash) {
            const params = new URLSearchParams(hash.substring(1));
            const accessToken = params.get("access_token");
            const error = params.get("error");
            
            if (accessToken) {
              if (window.opener) {
                window.opener.postMessage({ type: "GOOGLE_OAUTH_SUCCESS", accessToken }, "*");
                window.close();
              } else {
                document.querySelector(".card").innerHTML = "<h2>Autentikasi Berhasil!</h2><p>Anda dapat menutup halaman ini sekarang.</p>";
              }
            } else if (error) {
              if (window.opener) {
                window.opener.postMessage({ type: "GOOGLE_OAUTH_FAILURE", error }, "*");
                window.close();
              } else {
                document.querySelector(".card").innerHTML = "<h2>Autentikasi Gagal</h2><p>" + error + "</p>";
              }
            }
          } else {
            const urlParams = new URLSearchParams(window.location.search);
            const error = urlParams.get("error");
            if (error) {
              if (window.opener) {
                window.opener.postMessage({ type: "GOOGLE_OAUTH_FAILURE", error }, "*");
                window.close();
              } else {
                document.querySelector(".card").innerHTML = "<h2>Autentikasi Gagal</h2><p>" + error + "</p>";
              }
            } else {
              document.querySelector(".card").innerHTML = "<h2>Tidak Ada Data Autentikasi</h2><p>Halaman ini digunakan untuk mengakhiri proses login Google Drive.</p>";
            }
          }
        </script>
      </body>
    </html>
  `);
});

// Setup Vite middleware or production serving
async function setupViteAndListen() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

setupViteAndListen();
