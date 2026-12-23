// ============================================================
// DATA UNDANGAN — ubah semua isi pernikahan di file ini saja
// (nama, foto, tanggal, lokasi, rekening, cerita, dll)
// ============================================================

export const COUPLE = {
  pria: {
    panggilan: "Rizky",
    lengkap: "Rizky Pratama, S.T.",
    urutan: "Putra pertama",
    ayah: "Bapak Ahmad Fauzi",
    ibu: "Ibu Siti Rahayu",
    foto: "/images/groom.png",
    ig: "@rizkypratama",
  },
  wanita: {
    panggilan: "Putri",
    lengkap: "Putri Amelia Maharani, S.E.",
    urutan: "Putri kedua",
    ayah: "Bapak Budi Santoso",
    ibu: "Ibu Dewi Lestari",
    foto: "/images/bride.png",
    ig: "@putriamelia",
  },
};

export const EVENTS = [
  {
    id: "akad",
    nama: "Akad Nikah",
    hari: "Sabtu",
    tanggal: "6 Februari 2027",
    waktu: "08.00 - 10.00 WIB",
    tempat: "Masjid Al-Ikhlas",
    alamat: "Jl. Melati No. 21, Kebayoran Baru, Jakarta Selatan",
    maps: "https://maps.google.com/?q=Masjid+Al-Ikhlas+Jakarta+Selatan",
  },
  {
    id: "resepsi",
    nama: "Resepsi",
    hari: "Sabtu",
    tanggal: "6 Februari 2027",
    waktu: "11.00 - 14.00 WIB",
    tempat: "Gedung Serbaguna Cempaka",
    alamat: "Jl. Anggrek No. 8, Kebayoran Baru, Jakarta Selatan",
    maps: "https://maps.google.com/?q=Gedung+Cempaka+Jakarta+Selatan",
  },
];

export const DOA = {
  sumber: "QS. Ar-Rum : 21",
  arab:
    "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ",
  terjemah:
    "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda kebesaran-Nya bagi kaum yang berpikir.",
};

export const STORY = [
  {
    tahun: "2019",
    judul: "Pertama Bertemu",
    teks: "Kami dipertemukan di kampus, saat acara orientasi mahasiswa baru. Rizky yang tak sengaja menumpahkan kopinya di buku catatan Putri, dan dari situ percakapan pertama kami dimulai.",
  },
  {
    tahun: "2021",
    judul: "Mulai Menjalin",
    teks: "Setelah saling mengenal lama, Rizky memberanikan diri menyatakan perasaannya di bawah pohon sakura kampus. Sejak hari itu, kami memutuskan untuk saling menemani.",
  },
  {
    tahun: "2025",
    judul: "Lamaran",
    teks: "Dengan restu kedua orang tua, Rizky melamar Putri di kediaman keluarga Putri, disaksikan oleh keluarga besar dan sahabat terdekat. Alhamdulillah, lamaran itu diterima.",
  },
  {
    tahun: "2027",
    judul: "Menuju Pelaminan",
    teks: "Dan kini, dengan memohon rahmat dan ridha Allah SWT, kami memutuskan untuk melangkah ke jenjang berikutnya: pernikahan yang Insya Allah abadi.",
  },
];

export const GIFT = {
  rekening: [
    { bank: "BCA", nomor: "1234567890", atas: "Rizky Pratama" },
    { bank: "Mandiri", nomor: "0987654321", atas: "Putri Amelia" },
  ],
  alamatKado:
    "Jl. Melati No. 21, Kebayoran Baru, Jakarta Selatan 12140 (a.n. Putri Amelia)",
};

export const CLOSING_TEXT =
  "Terima kasih sudah berkeliling dan menjadi bagian dari hari paling bahagia kami. Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai. Wassalamualaikum warahmatullahi wabarakatuh. Sampai jumpa di hari besar!";

// ============================================================
// PETA & MEJA (posisi dalam koordinat dunia, satuan pixel-art)
// ============================================================

// Peta KECIL & KOMPAK — semua meja rapat di sekitar aisle,
// jarak jalan maksimal ~3 detik dari gerbang.
export const WORLD = { w: 680, h: 540 };

export const STAGE = { x: 340, y: 76 }; // panggung / gapura atas
export const ENTRANCE = { x: 340, y: 495 }; // pemain muncul di sini

export const TABLES = [
  { id: "doa",     label: "Doa",        icon: "book",     x: 210, y: 240 },
  { id: "couple",  label: "Mempelai",   icon: "heart",    x: 470, y: 240 },
  { id: "event",   label: "Acara",      icon: "calendar", x: 210, y: 320 },
  { id: "gallery", label: "Galeri",     icon: "camera",   x: 470, y: 320 },
  { id: "story",   label: "Cerita Kami",icon: "book2",    x: 210, y: 400 },
  { id: "gift",    label: "Hadiah",     icon: "gift",     x: 470, y: 400 },
  { id: "rsvp",    label: "RSVP",       icon: "envelope", x: 210, y: 480 },
  { id: "closing", label: "Penutup",    icon: "ring",     x: 340, y: 195 },
];
