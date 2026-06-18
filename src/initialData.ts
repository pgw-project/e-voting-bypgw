import { Candidate, Token } from "./types";

export const initialCandidates: Candidate[] = [
  {
    id: 1,
    noUrut: "01",
    ketua: "Andi Saputra",
    kelasKetua: "XI IPA 1",
    wakil: "Siti Rahmawati",
    kelasWakil: "X IPS 2",
    slogan: "Inovatif, Kolaboratif, dan Berkarakter",
    visi: "Menjadikan OSIS sebagai wadah aspirasi siswa yang inklusif, kreatif, serta menjunjung tinggi akhlak mulia di era digital.",
    misi: [
      "Optimalisasi pemanfaatan media sosial sekolah untuk transparansi informasi.",
      "Menyelenggarakan pekan kreativitas seni, sains, dan olahraga terpadu.",
      "Membangun program kepedulian sosial antar sesama siswa yang membutuhkan."
    ],
    avatar: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=400",
    avatarKetua: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200",
    avatarWakil: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
    votes: 4
  },
  {
    id: 2,
    noUrut: "02",
    ketua: "Farel Bramantyo",
    kelasKetua: "XI IPS 1",
    wakil: "Salsabila Putri",
    kelasWakil: "XI IPA 3",
    slogan: "Aksi Nyata, Hijau, dan Berprestasi",
    visi: "Mewujudkan lingkungan sekolah yang unggul di bidang akademik-nonakademik, peduli lingkungan hidup, dan berjiwa wirausaha.",
    misi: [
      "Menerapkan sistem pengelolaan sampah mandiri (Green School) berbasis OSIS.",
      "Mengadakan pelatihan kepemimpinan dan workshop digital entrepreneurship gratis.",
      "Mempererat relasi antarklub ekstrakurikuler guna meningkatkan prestasi regional."
    ],
    avatar: "https://images.unsplash.com/photo-1517256673644-36ad11246d21?auto=format&fit=crop&q=80&w=400",
    avatarKetua: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    avatarWakil: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200",
    votes: 7
  },
  {
    id: 3,
    noUrut: "03",
    ketua: "Rian Hidayat",
    kelasKetua: "XI IPA 4",
    wakil: "Lutfi Al-Ghazali",
    kelasWakil: "X IPA 1",
    slogan: "Sinergi Bersama demi OSIS Berintegritas",
    visi: "Menumbuhkan jiwa kepemimpinan siswa yang adaptif terhadap perubahan teknologi tanpa melupakan nilai-nilai luhur budaya bangsa.",
    misi: [
      "Mengembangkan platform aspirasi online interaktif untuk seluruh siswa.",
      "Meningkatkan kualitas bimbingan belajar teman sebaya menjelang ujian nasional.",
      "Mengadakan festival kebudayaan daerah guna melestarikan warisan nasional."
    ],
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400",
    avatarKetua: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
    avatarWakil: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
    votes: 2
  }
];

export const initialTokens: Token[] = [
  { id: "1", code: "OSIS99", used: false, votedFor: null },
  { id: "2", code: "VOTE01", used: true, votedFor: 2 },
  { id: "3", code: "VOTE02", used: true, votedFor: 1 },
  { id: "4", code: "SISWA3", used: false, votedFor: null },
  { id: "5", code: "OSIS88", used: false, votedFor: null },
  { id: "6", code: "PEMILIH", used: false, votedFor: null },
  { id: "7", code: "TOKEN7", used: false, votedFor: null }
];
