import { QuizQuestion, SlideChapter } from "@/types";

export const PRESENTATION_INFO = {
  title: "Forum Diskusi & Sesi Tanya Jawab",
  subtitle:
    "Presentasi Kelompok 10 • Ilmu Sosial Dasar (Pertentangan Sosial & Integrasi Masyarakat)",
  presenters: "Agung Frakoso & Elifa Baryza Ramadani",
  groupLabel: "Kelompok 10",
  totalSlides: 28,
  pdfPath: "/ISBD_2.pdf",
  defaultPin: "1010",
};

export const SLIDE_CHAPTERS: SlideChapter[] = [
  {
    id: "bab-1",
    startSlide: 1,
    endSlide: 3,
    title: "Pembuka, Latar Belakang & Rumusan Masalah",
    summary:
      "Pengantar dinamika masyarakat majemuk, mengapa perbedaan sosial dapat memicu pertentangan, serta rumusan masalah utama.",
    highlights: [
      "Identitas Kelompok 10 & topik Pertentangan Sosial & Integrasi Masyarakat",
      "Latar belakang keberagaman kepentingan dan nilai di masyarakat",
      "Rumusan masalah & tujuan pembahasan",
    ],
  },
  {
    id: "bab-2",
    startSlide: 4,
    endSlide: 7,
    title: "Perbedaan Kepentingan dalam Pertentangan Sosial",
    summary:
      "Empat dimensi kepentingan yang sering memicu konflik sosial dalam kehidupan bermasyarakat.",
    highlights: [
      "Kepentingan Ekonomi (kesenjangan pemilik modal/borjuis & pekerja/proletar)",
      "Kepentingan Politik (perebutan kekuasaan dan pengaruh kebijakan)",
      "Kepentingan Status & Prestige (pengakuan sosial dan kehormatan)",
      "Kepentingan Ideologi & Nilai (benturan prinsip dan keyakinan)",
    ],
  },
  {
    id: "bab-3",
    startSlide: 8,
    endSlide: 9,
    title: "Komponen-Komponen Sikap & Ilustrasi Kasus Kos-Kosan",
    summary:
      "Tiga komponen pembentuk sikap manusia dalam merespons perbedaan sosial beserta studi kasus kehidupan kos-kosan.",
    highlights: [
      "Komponen Kognitif: pengetahuan, keyakinan, dan persepsi",
      "Komponen Afektif: aspek emosional, perasaan suka atau benci",
      "Komponen Konatif: kecenderungan bertindak atau berperilaku",
      "Ilustrasi Kasus Kos-Kosan dalam interaksi sehari-hari",
    ],
  },
  {
    id: "bab-4",
    startSlide: 10,
    endSlide: 19,
    title: "Prasangka, Stereotipe, Diskriminasi, Etnosentrisme & Faktor Penyebabnya",
    summary:
      "Konsep mendalam mengenai bias sosial, asal-usul prasangka (prejudicium), serta mekanisme psikologis & struktural penyebabnya.",
    highlights: [
      "Prasangka (prejudicium): penilaian sebelum pengujian bukti secara objektif",
      "Stereotipe (generalisasi kaku) & Diskriminasi (perlakuan tidak adil)",
      "Etnosentrisme: menilai budaya lain memakai standar budaya sendiri",
      "Faktor penyebab termasuk Mekanisme Kambing Hitam (Scapegoating)",
    ],
  },
  {
    id: "bab-5",
    startSlide: 20,
    endSlide: 23,
    title: "Integrasi Masyarakat, Syarat & Upaya Strategis",
    summary:
      "Proses penyatuan unsur-unsur yang berbeda dalam masyarakat agar tercipta keserasian sosial tanpa menghilangkan identitas.",
    highlights: [
      "Pengertian integrasi sosial dalam masyarakat majemuk",
      "Syarat terwujudnya integrasi: konsensus nilai, saling menghargai & keterbukaan",
      "Upaya strategis: dialog lintas kelompok, pendidikan multikultural, keadilan sosial",
    ],
  },
  {
    id: "bab-6",
    startSlide: 24,
    endSlide: 28,
    title: "Kesimpulan, Saran & Daftar Pustaka",
    summary:
      "Rangkuman keterkaitan antara pertentangan sosial, pengendalian prasangka, dan langkah menuju integrasi masyarakat.",
    highlights: [
      "Kesimpulan utama materi Pertentangan Sosial & Integrasi Masyarakat",
      "Saran praktis bagi mahasiswa dan masyarakat luas",
      "Daftar pustaka & referensi ilmiah",
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question:
      "Akar konflik yang dipicu kesenjangan pemilik modal (borjuis) dan pekerja (proletar) termasuk kepentingan?",
    options: ["Politik", "Ekonomi", "Status & Prestige", "Ideologi & Nilai"],
    correctIndex: 1,
    explanation:
      "Konflik antara pemilik modal (borjuis) dan pekerja (proletar) berkaitan langsung dengan distribusi sumber daya, upah, dan kepemilikan alat produksi yang termasuk dalam kepentingan Ekonomi.",
    slideRef: "Slide 4–7",
  },
  {
    id: 2,
    question:
      "Komponen sikap yang berupa aspek emosional atau perasaan suka/benci terhadap suatu kelompok disebut?",
    options: ["Kognitif", "Konatif", "Afektif", "Normatif"],
    correctIndex: 2,
    explanation:
      "Komponen Afektif berkaitan dengan dimensi emosional atau perasaan (suka, tidak suka, simpati, atau benci) seseorang terhadap suatu objek atau kelompok sosial.",
    slideRef: "Slide 8–9",
  },
  {
    id: 3,
    question:
      "Istilah Latin 'prejudicium' yang menjadi asal kata prasangka memiliki arti?",
    options: [
      "Penolakan terhadap budaya asing secara mutlak",
      "Penilaian sebelum pengujian bukti secara objektif",
      "Perlakuan istimewa kepada kelompok mayoritas",
      "Kesepakatan nilai antar kelompok masyarakat",
    ],
    correctIndex: 1,
    explanation:
      "Secara etimologis, 'prejudicium' berarti penilaian atau keputusan yang diambil sebelum fakta dan bukti diuji secara objektif.",
    slideRef: "Slide 10–19",
  },
  {
    id: 4,
    question:
      "Melampiaskan frustrasi akibat krisis ekonomi kepada kelompok minoritas yang lemah disebut faktor?",
    options: [
      "Etnosentrisme",
      "Asimilasi Paksa",
      "Mekanisme Kambing Hitam (Scapegoating)",
      "Konsensus Normatif",
    ],
    correctIndex: 2,
    explanation:
      "Mekanisme Kambing Hitam (Scapegoating) terjadi ketika kelompok yang mengalami frustrasi (misalnya krisis ekonomi) melampiaskan kemarahannya kepada kelompok minoritas yang lebih lemah.",
    slideRef: "Slide 10–19",
  },
  {
    id: 5,
    question:
      "Berikut ini yang BUKAN termasuk syarat terwujudnya integrasi sosial adalah?",
    options: [
      "Adanya kesepakatan bersama mengenai nilai dan norma dasar",
      "Penyeragaman budaya minoritas",
      "Saling menghargai dan toleransi antar kelompok",
      "Keadilan akses sosial dan komunikasi lintas kelompok",
    ],
    correctIndex: 1,
    explanation:
      "Integrasi sosial bukan berarti penyeragaman atau penghapusan budaya minoritas, melainkan penyatuan dalam keragaman melalui konsensus nilai, toleransi, dan keadilan sosial.",
    slideRef: "Slide 20–23",
  },
];
