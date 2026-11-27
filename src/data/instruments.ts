import type { InstrumentId } from "../types";

export interface InstrumentOption {
  id: InstrumentId;
  label: string;
  initials: string;
  accent: string;
  category: string;
  origin: string;
  description: string;
  character: string[];
  detail: string;
}

/** IDs MUST stay identical to API_CONTRACT.md. Labels may be translated. */
export const instruments: InstrumentOption[] = [
  {
    id: "angklung",
    label: "Angklung",
    initials: "AK",
    accent: "#8bc46c",
    category: "Idiofon bambu",
    origin: "Jawa Barat",
    description:
      "Alat musik bambu yang dimainkan dengan cara digoyang. Setiap tabung menghasilkan satu nada, sehingga satu angklung biasanya dimainkan bersama banyak tabung lain dalam ensembel.",
    character: ["Bambu", "Riang", "Harmonis"],
    detail:
      "Dalam ensembel, setiap pemegang angklung bertanggung jawab atas satu atau beberapa nada. Nada hanya terdengar saat alat digoyang, sehingga ketepatan masuk dan berhenti menjadi bagian penting dari permainan. Angklung tradisional memakai laras sléndro atau pélog, sementara versi modern memakai laras diatonik.",
  },
  {
    id: "gamelan",
    label: "Gamelan",
    initials: "GM",
    accent: "#f0a93c",
    category: "Ensembel perkusi",
    origin: "Jawa, Sunda, Bali",
    description:
      "Ensembel musik tradisional yang tersusun dari alat perkusi logam, gong, kendang, dan instrumen melodi. Gamelan bukan satu alat, melainkan satu sistem musik yang dimainkan bersama.",
    character: ["Logam", "Lapis", "Kolektif"],
    detail:
      "Setiap ensembel gamelan memiliki laras dan tuning sendiri, sehingga tidak ada dua gamelan yang benar-benar sama. Peran instrumen dibagi antara balungan (kerangka melodi), figurasi, perkusi pengatur irama, dan gong yang menandai siklus besar.",
  },
  {
    id: "bonang",
    label: "Bonang",
    initials: "BN",
    accent: "#e8b84b",
    category: "Idiofon logam",
    origin: "Jawa",
    description:
      "Kumpulan gong kecil berbentuk mangkuk yang diletakkan di atas rancangan kayu dan dipukul dengan stik. Bonang memberi figurasi melodi di atas balungan.",
    character: ["Metal", "Ber Kilau", "Figuratif"],
    detail:
      "Bonang barung biasanya berada satu oktaf lebih rendah daripada bonang panerus. Pukulannya yang berpasangan menciptakan pola khas yang mudah dikenali dalam gamelan Jawa, baik sebagai hiasan melodi maupun penanda transisi.",
  },
  {
    id: "saron",
    label: "Saron",
    initials: "SR",
    accent: "#d9a441",
    category: "Idiofon logam",
    origin: "Jawa",
    description:
      "Metallofon dengan bilah logam yang dipukul menggunakan palu kayu. Saron memainkan balungan, yaitu kerangka melodi utama dalam gamelan.",
    character: ["Metal", "Presisi", "Balungan"],
    detail:
      "Saron demung, saron barung, dan saron panerus/Peking membawakan garis melodi yang sama pada oktaf berbeda. Suaranya kering dan pendek, sehingga sangat cocok dipakai sebagai loop ritmis-melodis.",
  },
  {
    id: "gong-ageng",
    label: "Gong Ageng",
    initials: "GA",
    accent: "#c98235",
    category: "Idiofon logam",
    origin: "Jawa",
    description:
      "Gong berukuran besar dengan suara paling rendah dan ekor suara paling panjang dalam gamelan. Gong ageng menandai akhir siklus gendhing.",
    character: ["Low", "Sakral", "Panjang"],
    detail:
      "Dalam tradisi Jawa, gong ageng dianggap sebagai jiwa ensembel. Pukulannya tidak sekadar menandai waktu, tetapi juga memberi bobot emosional pada sebuah komposisi.",
  },
  {
    id: "kendang",
    label: "Kendang",
    initials: "KD",
    accent: "#d98b63",
    category: "Membranofon",
    origin: "Jawa & Jawa Barat",
    description:
      "Drum dua kepala yang memimpin tempo dan dinamika ensembel. Kendang berfungsi seperti 'pengendali' yang memberi isyarat perpindahan bagian lagu.",
    character: ["Drum", "Pengatur tempo", "Dinamis"],
    detail:
      "Dua permukaan kendang menghasilkan suara berbeda: yang besar bersuara rendah dan yang kecil lebih tajam. Perbedaan ini dipakai untuk membentuk pola birama sekaligus memberi aksen pada perubahan suasana.",
  },
  {
    id: "suling",
    label: "Suling",
    initials: "SL",
    accent: "#6fc0b0",
    category: "Aerofon bambu",
    origin: "Jawa Barat & Jawa",
    description:
      "Seruling bambu dengan suara lembut dan bernapas. Suling sering membawa melodi yang melayang di atas ensembel atau berdiri sendiri sebagai instrumen solo.",
    character: ["Bambu", "Lembut", "Melodis"],
    detail:
      "Teknik permainan suling memakai napas, vibrato, dan ornamen seperti bend untuk memberi ekspresi. Dalam gamelan Sunda, suling menjadi penghubung antara balungan dan vokal.",
  },
  {
    id: "kacapi",
    label: "Kacapi",
    initials: "KC",
    accent: "#c9a06b",
    category: "Kordofon petik",
    origin: "Jawa Barat",
    description:
      "Alat musik dawai berbentuk papan resonansi yang dipetik. Kacapi adalah pasangan tetap suling dalam ensembel tembang Sunda.",
    character: ["Dawai", "Kalem", "Akustik"],
    detail:
      "Dawai kacapi direntangkan di atas badan kayu dan dipetik dengan kuku atau jari. Suaranya yang hangat memberi fondasi harmoni sekaligus mengisi ruang di antara garis vokal dan suling.",
  },
  {
    id: "tifa",
    label: "Tifa",
    initials: "TF",
    accent: "#e0835b",
    category: "Membranofon",
    origin: "Papua",
    description:
      "Drum tradisional Papua yang terdiri dari badan kayu dan membran kulit. Tifa dimainkan dalam kelompok untuk menciptakan pola ritmis yang padat dan energik.",
    character: ["Drum", "Energik", "Polirima"],
    detail:
      "Ukuran tifa berbeda-beda, sehingga setiap drum menghasilkan suara dengan tinggi dan karakter berbeda. Kombinasi beberapa tifa menghasilkan pola saling menyeling yang khas dari musik Papua.",
  },
  {
    id: "sasando",
    label: "Sasando",
    initials: "SS",
    accent: "#7ec6a8",
    category: "Kordofon petik",
    origin: "Rote, Nusa Tenggara Timur",
    description:
      "Alat musik dawai khas Pulau Rote yang memiliki tabung resonansi dari bambu. Dipetik dengan jari dan menghasilkan suara derai yang cerah.",
    character: ["Dawai", "Bambu", "Berderai"],
    detail:
      "Bentuknya menyerupai harpa kecil dengan resonator bambu di tengah. Sasando modern memiliki dawai lebih banyak dan sering dipakai untuk arpeggio maupun iringan lagu.",
  },
  {
    id: "gamba",
    label: "Gamba",
    initials: "GB",
    accent: "#d79b6a",
    category: "Kordofon petik",
    origin: "Nusantara",
    description:
      "Alat musik dawai tradisional dengan badan resonansi yang dipetik. Di beberapa daerah, istilah gamba juga dipakai untuk merujuk pada keluarga gambus.",
    character: ["Dawai", "Hangat", "Iringan"],
    detail:
      "Sebagai instrumen iringan, gamba mengisi harmoni dan garis bass sederhana. Karakter petikannya yang lembut membuatnya nyaman dipadukan dengan vokal dan alat musik akustik lain.",
  },
];

export function getInstrument(id: string | undefined) {
  return instruments.find((instrument) => instrument.id === id);
}

export function instrumentLabel(id: InstrumentId) {
  return instruments.find((instrument) => instrument.id === id)?.label ?? id;
}
