/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Vote,
  Shield,
  Users,
  Key,
  Ticket,
  ArrowRight,
  Lock,
  Unlock,
  PlusCircle,
  Trash2,
  X,
  Zap,
  BarChart2,
  Percent,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FolderOpen,
  UserCheck,
  LogOut,
  Pencil,
  Copy,
  Sparkles,
  Info,
  Layers,
  Award,
  FileSpreadsheet,
  Upload,
  Download,
  Image,
  Link2,
  Printer,
  Clock,
  Calendar,
  Mail
} from "lucide-react";
import * as XLSX from "xlsx";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  Legend
} from "recharts";
import { Candidate, Token } from "./types";
import { initialCandidates, initialTokens } from "./initialData";

// Standalone utility to compress / resize images directly in client-side canvas.
// This prevents large Base64 strings from hitting browser localStorage 5MB quota and causing crashes.
const compressImage = (base64Str: string, maxWidth = 320, maxHeight = 320, quality = 0.75): Promise<string> => {
  return new Promise((resolve) => {
    // If it's already a clean non-base64 URL, do not compress it
    if (!base64Str.startsWith("data:")) {
      resolve(base64Str);
      return;
    }
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = base64Str;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      // Restrict width and height with preservation of aspect ratio
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Soft white fill in the background
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        try {
          const compressed = canvas.toDataURL("image/jpeg", quality);
          resolve(compressed);
        } catch (e) {
          console.error("Canvas toDataURL compression error: ", e);
          resolve(base64Str); // Fallback to raw if browser restricts
        }
      } else {
        resolve(base64Str);
      }
    };
    img.onerror = () => {
      resolve(base64Str);
    };
  });
};

const CustomXAxisTick = (props: any) => {
  const { x, y, payload, barChartData } = props;
  const index = payload?.index;
  const data = barChartData && barChartData[index];
  if (!data) return null;

  return (
    <g transform={`translate(${x},${y})`}>
      <defs>
        <clipPath id={`avatar-clip-k-${index}`}>
          <circle cx="-13" cy="20" r="13" />
        </clipPath>
        <clipPath id={`avatar-clip-w-${index}`}>
          <circle cx="13" cy="20" r="13" />
        </clipPath>
      </defs>
      
      {/* Ketua Avatar */}
      <circle cx="-13" cy="20" r="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth={1} />
      <image
        x="-26"
        y="7"
        width="26"
        height="26"
        href={data.avatarKetua}
        clipPath={`url(#avatar-clip-k-${index})`}
        preserveAspectRatio="xMidYMid slice"
      />

      {/* Wakil Avatar */}
      <circle cx="13" cy="20" r="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth={1} />
      <image
        x="0"
        y="7"
        width="26"
        height="26"
        href={data.avatarWakil}
        clipPath={`url(#avatar-clip-w-${index})`}
        preserveAspectRatio="xMidYMid slice"
      />

      <text x={0} y={48} textAnchor="middle" fill="#475569" fontSize={10} fontWeight="extrabold">
        {data.name}
      </text>
    </g>
  );
};

const CustomYAxisTick = (props: any) => {
  const { x, y, payload, barChartData } = props;
  const index = payload?.index;
  const data = barChartData && barChartData[index];
  if (!data) return null;

  return (
    <g transform={`translate(${x},${y})`}>
      <defs>
        <clipPath id={`avatar-clip-h-k-${index}`}>
          <circle cx="-65" cy="0" r="11" />
        </clipPath>
        <clipPath id={`avatar-clip-h-w-${index}`}>
          <circle cx="-47" cy="0" r="11" />
        </clipPath>
      </defs>
      
      {/* Ketua Avatar */}
      <circle cx="-65" cy="0" r="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth={1} />
      <image
        x="-76"
        y="-11"
        width="22"
        height="22"
        href={data.avatarKetua}
        clipPath={`url(#avatar-clip-h-k-${index})`}
        preserveAspectRatio="xMidYMid slice"
      />

      {/* Wakil Avatar */}
      <circle cx="-47" cy="0" r="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth={1} />
      <image
        x="-58"
        y="-11"
        width="22"
        height="22"
        href={data.avatarWakil}
        clipPath={`url(#avatar-clip-h-w-${index})`}
        preserveAspectRatio="xMidYMid slice"
      />

      {/* Text Label */}
      <text x={-28} y={4} textAnchor="start" fill="#475569" fontSize={10} fontWeight="extrabold">
        {data.name}
      </text>
    </g>
  );
};

const CustomTooltip = (props: any) => {
  const { active, payload, totalVotes } = props;
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const total = totalVotes || 0;
    const pct = total > 0 ? Math.round((data.suara / total) * 100) : 0;
    return (
      <div className="bg-slate-900 border border-slate-700/85 p-3.5 rounded-xl shadow-xl flex flex-col gap-2 max-w-[200px] text-white">
        <div className="text-[9px] uppercase font-black tracking-wider text-indigo-400">
          Detail Perolehan Suara
        </div>
        <div className="flex items-center gap-1.5 bg-slate-850 p-1.5 rounded-lg border border-slate-700/50">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-700 border border-indigo-500/50 flex-shrink-0">
            <img src={data.avatarKetua} alt={data.ketua} referrerPolicy="no-referrer" className="w-full h-full object-cover animate-fade-in" />
          </div>
          <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-700 border border-emerald-500/50 flex-shrink-0 -ml-3">
            <img src={data.avatarWakil} alt={data.wakil} referrerPolicy="no-referrer" className="w-full h-full object-cover animate-fade-in" />
          </div>
          <div className="text-[10px] font-black tracking-tight leading-tight truncate">
            {data.name}
          </div>
        </div>
        <div className="space-y-0.5">
          <div className="flex justify-between text-[11px] font-bold">
            <span className="text-slate-400">Ketua:</span>
            <span className="text-slate-200 truncate max-w-[100px]">{data.ketua}</span>
          </div>
          <div className="flex justify-between text-[11px] font-bold">
            <span className="text-slate-400">Wakil:</span>
            <span className="text-slate-200 truncate max-w-[100px]">{data.wakil}</span>
          </div>
          <div className="flex justify-between text-[11px] font-bold border-t border-slate-800/85 pt-1 mt-1">
            <span className="text-slate-400">Suara:</span>
            <span className="text-indigo-300 font-mono">{data.suara} Suara</span>
          </div>
          <div className="flex justify-between text-[11px] font-bold">
            <span className="text-slate-400">Persen:</span>
            <span className="text-emerald-400 font-mono">{pct}%</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function App() {
  // --- Persistent State Hooks ---
  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    const saved = localStorage.getItem("evoting_candidates");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse candiates state", e);
      }
    }
    return initialCandidates;
  });

  const [tokens, setTokens] = useState<Token[]>(() => {
    const saved = localStorage.getItem("evoting_tokens");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse tokens state", e);
      }
    }
    return initialTokens;
  });

  const [currentVoter, setCurrentVoter] = useState<Token | null>(() => {
    const saved = localStorage.getItem("evoting_current_voter");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse current voter state", e);
      }
    }
    return null;
  });

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem("evoting_admin_authenticated") === "true";
  });

  const [adminPassword, setAdminPassword] = useState<string>(() => {
    return localStorage.getItem("evoting_admin_password") || "admin123";
  });

  const [kopOrg, setKopOrg] = useState<string>(() => {
    return localStorage.getItem("evoting_kop_org") || "ORGANISASI SISWA INTRA SEKOLAH (OSIS)";
  });
  const [kopSub, setKopSub] = useState<string>(() => {
    return localStorage.getItem("evoting_kop_sub") || "PANITIA PELAKSANAAN PEMILIHAN UMUM (KPO)";
  });
  const [kopAddress, setKopAddress] = useState<string>(() => {
    return localStorage.getItem("evoting_kop_address") || "Jl. Pendidikan Nasional No. 15, Kec. Harapan, Kota Raya • Kode Pos 14123 • Telp (021) 555-EVOTING";
  });
  const [kopTitle, setKopTitle] = useState<string>(() => {
    return localStorage.getItem("evoting_kop_title") || "SURAT KEPUTUSAN & BERITA ACARA HASIL REKAPITULASI";
  });
  const [kopLetterNo, setKopLetterNo] = useState<string>(() => {
    return localStorage.getItem("evoting_kop_letterno") || `Nomor SK: 340/OSIS-KPO/EVOTING/${new Date().getFullYear()}`;
  });

  const [votingStartTime, setVotingStartTime] = useState<string>(() => {
    return localStorage.getItem("evoting_voting_start_time") || "";
  });

  const [votingEndTime, setVotingEndTime] = useState<string>(() => {
    return localStorage.getItem("evoting_voting_end_time") || "";
  });

  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  const [chartLayout, setChartLayout] = useState<"vertical-columns" | "horizontal-bars">("vertical-columns");

  const [isFinalStandingsSealed, setIsFinalStandingsSealed] = useState<boolean>(false);
  const [showVoterStandings, setShowVoterStandings] = useState<boolean>(false);

  const [activeView, setActiveView] = useState<"voter-login" | "voter-voting" | "admin" | "admin-login">(() => {
    const savedView = localStorage.getItem("evoting_active_view") as "voter-login" | "voter-voting" | "admin" | "admin-login" | null;
    const savedVoter = localStorage.getItem("evoting_current_voter");
    if (savedVoter) {
      return "voter-voting";
    }
    const isAuth = sessionStorage.getItem("evoting_admin_authenticated") === "true";
    if (savedView === "admin") {
      return isAuth ? "admin" : "admin-login";
    }
    return savedView || "voter-login";
  });

  const [adminEmailInput, setAdminEmailInput] = useState("");
  const [adminPassInput, setAdminPassInput] = useState("");
  const [adminLoginError, setAdminLoginError] = useState("");

  const [changePassCurrent, setChangePassCurrent] = useState("");
  const [changePassNew, setChangePassNew] = useState("");
  const [changePassConfirm, setChangePassConfirm] = useState("");

  const [adminSubTab, setAdminSubTab] = useState<"dashboard" | "tokens" | "candidates">(() => {
    const savedTab = localStorage.getItem("evoting_admin_sub_tab") as "dashboard" | "tokens" | "candidates" | null;
    return savedTab || "dashboard";
  });

  // --- Input & Form States ---
  const [tokenInput, setTokenInput] = useState("");
  const [tokenQuantity, setTokenQuantity] = useState(5);
  const [tokenPrefix, setTokenPrefix] = useState<"RAND" | "OSIS" | "SISWA">("RAND");
  const [tokenSearch, setTokenSearch] = useState("");

  // --- Candidate Form States ---
  const [isCandModalOpen, setIsCandModalOpen] = useState(false);
  const [candFormId, setCandFormId] = useState<number | null>(null);
  const [candFormNo, setCandFormNo] = useState("");
  const [candFormSlogan, setCandFormSlogan] = useState("");
  const [candFormKetua, setCandFormKetua] = useState("");
  const [candFormKelasKetua, setCandFormKelasKetua] = useState("");
  const [candFormWakil, setCandFormWakil] = useState("");
  const [candFormKelasWakil, setCandFormKelasWakil] = useState("");
  const [candFormVisi, setCandFormVisi] = useState("");
  const [candFormMisi, setCandFormMisi] = useState(""); // Multiline textarea
  const [candFormAvatar, setCandFormAvatar] = useState("");
  const [candFormAvatarKetua, setCandFormAvatarKetua] = useState("");
  const [candFormAvatarWakil, setCandFormAvatarWakil] = useState("");

  // --- Custom Notification Modals ---
  const [alertModal, setAlertModal] = useState<{
    open: boolean;
    title: string;
    message: string;
    type: "success" | "warning" | "error";
  } | null>(null);

  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // --- Effects for Syncing to LocalStorage ---
  useEffect(() => {
    try {
      localStorage.setItem("evoting_candidates", JSON.stringify(candidates));
    } catch (e) {
      console.warn("Storage quota warning for candidates:", e);
    }
  }, [candidates]);

  useEffect(() => {
    try {
      localStorage.setItem("evoting_tokens", JSON.stringify(tokens));
    } catch (e) {
      console.warn("Storage quota warning for tokens:", e);
    }
  }, [tokens]);

  useEffect(() => {
    try {
      if (currentVoter) {
        localStorage.setItem("evoting_current_voter", JSON.stringify(currentVoter));
      } else {
        localStorage.removeItem("evoting_current_voter");
      }
    } catch (e) {
      console.warn("Storage warning for voter info:", e);
    }
  }, [currentVoter]);

  useEffect(() => {
    try {
      localStorage.setItem("evoting_active_view", activeView);
    } catch (e) {
      console.warn("Storage warning for active view:", e);
    }
  }, [activeView]);

  useEffect(() => {
    try {
      localStorage.setItem("evoting_admin_sub_tab", adminSubTab);
    } catch (e) {
      console.warn("Storage warning for subtab:", e);
    }
  }, [adminSubTab]);

  // Timer tick effect for countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem("evoting_voting_start_time", votingStartTime);
  }, [votingStartTime]);

  useEffect(() => {
    localStorage.setItem("evoting_voting_end_time", votingEndTime);
  }, [votingEndTime]);

  useEffect(() => {
    localStorage.setItem("evoting_kop_org", kopOrg);
    localStorage.setItem("evoting_kop_sub", kopSub);
    localStorage.setItem("evoting_kop_address", kopAddress);
    localStorage.setItem("evoting_kop_title", kopTitle);
    localStorage.setItem("evoting_kop_letterno", kopLetterNo);
  }, [kopOrg, kopSub, kopAddress, kopTitle, kopLetterNo]);

  // --- Utility Notifications ---
  const triggerAlert = (title: string, message: string, type: "success" | "warning" | "error" = "success") => {
    setAlertModal({ open: true, title, message, type });
  };

  const triggerConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmModal({ open: true, title, message, onConfirm });
  };

  const closeAlert = () => {
    setAlertModal(null);
  };

  const closeConfirm = () => {
    setConfirmModal(null);
  };

  // --- Authentication Handlers ---
  const handleVoterLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    const timeStatus = getVotingStatus();
    if (timeStatus.status !== "active") {
      triggerAlert(
        "Akses Ditutup",
        `Maaf, pendaftaran login bilik suara saat ini dinonaktifkan. ${timeStatus.message}`,
        "error"
      );
      return;
    }

    const cleanToken = tokenInput.trim().toUpperCase();

    if (!cleanToken) {
      triggerAlert("Form Kosong", "Harap masukkan kode token Anda untuk login.", "warning");
      return;
    }

    const matchedToken = tokens.find((t) => t.code === cleanToken);

    if (!matchedToken) {
      triggerAlert(
        "Gagal Masuk",
        "Token tidak terdaftar! Harap periksa kembali token Anda atau hubungi panitia OSIS.",
        "error"
      );
      return;
    }

    if (matchedToken.used) {
      triggerAlert(
        "Token Kedaluwarsa",
        "Maaf, token ini sudah digunakan untuk memberikan suara sebelumnya. Satu token hanya berlaku untuk satu kali pemilihan.",
        "warning"
      );
      return;
    }

    setCurrentVoter(matchedToken);
    setTokenInput("");
    setActiveView("voter-voting");
    triggerAlert("Login Berhasil", "Selamat datang di bilik suara digital! Gunakan hak pilihmu dengan bijaksana.", "success");
  };

  const handleVoterLogout = () => {
    setCurrentVoter(null);
    setActiveView("voter-login");
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Normalize and clean inputs (removing zero-width spaces, tab indents, and carriage returns that can be introduced by copy-pasting)
    const cleanEmailInput = adminEmailInput.replace(/[\u200B-\u200D\uFEFF\r\n\t]/g, "").trim().toLowerCase();
    const cleanPassInput = adminPassInput.replace(/[\u200B-\u200D\uFEFF\r\n\t]/g, "").trim();

    const isEmailValid = cleanEmailInput === "asriantofistek015@gmail.com";
    const isPasswordValid = cleanPassInput === adminPassword;

    if (!isEmailValid) {
      setAdminLoginError("Otentikasi Gagal: Hanya pembuat aplikasi (asriantofistek015@gmail.com) yang berwenang mengakses portal ini.");
      triggerAlert(
        "Akses Ditolak",
        "Email administrator tidak terdaftar atau tidak memiliki izin otorisasi.",
        "error"
      );
      return;
    }

    if (!isPasswordValid) {
      setAdminLoginError("Kata sandi administrator salah. Silakan coba lagi.");
      triggerAlert(
        "Akses Ditolak",
        "Kata sandi administrator salah. Silakan coba lagi.",
        "error"
      );
      return;
    }

    setIsAdminAuthenticated(true);
    sessionStorage.setItem("evoting_admin_authenticated", "true");
    setActiveView("admin");
    setAdminEmailInput("");
    setAdminPassInput("");
    setAdminLoginError("");
    triggerAlert(
      "Akses Diterima",
      "Selamat datang kembali, Pembuat Aplikasi. Koneksi terenkripsi aman berhasil diverifikasi.",
      "success"
    );
  };

  const handleAdminPasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (changePassCurrent !== adminPassword) {
      triggerAlert("Sandi Lama Salah", "Sandi lama yang Anda masukkan tidak cocok.", "error");
      return;
    }
    if (changePassNew.length < 4) {
      triggerAlert("Sandi Terlalu Pendek", "Sandi baru minimal harus terdiri dari 4 karakter.", "warning");
      return;
    }
    if (changePassNew !== changePassConfirm) {
      triggerAlert("Sandi Tidak Cocok", "Konfirmasi kata sandi baru tidak cocok.", "error");
      return;
    }
    
    setAdminPassword(changePassNew);
    localStorage.setItem("evoting_admin_password", changePassNew);
    setChangePassCurrent("");
    setChangePassNew("");
    setChangePassConfirm("");
    triggerAlert("Sandi Diperbarui!", "Kata sandi admin berhasil diubah. Gunakan sandi baru ini untuk proses masuk berikutnya.", "success");
  };

  // --- Voting Period Time Calculation & Checking Logic ---
  const getVotingStatus = () => {
    if (!votingStartTime && !votingEndTime) {
      return { status: "active", label: "Selalu Terbuka", message: "Sesi pemilihan aktif tanpa batasan jadwal otomatis." };
    }
    
    const nowMs = currentTime.getTime();
    
    if (votingStartTime) {
      const startMs = new Date(votingStartTime).getTime();
      if (nowMs < startMs) {
        return { 
          status: "upcoming", 
          label: "Belum Dimulai", 
          message: "Pemadaman bilik suara. Pemungutan suara belum dibuka.",
          timeDiff: startMs - nowMs 
        };
      }
    }
    
    if (votingEndTime) {
      const endMs = new Date(votingEndTime).getTime();
      if (nowMs > endMs) {
        return { 
          status: "ended", 
          label: "Telah Berakhir", 
          message: "Waktu pemilihan habis. Panel pemungutan suara resmi ditutup.",
          timeDiff: nowMs - endMs
        };
      }
    }
    
    return { status: "active", label: "Sedang Berlangsung", message: "Bilik suara dibuka dan aktif melayani pemilih." };
  };

  const formatCountdown = (ms: number) => {
    if (!ms || ms <= 0) return "00:00:00";
    const totalSecs = Math.floor(ms / 1000);
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    
    return `${hours.toString().padStart(2, '0')} jam : ${mins.toString().padStart(2, '0')} mnt : ${secs.toString().padStart(2, '0')} dtk`;
  };

  // --- Export and Announcement Download Business Logic ---
  const downloadExcelReport = () => {
    // Sheet 1: General Summary
    const summaryData = [
      { "Kategori": "Nama Kegiatan", "Nilai": "Pemilihan Ketua & Wakil Ketua OSIS Terintegrasi Real-Time" },
      { "Kategori": "Tanggal Cetak Pengumuman", "Nilai": new Date().toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) },
      { "Kategori": "Waktu Cetak Laporan", "Nilai": new Date().toLocaleTimeString("id-ID") + " WIB" },
      { "Kategori": "Total Daftar Pemilih Tetap (DPT)", "Nilai": totalTokens },
      { "Kategori": "Total Suara Masuk (Partisipasi)", "Nilai": totalVotes },
      { "Kategori": "Total Suara Belum Masuk (Golput)", "Nilai": unusedTokensCount },
      { "Kategori": "Persentase Partisipasi", "Nilai": `${participationRate}%` },
      { "Kategori": "Pasangan Calon Terpilih (Peringkat 1)", "Nilai": standings.length > 0 ? `Paslon ${standings[0].noUrut} (${standings[0].ketua} & ${standings[0].wakil})` : "Belum ada paslon" },
      { "Kategori": "Perolehan Suara Terpilih", "Nilai": standings.length > 0 ? `${standings[0].votes} Suara` : "0" }
    ];

    // Sheet 2: Candidate Standings List
    const candidateRows = candidates.map((c) => {
      const votesShare = totalVotes > 0 ? Math.round((c.votes / totalVotes) * 100) : 0;
      const rankIdx = standings.findIndex(sc => sc.id === c.id);
      return {
        "Peringkat": rankIdx !== -1 ? rankIdx + 1 : "-",
        "No Urut": c.noUrut,
        "Ketua": c.ketua,
        "Kelas Ketua": c.kelasKetua,
        "Wakil": c.wakil,
        "Kelas Wakil": c.kelasWakil,
        "Slogan Kampanye": c.slogan,
        "Jumlah Perolehan Suara": c.votes,
        "Persentase": `${votesShare}%`
      };
    });

    // Sheet 3: Voter Participation & Verification Checklist
    const participationRows = tokens.map((t, idx) => ({
      "No": idx + 1,
      "NISN / ID Pemilih": t.nisn || "-",
      "Nama Pemilih": t.nama || "Siswa Terdaftar",
      "Kelas": t.kelas || "-",
      "Kode Akses Token": t.code,
      "Status Keikutsertaan": t.used ? "Sudah Memilih" : "Belum Memilih"
    }));

    try {
      const wb = XLSX.utils.book_new();

      const wsSummary = XLSX.utils.json_to_sheet(summaryData);
      const wsCandidates = XLSX.utils.json_to_sheet(candidateRows);
      const wsParticipation = XLSX.utils.json_to_sheet(participationRows);

      XLSX.utils.book_append_sheet(wb, wsSummary, "Ringkasan Hasil");
      XLSX.utils.book_append_sheet(wb, wsCandidates, "Perolehan Paslon");
      XLSX.utils.book_append_sheet(wb, wsParticipation, "Data Partisipasi");

      XLSX.writeFile(wb, "PENGUMUMAN_LENGKAP_PEMILIHAN_OSIS_EXCEL.xlsx");
      triggerAlert("Excel Terunduh", "Arsip laporan rekapitulasi data e-voting berhasil diekspor ke format Excel.", "success");
    } catch (error) {
      console.error("Failed to export Excel", error);
      triggerAlert("Ekspor Gagal", "Gagal mengonversi data ke dokumen Excel.", "error");
    }
  };

  const downloadTextReport = () => {
    const formattedDate = new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
    const formattedTime = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";
    const winnerText = standings.length > 0 
      ? `PASANGAN CALON NOMOR URUT ${standings[0].noUrut} atas nama ${standings[0].ketua.toUpperCase()} & ${standings[0].wakil.toUpperCase()}`
      : "BELUM ADA PEMENANG";

    const reportText = `================================================================================
                    ${kopOrg.toUpperCase()}
                    ${kopSub.toUpperCase()}
                     SURAT KEPUTUSAN DAN BERITA ACARA RESMI
                     ${kopTitle.toUpperCase()}
                     ${kopLetterNo}
================================================================================

Pada hari ini, ${formattedDate}, pukul ${formattedTime}, Panitia Pelaksana E-Voting
Pemilihan Umum OSIS telah melaksanakan rekapitulasi perhitungan suara akhir secara
adil, jujur, transparan, dan terkoneksi secara langsung.

Berikut adalah lembaran pengumuman laporan komprehensif data hasil perolehan:

--------------------------------------------------------------------------------
I. STATISTIK RUJUKAN DAN PARTISIPASI PEMILIH
--------------------------------------------------------------------------------
- Daftar Pemilih Tetap (DPT)         : ${totalTokens} Siswa / Pemilih Terdaftar
- Partisipasi Pengguna Hak Suara     : ${totalVotes} Suara (${participationRate}%)
- Golput / Tidak Berpartisipasi     : ${unusedTokensCount} Suara (${100 - participationRate}%)
- Status Pengawasan Lapangan        : VERIFIED / TERVERIFIKASI AMAN DAN SAH

--------------------------------------------------------------------------------
II. REKAPITULASI DETAIL PEROLEHAN SUARA PASANGAN CALON (PASLON)
--------------------------------------------------------------------------------
${candidates.map((c) => {
  const pct = totalVotes > 0 ? Math.round((c.votes / totalVotes) * 100) : 0;
  const rank = standings.findIndex(sc => sc.id === c.id) + 1;
  return `[Pasangan Calon Nomor Urut ${c.noUrut}]
- Calon Ketua OSIS   : ${c.ketua} (Kelas ${c.kelasKetua})
- Calon Wakil OSIS   : ${c.wakil} (Kelas ${c.kelasWakil})
- Slogan Kampanye    : "${c.slogan}"
- Total Suara Masuk  : ${c.votes} Suara
- Persentase Suara   : ${pct}%
- Posisi Peringkat   : Peringkat Ke-${rank}
--------------------------------------------------------------------------------`;
}).join("\n")}

--------------------------------------------------------------------------------
III. PENETAPAN PASANGAN CALON KETUA & WAKIL KETUA OSIS TERPILIH
--------------------------------------------------------------------------------
Menimbang seluruh perolehan sah di atas, Panitia menetapkan secara mutlak bahwa:

>>> ${winnerText} <<<

Berhak dan sah ditetapkan sebagai KETUA & WAKIL KETUA OSIS TERPILIH untuk masa bakti
pengurusan yang baru. Segala keputusan mutlak, didukung oleh sistem log e-voting,
dan tidak dapat diganggu gugat dari pihak lain.

Demikian pengumuman berkas Berita Acara ini disahkan untuk dipergunakan seperlunya.

Disahkan di : Lingkungan Kampus Sekolah
Tanggal      : ${formattedDate}
Waktu        : ${formattedTime}

--------------------------------------------------------------------------------
                           LEMBAR SEGEL DAN TANDA TANGAN
--------------------------------------------------------------------------------

      Panitia Pemilihan OSIS,                       Pembina OSIS Sekolah,


     [________________________]                    [________________________]
      Ketua Panitia                                 NIP.


                                 Mengetahui,
                               Kepala Sekolah,


                           [________________________]
                            NIP.
`;

    try {
      const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "PENGUMUMAN_MUTLAK_HASIL_E-VOTING_OSIS.txt";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      triggerAlert("Laporan Terunduh", "Surat Keputusan Berita Acara telah diunduh sebagai berkas teks plano.", "success");
    } catch (err) {
      console.error(err);
      triggerAlert("Gagal Mengunduh", "Terjadi kegagalan saat mengekspor berkas berita acara.", "error");
    }
  };

  const handlePrintPDF = () => {
    const printContent = document.querySelector(".print-document-container");
    if (!printContent) {
      triggerAlert("Cetak Gagal", "Dokumen berita acara tidak ditemukan di layar.", "error");
      return;
    }

    const win = window.open("", "_blank");
    if (!win) {
      // Fallback directly to the page's built-in print if pop-up is completely blocked
      triggerAlert(
        "Pop-up Terblokir",
        "Peramban memblokir jendela cetak baru. Silakan periksa pengaturan pemblokir pop-up di pojok kanan atas peramban Anda, atau gunakan tautan 'Buka Tab Baru' di navigasi aplikasi.",
        "warning"
      );
      window.print();
      return;
    }

    let styleElementsHTML = "";
    document.querySelectorAll("style, link[rel='stylesheet']").forEach((el) => {
      styleElementsHTML += el.outerHTML;
    });

    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Surat Keputusan dan Berita Acara Rekapitulasi E-Voting OSIS</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;950&display=swap" rel="stylesheet">
          ${styleElementsHTML}
          <style>
            body {
              background-color: #ffffff !important;
              color: #000000 !important;
              font-family: 'Inter', sans-serif !important;
              padding: 40px !important;
              margin: 0 !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .print-document-container {
              border: none !important;
              box-shadow: none !important;
              background: #ffffff !important;
              color: #000000 !important;
              max-width: 100% !important;
              width: 100% !important;
              padding: 0px !important;
              margin: 0 auto !important;
            }
            /* Clear pure high contrast layouts for printout */
            .print-document-container * {
              color: #000000 !important;
            }
            table {
              border-collapse: collapse !important;
              width: 100% !important;
              margin-top: 15px !important;
              margin-bottom: 20px !important;
            }
            th, td {
              border: 1px solid #000000 !important;
              padding: 8px 12px !important;
              font-size: 10pt !important;
              color: #000000 !important;
            }
            th {
              background-color: #f1f5f9 !important;
              font-weight: bold !important;
            }
            .no-print {
              display: none !important;
            }
            @media print {
              body {
                padding: 0 !important;
              }
              @page {
                size: A4;
                margin: 15mm;
              }
            }
          </style>
        </head>
        <body class="bg-white">
          <div class="print-document-container">
            ${printContent.innerHTML}
          </div>
          <script>
            window.addEventListener('DOMContentLoaded', () => {
              const imgs = document.querySelectorAll('img');
              let loadedCount = 0;
              
              const triggerPrinting = () => {
                setTimeout(() => {
                  window.print();
                }, 800);
              };

              if (imgs.length === 0) {
                triggerPrinting();
              } else {
                imgs.forEach((img) => {
                  if (img.complete) {
                    loadedCount++;
                    if (loadedCount === imgs.length) triggerPrinting();
                  } else {
                    img.addEventListener('load', () => {
                      loadedCount++;
                      if (loadedCount === imgs.length) triggerPrinting();
                    });
                    img.addEventListener('error', () => {
                      loadedCount++;
                      if (loadedCount === imgs.length) triggerPrinting();
                    });
                  }
                });
                setTimeout(triggerPrinting, 3000);
              }
            });
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  // --- Voting Business Logic ---
  const handleVoteSubmit = (candId: number, candNames: string) => {
    const timeStatus = getVotingStatus();
    if (timeStatus.status !== "active") {
      triggerAlert(
        "Bilik Suara Ditutup",
        `Maaf, Anda tidak dapat memberikan suara Anda saat ini. ${timeStatus.message}`,
        "error"
      );
      setCurrentVoter(null);
      setActiveView("voter-login");
      return;
    }

    if (!currentVoter) {
      triggerAlert("Sesi Berakhir", "Sesi login Anda tidak valid. Silakan login kembali.", "error");
      setActiveView("voter-login");
      return;
    }

    const targetCand = candidates.find((c) => c.id === candId);
    const candidateNumber = targetCand ? targetCand.noUrut : "";

    triggerConfirm(
      "Konfirmasi Suara Anda",
      `Apakah Anda yakin ingin memberikan suara Anda kepada pasangan Calon Nomor Urut [${candidateNumber}] ${candNames}? Tindakan ini sah dan tidak dapat diubah kembali.`,
      () => {
        // Increment candidate votes
        setCandidates((prev) =>
          prev.map((c) => (c.id === candId ? { ...c, votes: c.votes + 1 } : c))
        );

        // Mark token as used
        setTokens((prev) =>
          prev.map((t) =>
            t.id === currentVoter.id ? { ...t, used: true, votedFor: candId } : t
          )
        );

        // Logout
        setCurrentVoter(null);
        setActiveView("voter-login");
        triggerAlert(
          "Suara Anda Berhasil Disimpan!",
          "Suara emas Anda telah terekam secara aman, rahasia, dan transparan oleh sistem e-voting.",
          "success"
        );
      }
    );
  };

  // --- Admin Logic: Tokens Management ---
  const handleGenerateTokens = () => {
    if (tokenQuantity < 1 || tokenQuantity > 100) {
      triggerAlert("Jumlah Tidak Valid", "Anda hanya dapat memproses 1 hingga 100 token dalam sekali waktu.", "warning");
      return;
    }

    const charset = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // readable chars without ambiguous letters (O, I, 1, 0, etc.)
    const generated: Token[] = [];

    for (let i = 0; i < tokenQuantity; i++) {
      let suffix = "";
      for (let j = 0; j < 4; j++) {
        suffix += charset.charAt(Math.floor(Math.random() * charset.length));
      }

      let code = "";
      if (tokenPrefix === "OSIS") {
        code = `OSIS-${suffix}`;
      } else if (tokenPrefix === "SISWA") {
        code = `SISWA-${suffix}`;
      } else {
        // RandomPerfect prefix
        let randomPrefix = "";
        for (let j = 0; j < 4; j++) {
          randomPrefix += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        code = `${randomPrefix}${suffix}`;
      }

      // Safeguard duplicates
      const isDuplicateInState = tokens.some((t) => t.code === code);
      const isDuplicateInGenerated = generated.some((t) => t.code === code);

      if (isDuplicateInState || isDuplicateInGenerated) {
        i--; // Retrying iteration to maintain precise amount
        continue;
      }

      generated.push({
        id: `t-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 4)}`,
        code: code,
        used: false,
        votedFor: null
      });
    }

    setTokens((prev) => [...prev, ...generated]);
    triggerAlert("Token Berhasil Dibuat", `${tokenQuantity} token baru telah sukses dibuat secara acak.`, "success");
  };

  const handleClearAllTokens = () => {
    triggerConfirm(
      "Hapus Semua Token?",
      "Apakah Anda yakin ingin menghapus seluruh token pemilih dari database? Semua riwayat suara pemilih juga akan dibersihkan.",
      () => {
        setTokens([]);
        setCandidates((prev) => prev.map((c) => ({ ...c, votes: 0 })));
        triggerAlert("Sukses Reset", "Semua data token dan ringkasan perolehan suara sudah dikosongkan.", "success");
      }
    );
  };

  const handleDeleteSingleToken = (tokenId: string, tokenCode: string) => {
    triggerConfirm(
      "Hapus Token?",
      `Apakah Anda benar-benar ingin menghapus token [${tokenCode}]?`,
      () => {
        const targetToken = tokens.find((t) => t.id === tokenId);
        
        // If the token was used, we also reduce votes of target candidate to preserve integrity
        if (targetToken?.used && targetToken.votedFor !== null) {
          const candId = targetToken.votedFor;
          setCandidates((prev) =>
            prev.map((c) => (c.id === candId ? { ...c, votes: Math.max(0, c.votes - 1) } : c))
          );
        }

        setTokens((prev) => prev.filter((t) => t.id !== tokenId));
        triggerAlert("Token Dihapus", `Token ${tokenCode} berhasil dihapus dari database.`, "success");
      }
    );
  };

  const downloadTemplate = () => {
    try {
      const templateData = [
        {
          "Nama Siswa": "Andi Pratama",
          "Kelas": "XI MIPA 1",
          "NISN": "0081234567",
          "Token (Opsional)": "ANDI99"
        },
        {
          "Nama Siswa": "Siti Aminah",
          "Kelas": "XI IPS 2",
          "NISN": "0087654321",
          "Token (Opsional)": ""
        },
        {
          "Nama Siswa": "Rian Ardiansyah",
          "Kelas": "X-3",
          "NISN": "0091122334",
          "Token (Opsional)": ""
        }
      ];

      const worksheet = XLSX.utils.json_to_sheet(templateData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Daftar Siswa");
      
      // Auto-size columns slightly for neatness
      const maxColWidth = [{ wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 20 }];
      worksheet["!cols"] = maxColWidth;

      XLSX.writeFile(workbook, "Format_Import_Siswa_OSIS.xlsx");
      triggerAlert("Template Berhasil Diunduh", "Silakan buka file excel tersebut, isi data siswa, lalu unggah kembali.", "success");
    } catch (err) {
      console.error(err);
      triggerAlert("Gagal Mengunduh Template", "Terjadi kesalahan saat membuat file template.", "error");
    }
  };

  const downloadRegisteredTokens = () => {
    try {
      if (tokens.length === 0) {
        triggerAlert("Gagal Mengunduh", "Tidak ada data token terdaftar untuk diunduh.", "warning");
        return;
      }

      const dataToExport = tokens.map((t, idx) => ({
        "No": idx + 1,
        "Kode Token": t.code,
        "Nama Siswa (Pemilih)": t.nama || "Token Anonim / Umum",
        "NISN": t.nisn || "-",
        "Kelas": t.kelas || "-",
        "Status Penggunaan": t.used ? "Sudah Memilih" : "Belum Memilih"
      }));

      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Data Token & Pemilih");

      // Set column widths for neat display
      const maxColWidth = [
        { wch: 6 },   // No
        { wch: 20 },  // Kode Token
        { wch: 25 },  // Nama Siswa
        { wch: 15 },  // NISN
        { wch: 15 },  // Kelas
        { wch: 20 }   // Status Penggunaan
      ];
      worksheet["!cols"] = maxColWidth;

      XLSX.writeFile(workbook, `DATA_TOKEN_E_VOTING_${new Date().getFullYear()}.xlsx`);
      triggerAlert(
        "Token Berhasil Diunduh",
        "Dokumen Excel berisi daftar kode token dan identitas pemilih (DPT) telah berhasil diunduh.",
        "success"
      );
    } catch (err) {
      console.error(err);
      triggerAlert("Gagal Mengunduh Token", "Terjadi kesalahan saat mengekspor data token ke file Excel.", "error");
    }
  };

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json<any>(worksheet);

        if (jsonData.length === 0) {
          triggerAlert("File Kosong", "Tidak ditemukan data siswa di sheet pertama file Excel Anda.", "warning");
          return;
        }

        // Parse and validate rows
        const parsedTokens: Token[] = [];
        let duplicateCodeCount = 0;
        let lineErrorCount = 0;

        // Perfect character set for random token generation
        const charset = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

        jsonData.forEach((row: any, index: number) => {
          // Flexible key mapping (case-insensitive & whitespace tolerant)
          const nameKey = Object.keys(row).find((k) => k.toLowerCase().replace(/\s/g, "").includes("namasiswa") || k.toLowerCase().replace(/\s/g, "") === "nama") || "";
          const classKey = Object.keys(row).find((k) => k.toLowerCase().replace(/\s/g, "").includes("kelas")) || "";
          const nisnKey = Object.keys(row).find((k) => k.toLowerCase().replace(/\s/g, "").includes("nisn") || k.toLowerCase().replace(/\s/g, "").includes("nomorinduk")) || "";
          const tokenKey = Object.keys(row).find((k) => k.toLowerCase().replace(/\s/g, "").includes("token")) || "";

          const nama = nameKey ? String(row[nameKey] || "").trim() : "";
          const kelas = classKey ? String(row[classKey] || "").trim() : "";
          const nisn = nisnKey ? String(row[nisnKey] || "").trim() : "";
          let rawToken = tokenKey ? String(row[tokenKey] || "").trim().toUpperCase().replace(/\s/g, "") : "";

          // Enforce that at least Name and Class have to be present
          if (!nama || !kelas) {
            lineErrorCount++;
            return; // skip rows that don't have basic student data
          }

          // If token isn't provided, auto-generate
          if (!rawToken) {
            let uniqueTokenFound = false;
            let attempts = 0;
            while (!uniqueTokenFound && attempts < 100) {
              attempts++;
              let suffix = "";
              for (let j = 0; j < 4; j++) {
                suffix += charset.charAt(Math.floor(Math.random() * charset.length));
              }
              const tryCode = `XLS-${suffix}`;

              const isDuplicateInState = tokens.some((t) => t.code === tryCode);
              const isDuplicateInParsed = parsedTokens.some((t) => t.code === tryCode);

              if (!isDuplicateInState && !isDuplicateInParsed) {
                rawToken = tryCode;
                uniqueTokenFound = true;
              }
            }
            if (!rawToken) {
              // fallback with timestamp if ultra dense duplicate collisions
              rawToken = `X-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
            }
          }

          // Strict duplicate checks on token code
          const isDuplicateInState = tokens.some((t) => t.code === rawToken);
          const isDuplicateInParsed = parsedTokens.some((t) => t.code === rawToken);

          if (isDuplicateInState || isDuplicateInParsed) {
            duplicateCodeCount++;
            // Regenerate duplicate token instead of throwing it away completely, keeping the student
            let suffix = "";
            for (let j = 0; j < 4; j++) {
              suffix += charset.charAt(Math.floor(Math.random() * charset.length));
            }
            rawToken = `XLS-${suffix}`;
          }

          parsedTokens.push({
            id: `xls-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 6)}`,
            code: rawToken,
            used: false,
            votedFor: null,
            nama,
            kelas,
            nisn: nisn || undefined
          });
        });

        if (parsedTokens.length === 0) {
          triggerAlert(
            "Gagal Memproses Siswa",
            `Ditemukan data baris, tapi tidak memenuhi kriteria minimal (Kolom Nama Siswa & Kelas wajib diisi). Terjadi ${lineErrorCount} kesalahan data baris.`,
            "error"
          );
          return;
        }

        // Show a confirmation dialog to user
        triggerConfirm(
          "Konfirmasi Impor Kolektif",
          `Berhasil memindai ${parsedTokens.length} siswa baru dari file Excel. ` +
          (duplicateCodeCount > 0 ? `Terdapat ${duplicateCodeCount} token duplikat yang telah ditangani dan diganti otomatis dengan kode baru. ` : "") +
          (lineErrorCount > 0 ? `Melewatkan ${lineErrorCount} baris tidak lengkap. ` : "") +
          "Apakah Anda yakin ingin memasukkan seluruh siswa ini ke database pemilih OSIS?",
          () => {
            setTokens((prev) => [...prev, ...parsedTokens]);
            triggerAlert("Impor Berhasil", `${parsedTokens.length} siswa sukses didaftarkan sebagai pemilih baru.`, "success");
          }
        );

        // Reset file input value to allow uploading the same file again
        if (e.target) {
          e.target.value = "";
        }
      } catch (err) {
        console.error(err);
        triggerAlert("Kesalahan Parsing", "Format file tidak didukung atau rusak. Silakan gunakan template resmi.", "error");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // --- Admin Logic: Candidates Management ---
  const openCandidateModal = (cand?: Candidate) => {
    if (cand) {
      // Edit mode
      setCandFormId(cand.id);
      setCandFormNo(cand.noUrut);
      setCandFormSlogan(cand.slogan);
      setCandFormKetua(cand.ketua);
      setCandFormKelasKetua(cand.kelasKetua);
      setCandFormWakil(cand.wakil);
      setCandFormKelasWakil(cand.kelasWakil);
      setCandFormVisi(cand.visi);
      setCandFormMisi(cand.misi.join("\n"));
      setCandFormAvatar(cand.avatar);
      setCandFormAvatarKetua(cand.avatarKetua || "");
      setCandFormAvatarWakil(cand.avatarWakil || "");
    } else {
      // Create mode
      setCandFormId(null);
      // Auto predict nomor urut
      const nextNo = candidates.length + 1;
      setCandFormNo(nextNo < 10 ? `0${nextNo}` : `${nextNo}`);
      setCandFormSlogan("");
      setCandFormKetua("");
      setCandFormKelasKetua("");
      setCandFormWakil("");
      setCandFormKelasWakil("");
      setCandFormVisi("");
      setCandFormMisi("");
      setCandFormAvatar("");
      setCandFormAvatarKetua("");
      setCandFormAvatarWakil("");
    }
    setIsCandModalOpen(true);
  };

  const closeCandidateModal = () => {
    setIsCandModalOpen(false);
  };

  const handleSaveCandidate = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !candFormNo.trim() ||
      !candFormKetua.trim() ||
      !candFormKelasKetua.trim() ||
      !candFormWakil.trim() ||
      !candFormKelasWakil.trim() ||
      !candFormVisi.trim() ||
      !candFormMisi.trim()
    ) {
      triggerAlert("Formulir Belum Lengkap", "Harap isi semua kolom wajib bagi pasangan calon.", "warning");
      return;
    }

    // Split misi by lines and filter blanks
    const splittedMisi = candFormMisi
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const targetAvatar = candFormAvatar.trim()
      ? candFormAvatar.trim()
      : `https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=400`;

    const targetAvatarKetua = candFormAvatarKetua.trim()
      ? candFormAvatarKetua.trim()
      : targetAvatar;

    const targetAvatarWakil = candFormAvatarWakil.trim()
      ? candFormAvatarWakil.trim()
      : targetAvatar;

    if (candFormId !== null) {
      // Update existing
      setCandidates((prev) =>
        prev.map((c) =>
          c.id === candFormId
            ? {
                ...c,
                noUrut: candFormNo.trim(),
                slogan: candFormSlogan.trim(),
                ketua: candFormKetua.trim(),
                kelasKetua: candFormKelasKetua.trim(),
                wakil: candFormWakil.trim(),
                kelasWakil: candFormKelasWakil.trim(),
                visi: candFormVisi.trim(),
                misi: splittedMisi,
                avatar: targetAvatar,
                avatarKetua: targetAvatarKetua,
                avatarWakil: targetAvatarWakil
              }
            : c
        )
      );
      triggerAlert("Data Diperbarui", "Profil Pasangan Calon berhasil diperbarui.", "success");
    } else {
      // Create new
      const newCand: Candidate = {
        id: Date.now(),
        noUrut: candFormNo.trim(),
        slogan: candFormSlogan.trim() || "Bersama Kita Maju",
        ketua: candFormKetua.trim(),
        kelasKetua: candFormKelasKetua.trim(),
        wakil: candFormWakil.trim(),
        kelasWakil: candFormKelasWakil.trim(),
        visi: candFormVisi.trim(),
        misi: splittedMisi,
        avatar: targetAvatar,
        avatarKetua: targetAvatarKetua,
        avatarWakil: targetAvatarWakil,
        votes: 0
      };
      setCandidates((prev) => [...prev, newCand]);
      triggerAlert("Paslon Ditambahkan", "Pasangan Calon Ketua & Wakil Ketua OSIS sukses terdaftar.", "success");
    }

    setIsCandModalOpen(false);
  };

  const handleDeleteCandidate = (candId: number, candNo: string) => {
    triggerConfirm(
      "Dilema Penghapusan Paslon",
      `Apakah Anda yakin ingin menghapus Pasangan Calon Nomor Urut ${candNo}? Data perolehan suara paslon ini juga akan lenyap.`,
      () => {
        setCandidates((prev) => prev.filter((c) => c.id !== candId));
        triggerAlert("Paslon Dihapus", `Pasangan Calon ${candNo} berhasil dihapus dari sistem.`, "success");
      }
    );
  };

  // --- Statistics Generators ---
  const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);
  const totalTokens = tokens.length;
  const usedTokensCount = tokens.filter((t) => t.used).length;
  const unusedTokensCount = totalTokens - usedTokensCount;
  const participationRate = totalTokens > 0 ? Math.round((usedTokensCount / totalTokens) * 100) : 0;

  // Sorting candidates descending by votes for Standing Leaderboard
  const standings = [...candidates].sort((a, b) => b.votes - a.votes);

  // Preparing data for the Recharts Bar chart (sorted numerically by noUrut)
  const barChartData = [...candidates]
    .sort((a, b) => {
      const numA = parseInt(a.noUrut) || 0;
      const numB = parseInt(b.noUrut) || 0;
      if (numA !== numB) return numA - numB;
      return a.noUrut.localeCompare(b.noUrut);
    })
    .map((c) => ({
      name: `Paslon ${c.noUrut}`,
      suara: c.votes,
      ketua: c.ketua,
      wakil: c.wakil,
      avatarKetua: c.avatarKetua || c.avatar,
      avatarWakil: c.avatarWakil || c.avatar,
      displayLabel: `No ${c.noUrut}: ${c.ketua.split(" ")[0]} & ${c.wakil.split(" ")[0]}`
    }));

  // Search filter for token tables
  const filteredTokens = tokens.filter((t) =>
    t.code.toLowerCase().includes(tokenSearch.toLowerCase()) ||
    (t.nama || "").toLowerCase().includes(tokenSearch.toLowerCase()) ||
    (t.kelas || "").toLowerCase().includes(tokenSearch.toLowerCase())
  );

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen flex flex-col font-sans transition-colors duration-150">
      
      {/* TOP EVALUATION PANEL */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-800 to-indigo-900 text-white px-4 py-2 text-xs sm:text-sm shadow-md flex flex-col md:flex-row justify-between items-center gap-2">
        <div className="flex items-center gap-2">
          <span className="bg-amber-400 text-slate-900 font-extrabold px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider">
            Panel Evaluasi
          </span>
          <span className="hidden md:inline text-indigo-100 font-medium">
            Gunakan token demo, salin token, atau beralih mode admin secara instan:
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-indigo-950/50 px-2.5 py-1 rounded text-xs text-indigo-200 border border-indigo-500/30 flex items-center gap-1">
            <span className="font-semibold text-white">Token Aktif:</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText("OSIS99");
                triggerAlert("Disalin!", "Token OSIS99 telah disalin ke clipboard.", "success");
              }}
              className="font-mono bg-indigo-900/60 hover:bg-indigo-900 px-1 border border-indigo-500/40 text-white font-bold select-all rounded text-[11px] transition duration-100 uppercase"
              title="Klik untuk menyalin"
            >
              OSIS99
            </button>
            <span className="text-indigo-400">/</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText("SISWA3");
                triggerAlert("Disalin!", "Token SISWA3 telah disalin ke clipboard.", "success");
              }}
              className="font-mono bg-indigo-900/60 hover:bg-indigo-900 px-1 border border-indigo-500/40 text-white font-bold select-all rounded text-[11px] transition duration-100 uppercase"
              title="Klik untuk menyalin"
            >
              SISWA3
            </button>
          </div>
          <button
            id="panel-btn-admin"
            onClick={() => {
              if (isAdminAuthenticated) {
                setActiveView("admin");
              } else {
                setActiveView("admin-login");
              }
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeView === "admin" || activeView === "admin-login"
                ? "bg-amber-400 text-slate-900 shadow-md"
                : "bg-white/10 hover:bg-white/20 text-white"
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-amber-300" /> Mode Admin
          </button>
          <button
            id="panel-btn-pemilih"
            onClick={() => {
              if (currentVoter) {
                setActiveView("voter-voting");
              } else {
                setActiveView("voter-login");
              }
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeView === "voter-login" || activeView === "voter-voting"
                ? "bg-amber-400 text-slate-900 shadow-md"
                : "bg-white/10 hover:bg-white/20 text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5 text-blue-300" /> Mode Pemilih
          </button>
        </div>
      </div>

      {/* HEADER BAR */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Vote className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-lg text-slate-900 leading-tight">
                E-Voting OSIS
              </h1>
              <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">
                By PGW
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {activeView === "admin" ? (
              <div className="flex items-center gap-2">
                <span className="bg-amber-50 text-amber-800 border border-amber-200 text-xs px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 shadow-xs">
                  <Shield className="w-3.5 h-3.5 text-amber-600" /> Administrator
                </span>
                <button
                  onClick={() => {
                    setIsAdminAuthenticated(false);
                    sessionStorage.removeItem("evoting_admin_authenticated");
                    setActiveView("voter-login");
                    triggerAlert("Sesi Berakhir", "Anda telah keluar dari panel administrator dengan aman.", "success");
                  }}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100 transition text-xs font-bold py-1 px-2.5 rounded-lg"
                >
                  Keluar Admin
                </button>
              </div>
            ) : currentVoter ? (
              <div className="flex items-center gap-2">
                <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 shadow-xs">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" /> Pemilih Aktif
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="bg-slate-100 text-slate-500 border border-slate-200 text-xs px-2.5 py-1 rounded-lg font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3 text-slate-400" /> Belum Terverifikasi
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* CORE BODY WRAPPER */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-start">
        
        {/* ==================== 1. VOTER LOGIN SECTION ==================== */}
        {activeView === "voter-login" && (
          <div className="my-auto max-w-md w-full mx-auto bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden transform transition-all duration-300">
            <div className="p-6 bg-gradient-to-b from-slate-50 to-white text-center border-b border-slate-100 pb-8">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-100 shadow-inner">
                <Key className="w-8 h-8 animate-pulse" />
              </div>
              <h2 className="text-xl font-display font-extrabold text-slate-800">
                Masuk E-Voting
              </h2>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Silakan masukkan kode token unik Anda untuk mendatangi bilik suara digital dan memberikan hak suara OSIS.
              </p>
            </div>

            {/* Voting Schedule Notice Overlay / Banner */}
            {(() => {
              const statusInfo = getVotingStatus();
              if (statusInfo.status === "upcoming") {
                return (
                  <div className="mx-6 mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl text-center space-y-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 uppercase tracking-wider">
                      <Clock className="w-3.5 h-3.5 animate-spin text-amber-600" /> BELUM DIMULAI
                    </span>
                    <p className="text-xs text-slate-600 font-medium">Pemilihan Ketua OSIS akan segera dibuka dalam:</p>
                    <div className="font-mono text-base font-black text-amber-700 bg-white border border-amber-100 py-1.5 px-3 rounded-lg shadow-inner">
                      {formatCountdown(statusInfo.timeDiff || 0)}
                    </div>
                    {votingStartTime && (
                      <p className="text-[10px] text-slate-400 font-mono">
                        Jadwal Mulai: {new Date(votingStartTime).toLocaleString("id-ID")}
                      </p>
                    )}
                  </div>
                );
              }
              if (statusInfo.status === "ended") {
                return (
                  <div className="mx-6 mt-4 p-4 bg-rose-50 border border-rose-200 rounded-xl text-center space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 uppercase tracking-wider">
                      <XCircle className="w-3.5 h-3.5 text-rose-600" /> TELAH BERAKHIR
                    </span>
                    <p className="text-xs text-slate-705 font-black">Pemilihan Resmi Ditutup</p>
                    <p className="text-[11px] text-slate-500 leading-normal">Waktu pendaftaran & pemberian hak suara telah habis.</p>
                    {votingEndTime && (
                      <p className="text-[10px] text-slate-400 font-mono mt-1">
                        Selesai Pada: {new Date(votingEndTime).toLocaleString("id-ID")}
                      </p>
                    )}
                  </div>
                );
              }
              if (votingStartTime || votingEndTime) {
                // If active but limited
                return (
                  <div className="mx-6 mt-4 p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-center flex flex-col items-center justify-center space-y-1">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> PEMILU SEBATAS WAKTU
                    </span>
                    <p className="text-[11px] text-emerald-85 w-full font-medium leading-none">
                      Bilik suara aman dibuka & aktif bergulir.
                    </p>
                    {votingEndTime && (
                      <div className="text-[10px] text-slate-500 font-medium">
                        Batas Akhir Pemilihan: <strong className="font-bold text-slate-700">{new Date(votingEndTime).toLocaleString("id-ID", { weekday: "short", hour: "2-digit", minute: "2-digit" })} WIB</strong>
                      </div>
                    )}
                  </div>
                );
              }
              return null;
            })()}

            {getVotingStatus().status === "ended" ? (
              <div className="p-6 border-t border-slate-100 bg-slate-50/40 space-y-4 font-sans text-center">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="w-12 h-12 bg-rose-50 border border-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display font-black text-slate-800 text-sm">
                      Sesi Pemilihan Selesai & Ditutup
                    </h3>
                    <p className="text-[11px] text-slate-500 leading-relaxed px-2">
                      Terima kasih atas partisipasi Anda dalam menyukseskan pesta demokrasi sekolah ini. Seluruh data suara telah terkunci dengan aman dalam pustaka digital sistem.
                    </p>
                  </div>
                  
                  <div className="pt-3 border-t border-slate-100 text-left">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400" /> Pasangan Calon Berpartisipasi
                    </h4>
                    {candidates.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">Tidak ada data pasangan calon.</p>
                    ) : (
                      <div className="grid grid-cols-1 gap-2">
                        {candidates.map((cand) => (
                          <div 
                            key={cand.id}
                            className="p-3 bg-slate-50/80 border border-slate-100 rounded-xl flex items-center gap-3"
                          >
                            <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center text-xs font-black">
                              {cand.noUrut}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[11px] font-extrabold text-slate-800 truncate">
                                {cand.ketua}
                              </p>
                              <p className="text-[9px] font-bold text-slate-500 truncate">
                                Wakil: {cand.wakil}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="bg-indigo-50/30 border border-indigo-100/50 p-3 rounded-xl text-[10px] text-indigo-800 font-medium leading-relaxed">
                    Pengumuman resmi perolehan suara akhir beserta Berita Acara dapat diperoleh melalui Panitia Pelaksana E-Voting Sekolah secara formal.
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleVoterLogin} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Token Login Anda
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                      <Ticket className="w-5 h-5 text-slate-400" />
                    </span>
                    <input
                      type="text"
                      placeholder={getVotingStatus().status !== "active" ? "AKSES DITUTUP" : "CONTOH: OSIS99"}
                      value={tokenInput}
                      onChange={(e) => setTokenInput(e.target.value)}
                      required
                      disabled={getVotingStatus().status !== "active"}
                      maxLength={15}
                      className={`w-full pl-11 pr-4 py-3 border rounded-xl font-mono tracking-widest text-lg font-bold uppercase text-center transition-all ${
                        getVotingStatus().status !== "active"
                          ? "bg-slate-100 border-slate-200 text-slate-400 placeholder-slate-400 cursor-not-allowed"
                          : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white"
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={getVotingStatus().status !== "active"}
                  className={`w-full font-semibold py-3 px-4 rounded-xl shadow-lg transform transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    getVotingStatus().status !== "active"
                      ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                      : "bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-indigo-150 hover:-translate-y-0.5 active:translate-y-0"
                  }`}
                >
                  Mulai Memilih <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium">Kehilangan token? Hubungi panitia</span>
              <button
                onClick={() => {
                  if (isAdminAuthenticated) {
                    setActiveView("admin");
                  } else {
                    setActiveView("admin-login");
                  }
                }}
                className="text-indigo-600 hover:text-indigo-800 hover:underline font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" /> Portal Admin
              </button>
            </div>
          </div>
        )}

        {/* ==================== 2. VOTING ACTIVE VIEW ==================== */}
        {activeView === "voter-voting" && currentVoter && (
          <div className="space-y-6">
            {/* Greeting Header */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
              <div>
                <h2 className="text-xl font-display font-bold text-indigo-950 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600 animate-spin" /> Halo Pemilih Cerdas BY PGW!
                </h2>
                <p className="text-sm text-indigo-700 mt-1 max-w-2xl">
                  Pelajari dengan teliti visi, misi, dan slogan unggulan dari masing-masing Pasangan Calon Ketua & Wakil Ketua OSIS di bawah ini sebelum Anda menentukan masa depan sekolah kita.
                </p>
              </div>
              <div className="flex items-center gap-2 self-stretch md:self-auto justify-between border-t border-dashed border-indigo-200 pt-3 md:pt-0 md:border-0">
                <span className="bg-indigo-600/10 text-indigo-800 border border-indigo-200 text-xs px-3 py-1.5 rounded-lg font-bold font-mono tracking-wider shadow-sm flex items-center gap-1">
                  <Ticket className="w-3.5 h-3.5 text-indigo-600" /> Token: {currentVoter.code}
                </span>
                <button
                  onClick={handleVoterLogout}
                  className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-slate-500" /> Batal & Keluar
                </button>
              </div>
            </div>

            {/* Candidate Listing Screen */}
            <div>
              {candidates.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-base font-medium text-slate-600">Belum ada Pasangan Calon (Paslon) terdaftar.</p>
                  <p className="text-xs text-slate-400 mt-1">Gunakan panel admin atau hubungi penyelenggara untuk mendaftarkan kandidat.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {candidates
                    .sort((a, b) => a.noUrut.localeCompare(b.noUrut))
                    .map((cand) => (
                      <div
                        key={cand.id}
                        className="bg-white border border-slate-200 hover:border-indigo-400 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between overflow-hidden group"
                      >
                        <div>
                          {/* Split Image Poster for Ketua & Wakil */}
                          <div className="relative h-60 bg-slate-150 overflow-hidden flex">
                            {/* Ketua side (Left) */}
                            <div className="w-1/2 h-full relative border-r border-[#e2e8f0] overflow-hidden bg-slate-50 flex items-center justify-center">
                              <img
                                src={cand.avatarKetua || cand.avatar}
                                alt={`Calon Ketua: ${cand.ketua}`}
                                referrerPolicy="no-referrer"
                                className="max-w-full max-h-full object-contain group-hover:scale-105 transition duration-300"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/200x400/indigo/white?text=KETUA+${cand.noUrut}`;
                                }}
                              />
                              <div className="absolute bottom-2 left-2 bg-slate-950/70 backdrop-blur-sm px-2 py-0.5 rounded text-[9px] text-white font-extrabold uppercase tracking-wider">
                                KETUA
                              </div>
                            </div>
                            
                            {/* Wakil side (Right) */}
                            <div className="w-1/2 h-full relative overflow-hidden bg-slate-50 flex items-center justify-center">
                              <img
                                src={cand.avatarWakil || cand.avatar}
                                alt={`Calon Wakil: ${cand.wakil}`}
                                referrerPolicy="no-referrer"
                                className="max-w-full max-h-full object-contain group-hover:scale-105 transition duration-300"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/200x400/indigo/white?text=WAKIL+${cand.noUrut}`;
                                }}
                              />
                              <div className="absolute bottom-2 right-2 bg-slate-950/70 backdrop-blur-sm px-2 py-0.5 rounded text-[9px] text-white font-extrabold uppercase tracking-wider">
                                WAKIL
                              </div>
                            </div>

                            {/* Floating Urut Number badge */}
                            <div className="absolute top-4 left-4 bg-indigo-600 text-white font-display font-extrabold text-xl px-4 py-1.5 rounded-xl shadow-lg border border-indigo-400 z-10">
                              {cand.noUrut}
                            </div>
                            {/* Overlayed slogan phrase */}
                            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/95 via-slate-900/30 to-transparent p-4 text-white z-10 pointer-events-none pt-12">
                              <span className="text-[9px] uppercase font-bold tracking-widest text-indigo-300 block">
                                Slogan Paslon
                              </span>
                              <p className="text-sm italic font-semibold line-clamp-1">
                                &ldquo;{cand.slogan}&rdquo;
                              </p>
                            </div>
                          </div>

                          {/* Paslon Member Bios */}
                          <div className="p-5.5 space-y-4">
                            <div className="space-y-3 pb-3 border-b border-slate-100">
                              <div>
                                <div className="flex justify-between items-center text-xs font-semibold text-slate-400 mb-0.5">
                                  <span>Calon Ketua OSIS</span>
                                  <span className="bg-indigo-50 text-indigo-700 font-bold text-[10px] px-2 py-0.5 rounded-full font-mono">
                                    {cand.kelasKetua}
                                  </span>
                                </div>
                                <h4 className="font-display font-bold text-slate-900 tracking-tight text-base leading-tight">
                                  {cand.ketua}
                                </h4>
                              </div>

                              <div className="pt-2.5 border-t border-dashed border-slate-100">
                                <div className="flex justify-between items-center text-xs font-semibold text-slate-400 mb-0.5">
                                  <span>Calon Wakil Ketua OSIS</span>
                                  <span className="bg-indigo-50 text-indigo-700 font-bold text-[10px] px-2 py-0.5 rounded-full font-mono">
                                    {cand.kelasWakil}
                                  </span>
                                </div>
                                <h4 className="font-display font-bold text-slate-800 tracking-tight text-sm leading-tight">
                                  {cand.wakil}
                                </h4>
                              </div>
                            </div>

                            {/* Visi Statement */}
                            <div className="space-y-1">
                              <h5 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                                Visi
                              </h5>
                              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                                {cand.visi}
                              </p>
                            </div>

                            {/* Misi Bulletpoints */}
                            <div className="space-y-1.5">
                              <h5 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                                Misi Unggulan
                              </h5>
                              <ul className="text-xs text-slate-600 space-y-1 leading-relaxed pl-1">
                                {cand.misi.map((m, mIdx) => (
                                  <li key={mIdx} className="flex items-start gap-2">
                                    <span className="text-indigo-600 font-bold mt-0.5">&bull;</span>
                                    <span>{m}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        {/* Card Voting Action footer */}
                        <div className="p-5 border-t border-slate-100 bg-slate-50/80">
                          <button
                            onClick={() => handleVoteSubmit(cand.id, `${cand.ketua} & ${cand.wakil}`)}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Vote className="w-4 h-4" /> Pilih Paslon {cand.noUrut}
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== ADMIN LOGIN SECURITY LOCK SCREEN ==================== */}
        {activeView === "admin-login" && (
          <div className="my-auto max-w-md w-full mx-auto bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden transform transition-all duration-300">
            <div className="p-6 bg-gradient-to-b from-slate-950 to-slate-900 text-center border-b border-slate-850 pb-8 relative">
              <div className="absolute top-3 right-3">
                <span className="bg-rose-500/15 text-rose-400 border border-rose-500/25 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-widest flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                  Sangat Rahasia
                </span>
              </div>
              
              <div className="w-16 h-16 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-500/20 shadow-lg">
                <Lock className="w-8 h-8 animate-bounce" />
              </div>
              <h2 className="text-xl font-display font-extrabold text-white tracking-tight">
                Otentikasi Administrator
              </h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed max-w-xs mx-auto">
                Masukkan pin rahasia administrator untuk membuka kunci dek kontrol, mengelola token, dan mendeklarasikan hasil.
              </p>
            </div>

            <form onSubmit={handleAdminLogin} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Email Pembuat Aplikasi (Hak Otoritas)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    placeholder="Masukkan email Anda (e.g. asriantofistek015@gmail.com)..."
                    value={adminEmailInput}
                    onChange={(e) => {
                      setAdminEmailInput(e.target.value);
                      if (adminLoginError) setAdminLoginError("");
                    }}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-250 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Kata Sandi Admin / Passkey
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                    <Key className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    placeholder="Masukkan sandi..."
                    value={adminPassInput}
                    onChange={(e) => {
                      setAdminPassInput(e.target.value);
                      if (adminLoginError) setAdminLoginError("");
                    }}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all font-mono tracking-widest text-center text-sm"
                  />
                </div>
                {adminLoginError && (
                  <p className="text-rose-400 text-[11px] font-semibold mt-2 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1.5 rounded-lg">
                    {adminLoginError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 font-extrabold py-2.5 px-4 rounded-xl shadow-lg shadow-amber-500/10 transform hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider"
              >
                Verifikasi & Buka Kunci <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="px-6 py-4 bg-slate-950/50 border-t border-slate-850/80 text-center text-[10px] text-slate-500">
              <p className="text-[9px] leading-normal">
                Hanya pembuat aplikasi dengan kredensial sah yang dapat masuk. Segala upaya akses ilegal akan dicatat secara mendalam dalam log enkripsi audit.
              </p>
            </div>
          </div>
        )}

        {/* ==================== 3. ADMIN PANEL SYSTEM ==================== */}
        {activeView === "admin" && (
          <div className="space-y-6">
            
            {/* Admin Header Navbar */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-5 border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20 flex items-center justify-center shadow-lg">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-display font-extrabold text-white">
                    Panel Kontrol Admin E-Voting
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Kelola token pemilih terdaftar, perbarui pasangan calon, dan awasi diagram Quick Count secara langsung.
                  </p>
                </div>
              </div>

              {/* Sub Navigation controls */}
              <div className="flex flex-wrap gap-1.5 w-full md:w-auto bg-slate-800/80 p-1.5 rounded-xl border border-slate-700/60">
                <button
                  onClick={() => setAdminSubTab("dashboard")}
                  className={`flex-grow md:flex-grow-0 px-4 py-2 text-xs rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    adminSubTab === "dashboard"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/30"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <BarChart2 className="w-4 h-4" /> Quick Count
                </button>
                <button
                  onClick={() => setAdminSubTab("tokens")}
                  className={`flex-grow md:flex-grow-0 px-4 py-2 text-xs rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    adminSubTab === "tokens"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/30"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Ticket className="w-4 h-4" /> Token Pemilih
                </button>
                <button
                  onClick={() => setAdminSubTab("candidates")}
                  className={`flex-grow md:flex-grow-0 px-4 py-2 text-xs rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    adminSubTab === "candidates"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/30"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Users className="w-4 h-4" /> Kelola Paslon
                </button>
              </div>
            </div>

            {/* SUBTAB 3A: DASHBOARD QUICK COUNT */}
            {adminSubTab === "dashboard" && (
              <div className="space-y-6">
                
                {/* 4 KPI Numerical Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  {/* Total Votes Count */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4 hover:border-slate-300 transition-all">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-100">
                      <Vote className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="block text-10px font-extrabold text-slate-500 uppercase tracking-widest leading-none">
                        Suara Masuk
                      </span>
                      <span className="text-2xl font-mono font-black text-slate-900 mt-1 leading-none block">
                        {totalVotes}
                      </span>
                    </div>
                  </div>

                  {/* Unused Token Count */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4 hover:border-slate-300 transition-all">
                    <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center border border-amber-100">
                      <Ticket className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="block text-10px font-extrabold text-slate-500 uppercase tracking-widest leading-none">
                        Token Tersedia
                      </span>
                      <span className="text-2xl font-mono font-black text-slate-900 mt-1 leading-none block" title={`${unusedTokensCount} dari ${totalTokens}`}>
                        {unusedTokensCount}
                      </span>
                    </div>
                  </div>

                  {/* Total Tokens Registered */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4 hover:border-slate-300 transition-all">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-100">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="block text-10px font-extrabold text-slate-500 uppercase tracking-widest leading-none">
                        Daftar Pemilih
                      </span>
                      <span className="text-2xl font-mono font-black text-slate-900 mt-1 leading-none block">
                        {totalTokens}
                      </span>
                    </div>
                  </div>

                  {/* Percentage Participation */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4 hover:border-slate-300 transition-all">
                    <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center border border-purple-100">
                      <Percent className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-10px font-extrabold text-slate-500 uppercase tracking-widest leading-none">
                        Partisipasi
                      </span>
                      <span className="text-2xl font-mono font-black text-slate-900 mt-1 leading-none block">
                        {participationRate}%
                      </span>
                    </div>
                  </div>

                </div>

                {/* Chart & Live Standings board */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Interactive Chart using recharts */}
                  <div className="lg:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <h3 className="font-display font-extrabold text-slate-800 text-base flex items-center gap-2">
                          <BarChart2 className="w-5 h-5 text-indigo-600" /> Visual Hasil Perolehan Suara
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Representasi perolehan suara paslon secara live terurut nomor urut.
                        </p>
                      </div>
                      
                      {/* Interactive tab selector for layout */}
                      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/60 self-start sm:self-auto shrink-0 font-sans">
                        <button
                          type="button"
                          onClick={() => setChartLayout("vertical-columns")}
                          className={`px-3 py-1.5 text-[11px] rounded-lg font-bold transition flex items-center gap-1 cursor-pointer ${
                            chartLayout === "vertical-columns"
                              ? "bg-white text-indigo-700 shadow-sm"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          📊 Bilah Tegak
                        </button>
                        <button
                          type="button"
                          onClick={() => setChartLayout("horizontal-bars")}
                          className={`px-3 py-1.5 text-[11px] rounded-lg font-bold transition flex items-center gap-1 cursor-pointer ${
                            chartLayout === "horizontal-bars"
                              ? "bg-white text-indigo-700 shadow-sm"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          ↔️ Bilah Mendatar
                        </button>
                      </div>
                    </div>

                    {candidates.length === 0 ? (
                      <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs">
                        <FolderOpen className="w-8 h-8 text-slate-350 mb-2" />
                        Belum ada data paslon untuk digambarkan dalam bagan.
                      </div>
                    ) : (
                      <div className="mt-6 h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          {chartLayout === "vertical-columns" ? (
                            <BarChart
                              data={barChartData}
                              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                            >
                              <XAxis
                                dataKey="name"
                                tick={<CustomXAxisTick barChartData={barChartData} />}
                                height={65}
                                axisLine={{ stroke: "#cbd5e1" }}
                                tickLine={false}
                              />
                              <YAxis
                                tick={{ fill: "#64748b", fontSize: 11, fontFamily: "monospace" }}
                                axisLine={{ stroke: "#cbd5e1" }}
                                tickLine={false}
                                allowDecimals={false}
                              />
                              <Tooltip
                                content={<CustomTooltip totalVotes={totalVotes} />}
                                cursor={{ fill: "#f1f5f9", opacity: 0.6 }}
                              />
                              <Legend wrapperStyle={{ fontSize: "11px", pt: 10 }} />
                              <Bar dataKey="suara" name="Suara Pemilih" radius={[6, 6, 0, 0]}>
                                {barChartData.map((entry, index) => {
                                  const fillColors = ["#4f46e5", "#10b981", "#f59e0b", "#3b82f6", "#ec4899", "#8b5cf6", "#06b6d4", "#f43f5e"];
                                  return (
                                    <Cell
                                      key={`cell-v-${index}`}
                                      fill={fillColors[index % fillColors.length]}
                                    />
                                  );
                                })}
                              </Bar>
                            </BarChart>
                          ) : (
                            <BarChart
                              layout="vertical"
                              data={barChartData}
                              margin={{ top: 10, right: 15, left: 10, bottom: 5 }}
                            >
                              <XAxis
                                type="number"
                                tick={{ fill: "#64748b", fontSize: 11, fontFamily: "monospace" }}
                                axisLine={{ stroke: "#cbd5e1" }}
                                tickLine={false}
                                allowDecimals={false}
                              />
                              <YAxis
                                type="category"
                                dataKey="name"
                                tick={<CustomYAxisTick barChartData={barChartData} />}
                                axisLine={{ stroke: "#cbd5e1" }}
                                tickLine={false}
                                width={115}
                              />
                              <Tooltip
                                content={<CustomTooltip totalVotes={totalVotes} />}
                                cursor={{ fill: "#f1f5f9", opacity: 0.6 }}
                              />
                              <Legend wrapperStyle={{ fontSize: "11px", pt: 10 }} />
                              <Bar dataKey="suara" name="Suara Pemilih" radius={[0, 6, 6, 0]}>
                                {barChartData.map((entry, index) => {
                                  const fillColors = ["#4f46e5", "#10b981", "#f59e0b", "#3b82f6", "#ec4899", "#8b5cf6", "#06b6d4", "#f43f5e"];
                                  return (
                                    <Cell
                                      key={`cell-h-${index}`}
                                      fill={fillColors[index % fillColors.length]}
                                    />
                                  );
                                })}
                              </Bar>
                            </BarChart>
                          )}
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  {/* Live Standings Leaderboard list */}
                  <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-start">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-slate-100">
                      <div>
                        {getVotingStatus().status === "ended" || isFinalStandingsSealed ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-100 text-emerald-800 uppercase tracking-widest mb-1 shadow-xs border border-emerald-200/50">
                            🏆 Klasemen Akhir (Sah)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-indigo-100 text-indigo-800 uppercase tracking-widest mb-1 shadow-xs border border-indigo-200/50 animate-pulse">
                            ⚡ Sementara (Live)
                          </span>
                        )}
                        <h3 className="font-display font-extrabold text-slate-800 text-base">
                          {getVotingStatus().status === "ended" || isFinalStandingsSealed ? "Klasemen Akhir Hasil Pemilihan" : "Klasemen Sementara"}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {getVotingStatus().status === "ended" || isFinalStandingsSealed 
                            ? "Hasil keputusan final resmi perolehan suara sah OSIS." 
                            : "Urutan peringkat paslon dari perolehan vote tertinggi secara live."}
                        </p>
                      </div>

                      {/* Manual Sealing Toggle option for Admin convenience */}
                      {getVotingStatus().status !== "ended" && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsFinalStandingsSealed(!isFinalStandingsSealed);
                            triggerAlert(
                              isFinalStandingsSealed ? "Klasemen Dibuka" : "Klasemen Disegel!",
                              isFinalStandingsSealed 
                                ? "Mode melihat klasemen dikembalikan ke real-time sementara." 
                                : "Berhasil mengamankan data dan mengaktifkan mode Klasemen Akhir.",
                              "success"
                            );
                          }}
                          className={`px-3 py-1.5 text-[10px] rounded-xl font-bold transition flex items-center gap-1.5 self-start cursor-pointer border ${
                            isFinalStandingsSealed 
                              ? "bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800" 
                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                          title="Ganti mode visualisasi klasemen hasil pemilihan"
                        >
                          {isFinalStandingsSealed ? (
                            <>
                              <Lock className="w-3 h-3 text-emerald-400" /> Kunci Hasil
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3 h-3 text-slate-400" /> Segel Laporan
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <div className="mt-5 space-y-4 flex-grow overflow-y-auto custom-scrollbar pr-1">
                      {candidates.length === 0 ? (
                        <div className="text-center py-10 text-slate-400 text-xs">
                          Belum ada data paslon.
                        </div>
                      ) : (
                        <>
                          {/* Award Standings list */}
                          <div className="space-y-3.5">
                            {standings.map((cand, idx) => {
                              const pct = totalVotes > 0 ? Math.round((cand.votes / totalVotes) * 100) : 0;
                              const isFirst = idx === 0;
                              const isSecond = idx === 1;
                              const isThird = idx === 2;
                              const isEndedOrSealed = getVotingStatus().status === "ended" || isFinalStandingsSealed;

                              // Medal elements
                              let medalBg = "bg-slate-100 text-slate-600 border-slate-200/60";
                              let medalSymbol = <span className="font-bold font-mono">{idx + 1}</span>;
                              if (isFirst) {
                                medalBg = "bg-amber-100 text-amber-800 border-amber-200";
                                medalSymbol = "🥇";
                              } else if (isSecond) {
                                medalBg = "bg-slate-200 text-slate-800 border-slate-300";
                                medalSymbol = "🥈";
                              } else if (isThird) {
                                medalBg = "bg-orange-100 text-orange-850 border-orange-200";
                                medalSymbol = "🥉";
                              }

                              return (
                                <div 
                                  key={cand.id} 
                                  className={`p-4 rounded-2xl border transition-all duration-300 ${
                                    isFirst && isEndedOrSealed
                                      ? "bg-amber-50/50 border-amber-300 shadow-md shadow-amber-500/5 ring-1 ring-amber-300/40" 
                                      : "bg-slate-50/70 border-slate-200/80 hover:bg-slate-50 hover:border-slate-300"
                                  } flex flex-col gap-2.5 relative overflow-hidden`}
                                >
                                  {isFirst && isEndedOrSealed && (
                                    <div className="absolute top-0 right-0">
                                      <div className="bg-amber-400 text-slate-950 text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-xl shadow-xs">
                                        REKOR TERTINGGI 🎉
                                      </div>
                                    </div>
                                  )}

                                  <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black border ${medalBg}`} title={`Peringkat ${idx + 1}`}>
                                        {medalSymbol}
                                      </span>
                                      <span className="text-xs font-black text-slate-800">
                                        Paslon {cand.noUrut}
                                      </span>
                                    </div>
                                    <div className="text-right">
                                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg font-mono border ${
                                        isFirst && isEndedOrSealed 
                                          ? "bg-amber-100 text-amber-900 border-amber-200" 
                                          : "bg-indigo-50 text-indigo-700 border-indigo-100"
                                      }`}>
                                        {cand.votes} Suara
                                      </span>
                                    </div>
                                  </div>

                                  <div className="text-xs text-slate-600 font-bold flex items-center gap-1 truncate">
                                    <span className="text-slate-900">{cand.ketua}</span>
                                    <span className="text-slate-400 font-normal">&</span>
                                    <span className="text-slate-900">{cand.wakil}</span>
                                  </div>

                                  {/* Custom percentage meter progress bar */}
                                  <div className="space-y-1">
                                    <div className="w-full bg-slate-200/70 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-100 shadow-inner">
                                      <div
                                        className={`h-full rounded-full transition-all duration-750 ease-out ${
                                          isFirst 
                                            ? "bg-gradient-to-r from-indigo-500 to-indigo-600" 
                                            : "bg-slate-400"
                                        }`}
                                        style={{ width: `${pct}%` }}
                                      />
                                    </div>
                                    <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-400 font-mono">
                                      <span>Persentase</span>
                                      <span className={isFirst ? "text-indigo-600 font-black" : ""}>{pct}%</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Summary decree / Conclusion statement within the Standings list card */}
                          {(getVotingStatus().status === "ended" || isFinalStandingsSealed) && standings.length > 0 && standings[0].votes > 0 && (
                            <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 text-amber-950 text-xs shadow-xs space-y-1.5 animate-fade-in">
                              <div className="font-extrabold flex items-center gap-1.5 text-amber-900 text-xs">
                                📜 KEPUTUSAN HASIL AKHIR
                              </div>
                              <p className="leading-relaxed text-slate-700 text-[11px] font-medium">
                                Melalui akumulasi data digital yang sah, posisi pemuncak klasemen akhir dimenangkan oleh pasangan calon nomor urut <strong className="font-black text-slate-950">{standings[0].noUrut}</strong> atas nama <strong className="font-black text-amber-950">{standings[0].ketua} & {standings[0].wakil}</strong> dengan total raihan <strong className="font-black text-indigo-700">{standings[0].votes}</strong> suara.
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                </div>

                {/* 3A.3: Official Election Report & Decree Document Section */}
                <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm mt-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 mb-6">
                    <div>
                      <h3 className="font-display font-extrabold text-slate-800 text-base flex items-center gap-2">
                        <Award className="w-5 h-5 text-indigo-600" /> Dokumen Resmi Hasil Pemilihan & Berita Acara
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Sertifikasi resmi rilis hasil perhitungan e-voting. Berkas dapat diunduh langsung dalam format Excel, Teks Resmi, atau dicetak (PDF).
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                      <button
                        onClick={downloadExcelReport}
                        className="flex-grow sm:flex-grow-0 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <FileSpreadsheet className="w-4 h-4" /> Excel (.xlsx)
                      </button>
                      <button
                        onClick={downloadTextReport}
                        className="flex-grow sm:flex-grow-0 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3.5 py-2 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Download className="w-4 h-4" /> Teks Berita Acara (.txt)
                      </button>
                      <button
                        onClick={handlePrintPDF}
                        className="flex-grow sm:flex-grow-0 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Printer className="w-4 h-4" /> Cetak / PDF
                      </button>
                    </div>
                  </div>

                  {/* KOP & Nomor SK Editor Section (only visible on screen) */}
                  <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200 no-print space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-200">
                      <div className="flex items-start gap-2.5">
                        <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                          <Pencil className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-slate-800">
                            Pengaturan KOP & Nomor Identitas Surat Resmi
                          </h4>
                          <p className="text-[10px] text-slate-500">
                            Sesuaikan nama lembaga, nama panitia, alamat kontak, judul dokumen, atau nomor SK di bawah ini secara manual.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setKopOrg("ORGANISASI SISWA INTRA SEKOLAH (OSIS)");
                          setKopSub("PANITIA PELAKSANAAN PEMILIHAN UMUM (KPO)");
                          setKopAddress("Jl. Pendidikan Nasional No. 15, Kec. Harapan, Kota Raya • Kode Pos 14123 • Telp (021) 555-EVOTING");
                          setKopTitle("SURAT KEPUTUSAN & BERITA ACARA HASIL REKAPITULASI");
                          setKopLetterNo(`Nomor SK: 340/OSIS-KPO/EVOTING/${new Date().getFullYear()}`);
                          triggerAlert("Dikembalikan ke Default", "Kepala surat (KOP) dan identitas nomor SK telah dikembalikan ke pengaturan awal OSIS.", "success");
                        }}
                        className="text-[10px] font-extrabold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg transition shrink-0 cursor-pointer"
                      >
                        Atur Ulang Default
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-600 uppercase tracking-wider block">
                          Baris 1: Nama Lembaga / Organisasi Utama
                        </label>
                        <input
                          type="text"
                          value={kopOrg}
                          onChange={(e) => setKopOrg(e.target.value)}
                          placeholder="ORGANISASI SISWA INTRA SEKOLAH (OSIS)"
                          className="w-full text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-600 uppercase tracking-wider block">
                          Baris 2: Nama Sub-Lembaga / Komite Panitia
                        </label>
                        <input
                          type="text"
                          value={kopSub}
                          onChange={(e) => setKopSub(e.target.value)}
                          placeholder="PANITIA PELAKSANAAN PEMILIHAN UMUM (KPO)"
                          className="w-full text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[9px] font-black text-slate-600 uppercase tracking-wider block">
                          Baris 3: Alamat Kantor & Telp Sekretariat
                        </label>
                        <input
                          type="text"
                          value={kopAddress}
                          onChange={(e) => setKopAddress(e.target.value)}
                          placeholder="Masukkan alamat lengkap..."
                          className="w-full text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-600 uppercase tracking-wider block">
                          Judul Surat Keputusan / Berita Acara
                        </label>
                        <input
                          type="text"
                          value={kopTitle}
                          onChange={(e) => setKopTitle(e.target.value)}
                          placeholder="SURAT KEPUTUSAN & BERITA ACARA HASIL REKAPITULASI"
                          className="w-full text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-600 uppercase tracking-wider block">
                          Nomor Identitas / Nomor SK Terbit
                        </label>
                        <input
                          type="text"
                          value={kopLetterNo}
                          onChange={(e) => setKopLetterNo(e.target.value)}
                          placeholder="Nomor SK: ..."
                          className="w-full text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Document preview container */}
                  <div className="bg-slate-50 p-4 sm:p-8 rounded-xl border border-slate-200 overflow-hidden relative">
                    <div className="absolute top-4 right-4 bg-amber-500/10 text-amber-700 border border-amber-200/50 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider no-print">
                      Pratinjau Dokumen Negara / Sekolah
                    </div>

                    {/* Styled Print Copy Starts Here */}
                    <div className="print-document-container bg-white p-6 sm:p-10 border border-slate-300 shadow-md max-w-2xl mx-auto text-slate-900 font-sans text-xs leading-relaxed">
                      
                      {/* Kop Surat */}
                      <div className="border-b-4 border-double border-slate-950 pb-4 text-center">
                        <div className="text-sm font-extrabold tracking-wider uppercase text-slate-900">
                          {kopOrg}
                        </div>
                        <div className="text-lg font-black tracking-widest text-slate-950 mt-0.5">
                          {kopSub}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono mt-1">
                          {kopAddress}
                        </div>
                      </div>

                      {/* Title */}
                      <div className="text-center my-6 space-y-1">
                        <h4 className="text-sm font-extrabold tracking-wide uppercase underline text-slate-950">
                          {kopTitle}
                        </h4>
                        <p className="text-[10px] font-mono text-slate-500">
                          {kopLetterNo}
                        </p>
                      </div>

                      {/* Opening Paragraph */}
                      <p className="mb-4 text-justify">
                        Pada hari ini, <strong className="font-bold">{new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</strong>, Panitia Pelaksana Komisi Pemilihan OSIS telah melakukan verifikasi autentikasi kelayakan sistem dan mencatatkan hasil total suara akhir e-voting pemilihan Ketua dan Wakil Ketua OSIS secara sah dan transparan bagi seluruh civitas akademika sekolah.
                      </p>

                      {/* Table 1: Stats */}
                      <div className="mb-6">
                        <h5 className="font-bold text-slate-900 mb-2 uppercase tracking-wide text-[10px] flex items-center gap-1.5">
                          I. REKAPITULASI DATA PEMILIH (DPT) & PARTISIPASI
                        </h5>
                        <table className="w-full text-left border-collapse text-[10px]">
                          <thead>
                            <tr className="bg-slate-100 border-y border-slate-400">
                              <th className="py-2 px-3 font-bold border-r border-slate-300 w-1/12 text-center text-slate-800">No</th>
                              <th className="py-2 px-3 font-bold border-r border-slate-300 text-slate-800">Uraian Parameter Data</th>
                              <th className="py-2 px-3 font-bold border-r border-slate-300 text-center w-3/12 text-slate-800">Kuantitas</th>
                              <th className="py-2 px-3 font-bold text-center w-3/12 text-slate-800">Persentase (%)</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 border-r border-slate-300 text-center font-mono">1</td>
                              <td className="py-2 px-3 border-r border-slate-300">Daftar Pemilih Tetap (DPT) Terdaftar</td>
                              <td className="py-2 px-3 border-r border-slate-300 text-center font-mono font-bold">{totalTokens}</td>
                              <td className="py-2 px-3 text-center font-mono font-bold">100%</td>
                            </tr>
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 border-r border-slate-300 text-center font-mono">2</td>
                              <td className="py-2 px-3 border-r border-slate-300 text-emerald-800 font-semibold animate-pulse">Suara Sah Masuk (Partisipasi Aktif)</td>
                              <td className="py-2 px-3 border-r border-slate-300 text-center font-mono font-bold text-emerald-800">{totalVotes}</td>
                              <td className="py-2 px-3 text-center font-mono font-bold text-emerald-800">{participationRate}%</td>
                            </tr>
                            <tr className="border-b border-slate-300">
                              <td className="py-2 px-3 border-r border-slate-300 text-center font-mono">3</td>
                              <td className="py-2 px-3 border-r border-slate-300 text-slate-500">Golput / Suara Tidak Dipergunakan</td>
                              <td className="py-2 px-3 border-r border-slate-300 text-center font-mono font-bold text-slate-500">{unusedTokensCount}</td>
                              <td className="py-2 px-3 text-center font-mono font-bold text-slate-500">{100 - participationRate}%</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Table 2: Candidate results */}
                      <div className="mb-6">
                        <h5 className="font-bold text-slate-900 mb-2 uppercase tracking-wide text-[10px] flex items-center gap-1.5">
                          II. RINCIAN PEROLEHAN SUARA PASANGAN CALON (LEADERBOARD)
                        </h5>
                        <table className="w-full text-left border-collapse text-[10px]">
                          <thead>
                            <tr className="bg-slate-100 border-y border-slate-400">
                              <th className="py-2 px-3 font-bold border-r border-slate-300 w-1/12 text-center text-slate-800">Urut</th>
                              <th className="py-2 px-3 font-bold border-r border-slate-300 text-slate-800">Kandidat Ketua (Wakil) OSIS</th>
                              <th className="py-2 px-3 font-bold border-r border-slate-300 text-center text-slate-800">Kelas / Slogan</th>
                              <th className="py-2 px-3 font-bold border-r border-slate-300 text-center w-3/12 text-slate-800">Total Suara</th>
                              <th className="py-2 px-3 font-bold text-center w-3/12 text-slate-800">Persentase</th>
                            </tr>
                          </thead>
                          <tbody>
                            {candidates.length === 0 ? (
                              <tr>
                                <td colSpan={5} className="py-4 text-center text-slate-400 italic">Belum ada kandidat yang tercatat.</td>
                              </tr>
                            ) : (
                              candidates.map((cand) => {
                                const candPct = totalVotes > 0 ? Math.round((cand.votes / totalVotes) * 100) : 0;
                                const isWinner = standings.length > 0 && standings[0].id === cand.id && cand.votes > 0;
                                return (
                                  <tr key={cand.id} className={`border-b border-slate-200 ${isWinner ? "bg-amber-50/40" : ""}`}>
                                    <td className="py-2 px-3 border-r border-slate-300 text-center font-mono font-bold">{cand.noUrut}</td>
                                    <td className="py-2 px-3 border-r border-slate-300">
                                      <div className="font-bold text-slate-950">{cand.ketua}</div>
                                      <div className="text-slate-500 font-mono text-[9px]">{cand.wakil}</div>
                                    </td>
                                    <td className="py-2 px-3 border-r border-slate-300 font-mono text-center">
                                      <span className="font-bold text-slate-700">{cand.kelasKetua}</span>
                                      <div className="text-[8px] text-slate-400 truncate max-w-[125px] mx-auto">"{cand.slogan}"</div>
                                    </td>
                                    <td className="py-2 px-3 border-r border-slate-300 text-center font-mono font-extrabold">{cand.votes}</td>
                                    <td className={`py-2 px-3 text-center font-mono font-extrabold ${isWinner ? "text-amber-700 font-black" : "text-slate-700"}`}>
                                      {candPct}% {isWinner && "🏆"}
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Declaration */}
                      <div className="p-3 bg-slate-100 rounded-lg border border-slate-300/80 mb-6">
                        <span className="block font-bold text-[9px] uppercase tracking-wider text-slate-755 mb-1">
                          III. PERNYATAAN PENETAPAN RESMI PANITIA OSIS :
                        </span>
                        {standings.length > 0 && standings[0].votes > 0 ? (
                          <p className="italic text-slate-900 leading-normal">
                            Berdasarkan hitungan perolehan suara sistem komputer terenkripsi mutlak di atas, dengan ini ditetapkan secara sah bahwa Pasangan Calon Nomor Urut <strong className="font-bold text-slate-950">{standings[0].noUrut}</strong> d.a. <strong className="font-bold text-indigo-900">{standings[0].ketua}</strong> & <strong className="font-bold text-indigo-900">{standings[0].wakil}</strong> dinyatakan sebagai <strong className="font-bold underline text-slate-900">Ketua & Wakil Ketua OSIS Terpilih</strong> untuk periode masa kerja berikutnya.
                          </p>
                        ) : (
                          <p className="italic text-slate-500">
                            Menunggu rilis rekapitulasi data perolehan suara sah pemilih masuk.
                          </p>
                        )}
                      </div>

                      {/* Signature Blocks */}
                      <div className="mt-8 grid grid-cols-2 gap-12 pt-6 text-center">
                        <div className="space-y-12">
                          <div>
                            <p className="text-slate-500 font-mono text-[8px] uppercase tracking-wider">Disetujui Oleh,</p>
                            <span className="font-bold block mt-1">Pembina OSIS Sekolah</span>
                          </div>
                          <div className="border-b border-slate-400 w-3/4 mx-auto pt-6"></div>
                          <p className="text-[9px] font-mono text-slate-400">NIP. ............................</p>
                        </div>
                        <div className="space-y-12">
                          <div>
                            <p className="text-slate-500 font-mono text-[8px] uppercase tracking-wider">Dibuat Oleh,</p>
                            <span className="font-bold block mt-1">Ketua Panitia Pemilihan</span>
                          </div>
                          <div className="border-b border-slate-400 w-3/4 mx-auto pt-6"></div>
                          <p className="text-[9px] font-mono text-slate-400 font-bold">KPO DIGITAL PANITIA</p>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

                {/* 3A.2B: Admin Election Scheduling Management Card */}
                <div id="cfg-voting-schedule" className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm mt-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="font-display font-extrabold text-slate-800 text-sm sm:text-base flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-indigo-600" /> Pengaturan Jadwal Pemungutan Suara (E-Voting Period)
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Definisikan jendela waktu aktif pemilu OSIS. Pemilih hanya diizinkan masuk dan mengirim pilihan pada rentang jam di bawah ini.
                      </p>
                    </div>
                    {(() => {
                      const stat = getVotingStatus();
                      const badgeColors = 
                        stat.status === "active" 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                          : stat.status === "upcoming"
                          ? "bg-amber-50 text-amber-700 border-amber-200 animate-pulse"
                          : "bg-rose-50 text-rose-700 border-rose-200";
                      return (
                        <div className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 shrink-0 ${badgeColors}`}>
                          <span className="w-2 h-2 rounded-full bg-current"></span>
                          <span>Status: {stat.label}</span>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                    {/* Start Time Config */}
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-indigo-500" /> Waktu Mulai Memilih
                      </label>
                      <input
                        type="datetime-local"
                        value={votingStartTime}
                        onChange={(e) => setVotingStartTime(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono"
                      />
                      <span className="block text-[10px] text-slate-400 mt-1.5 italic text-justify leading-relaxed">
                        Jika dikosongkan, bilik suara akan langsung dibuka dan tersedia kapan saja (tanpa batas mulai).
                      </span>
                    </div>

                    {/* End Time Config */}
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-rose-500" /> Waktu Selesai Memilih
                      </label>
                      <input
                        type="datetime-local"
                        value={votingEndTime}
                        onChange={(e) => setVotingEndTime(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono"
                      />
                      <span className="block text-[10px] text-slate-400 mt-1.5 italic text-justify leading-relaxed">
                        Jika dikosongkan, bilik suara akan melayani pemilih tanpa batas waktu penutupan otomatis.
                      </span>
                    </div>

                    {/* Quick presets area */}
                    <div className="md:col-span-2 lg:col-span-1 bg-slate-50 p-4 border border-slate-200/60 rounded-xl">
                      <span className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-2.5">
                        Tombol Pintasan Jadwal (Presets)
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const nowStr = new Date().toISOString().slice(0, 16);
                            setVotingStartTime(nowStr);
                            triggerAlert("Mulai Sekarang", "Waktu awal ditetapkan segera.", "success");
                          }}
                          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-extrabold py-1.5 px-2.5 rounded-lg text-[10px] border border-indigo-200/50 transition cursor-pointer"
                        >
                          Mulai Sekarang
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const now = new Date();
                            const oneHourLater = new Date(now.getTime() + 1 * 60 * 60 * 1000).toISOString().slice(0, 16);
                            setVotingEndTime(oneHourLater);
                            triggerAlert("Selesai 1 Jam", "Waktu akhir di-set 1 Jam kedepan.", "success");
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-1.5 px-2.5 rounded-lg text-[10px] border border-slate-300/40 transition cursor-pointer"
                        >
                          Selesai +1 Jam
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const now = new Date();
                            const eightHoursLater = new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 16);
                            setVotingEndTime(eightHoursLater);
                            triggerAlert("Selesai 8 Jam", "Waktu akhir di-set 8 Jam kedepan.", "success");
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-1.5 px-2.5 rounded-lg text-[10px] border border-slate-300/40 transition cursor-pointer"
                        >
                          Selesai +8 Jam
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setVotingStartTime("");
                            setVotingEndTime("");
                            triggerAlert("Jadwal Dihapus", "Batasan waktu pemilu otomatis berhasil dihapus. Bilik suara selalu terbuka sekarang.", "success");
                          }}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold py-1.5 px-2.5 rounded-lg text-[10px] border border-rose-200/50 transition cursor-pointer col-span-2 text-center"
                        >
                          Batalkan Rentang Jadwal
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3A.2: Admin Password Management Card */}
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm mt-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="font-display font-extrabold text-slate-800 text-base flex items-center gap-2">
                        <Lock className="w-5 h-5 text-indigo-600" /> Keamanan & Pengaturan Sandi Administrator
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Perbarui kata sandi admin Anda secara berkala demi menjamin keamanan data pemungutan suara digital dari gangguan pihak luar.
                      </p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-xl flex items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-500">Sandi Aktif:</span>
                      <span className="font-mono bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded text-indigo-700 font-extrabold tracking-widest text-[10px]">
                        {adminPassword}
                      </span>
                    </div>
                  </div>

                  <form onSubmit={handleAdminPasswordChange} className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">
                        Kata Sandi Saat Ini
                      </label>
                      <input
                        type="password"
                        placeholder="Masukkan sandi lama..."
                        required
                        value={changePassCurrent}
                        onChange={(e) => setChangePassCurrent(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">
                        Kata Sandi Baru
                      </label>
                      <input
                        type="password"
                        placeholder="Minimal 4 karakter..."
                        required
                        value={changePassNew}
                        onChange={(e) => setChangePassNew(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all focus:bg-white"
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-grow">
                        <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">
                          Konfirmasi Sandi Baru
                        </label>
                        <input
                          type="password"
                          placeholder="Ulangi sandi baru..."
                          required
                          value={changePassConfirm}
                          onChange={(e) => setChangePassConfirm(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all focus:bg-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold px-4 h-9 rounded-xl shadow-md transition-all flex items-center justify-center text-xs shrink-0 cursor-pointer self-stretch mt-6 md:mt-0"
                      >
                        Simpan Sandi
                      </button>
                    </div>
                  </form>
                </div>

              </div>
            )}

            {/* SUBTAB 3B: MANAGE TOKENS FOR VOTERS */}
            {adminSubTab === "tokens" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Column: Manual Generator & Excel Import */}
                <div className="space-y-6">
                  {/* Token Builder Generator Panel Card */}
                  <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs h-fit space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                      <h3 className="font-display font-extrabold text-slate-800 text-base flex items-center gap-1.5">
                        <PlusCircle className="w-5 h-5 text-indigo-600" /> Buat Token Baru
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Definisikan dan cetak token acak unik untuk dibagikan kepada peserta pemilih terdaftar resmi.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                          Jumlah Token
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={tokenQuantity}
                          onChange={(e) => setTokenQuantity(parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-900 font-bold"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">
                          Rentang pembuatan: 1 - 100 token sekali proses.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                          Format Kode
                        </label>
                        <select
                          value={tokenPrefix}
                          onChange={(e) => setTokenPrefix(e.target.value as any)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-900 font-semibold"
                        >
                          <option value="RAND">Acak Sempurna (Alfanumerik)</option>
                          <option value="OSIS">Prefiks OSIS (Contoh: OSIS-XXXX)</option>
                          <option value="SISWA">Prefiks SISWA (Contoh: SISWA-XXXX)</option>
                        </select>
                      </div>

                      <button
                        onClick={handleGenerateTokens}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                      >
                        <Zap className="w-4 h-4 text-amber-300 fill-amber-300" /> Hasilkan Token
                      </button>
                    </div>
                  </div>

                  {/* Excel Import Card */}
                  <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs h-fit space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                      <h3 className="font-display font-extrabold text-slate-800 text-base flex items-center gap-2">
                        <FileSpreadsheet className="w-5 h-5 text-emerald-600" /> Impor Siswa (Excel)
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Masukkan data siswa secara kolektif dengan mengunggah file Excel (.xlsx atau .xls).
                      </p>
                    </div>

                    <div className="space-y-3.5">
                      {/* Download Excel template guidance */}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col gap-2">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                          Tahap 1: Unduh Format Tabel
                        </span>
                        <p className="text-[11px] text-slate-600 leading-normal">
                          Gunakan template Excel standar agar nama kolom sesuai dengan sistem pembacaan e-voting.
                        </p>
                        <button
                          onClick={downloadTemplate}
                          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-1.5 px-3 rounded-lg text-xs transition flex items-center justify-center gap-1.5 cursor-pointer border border-slate-300/40"
                        >
                          <Download className="w-3.5 h-3.5 text-emerald-600" /> Unduh Template Excel
                        </button>
                      </div>

                      {/* File upload area */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                          Tahap 2: Unggah File Data Siswa
                        </span>
                        
                        <label className="border border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/20 active:bg-emerald-50/50 rounded-xl p-5 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 group">
                          <Upload className="w-7 h-7 text-slate-400 group-hover:text-emerald-600 group-hover:scale-110 transition duration-150 animate-pulse" />
                          <span className="text-xs font-bold text-slate-700 block">Pilih File Excel Anda</span>
                          <span className="text-[10px] text-slate-450">Format: .xlsx / .xls</span>
                          <input
                            type="file"
                            accept=".xlsx, .xls"
                            className="hidden"
                            onChange={handleExcelUpload}
                          />
                        </label>
                      </div>

                      {/* Helpful tip overlay */}
                      <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex gap-2">
                        <Info className="w-4 h-4 text-amber-650 shrink-0 mt-0.5" />
                        <div className="text-[10px] text-amber-800 leading-normal">
                          <span className="font-bold">Tips:</span> Kolom wajib adalah <span className="font-semibold">Nama Siswa</span> & <span className="font-semibold">Kelas</span>. Jika kolom <span className="font-semibold">Token</span> kosong, sistem akan mengacak token unik otomatis!
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tokens Registered Table Panel Grid */}
                <div className="lg:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col min-h-[420px]">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
                    <div>
                      <h3 className="font-display font-extrabold text-slate-800 text-base">
                        Daftar Token Terdaftar
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Total terdeteksi: <span className="font-bold text-indigo-700">{tokens.length}</span> pemilih terdaftar.
                      </p>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto self-stretch sm:self-auto">
                      <input
                        type="text"
                        placeholder="Cari kode, nama, atau kelas..."
                        value={tokenSearch}
                        onChange={(e) => setTokenSearch(e.target.value)}
                        className="w-full sm:w-44 px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none placeholder-slate-400"
                      />
                      <button
                        onClick={downloadRegisteredTokens}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 active:bg-emerald-200 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-lg transition shrink-0 flex items-center gap-1.5 cursor-pointer"
                        title="Unduh seluruh daftar token & identitas pemilih ke file Excel"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-600" /> Unduh Excel
                      </button>
                      <button
                        onClick={handleClearAllTokens}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 active:bg-rose-200 text-rose-600 border border-rose-200 text-xs font-bold rounded-lg transition shrink-0 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Bersihkan
                      </button>
                    </div>
                  </div>

                  {/* Responsive Table representation */}
                  <div className="overflow-x-auto flex-grow custom-scrollbar max-h-[500px]">
                    {filteredTokens.length === 0 ? (
                      <div className="text-center py-24 text-slate-400 text-xs">
                        <Ticket className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        Tidak ditemukan data pemilih yang cocok.
                      </div>
                    ) : (
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                            <th className="py-2.5 px-4 text-center w-12">No.</th>
                            <th className="py-2.5 px-4">Kode Token</th>
                            <th className="py-2.5 px-4">Identitas Siswa (Pemilih)</th>
                            <th className="py-2.5 px-4 text-center">Status</th>
                            <th className="py-2.5 px-4 text-center">Tindakan</th>
                          </tr>
                        </thead>
                        <tbody className="text-xs divide-y divide-slate-100 font-medium">
                          {filteredTokens.map((t, idx) => (
                              <tr key={t.id} className="hover:bg-slate-50/50">
                                <td className="py-3 px-4 text-center text-slate-400 font-mono">
                                  {idx + 1}
                                </td>
                                <td className="py-3 px-4">
                                  <span className="font-mono bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-1 rounded font-bold select-all tracking-wider">
                                    {t.code}
                                  </span>
                                </td>
                                <td className="py-3 px-4">
                                  {t.nama ? (
                                    <div className="space-y-0.5">
                                      <div className="font-bold text-slate-800 text-xs">
                                        {t.nama}
                                      </div>
                                      <div className="flex items-center gap-2 text-[10px] text-slate-500 leading-none">
                                        <span className="bg-slate-100 border border-slate-250/60 px-1.5 py-0.5 rounded font-bold">
                                          Kelas: {t.kelas}
                                        </span>
                                        {t.nisn && (
                                          <span className="font-mono text-slate-400">
                                            NISN: {t.nisn}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  ) : (
                                    <span className="text-slate-400 text-[11px] italic font-normal">
                                      Token Anonim / Umum
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-4 text-center">
                                  {t.used ? (
                                    <span className="bg-rose-550/10 text-rose-700 border border-rose-200 text-[10px] px-2 py-0.5 rounded-full font-bold">
                                      Sudah Memilih
                                    </span>
                                  ) : (
                                    <span className="bg-emerald-550/10 text-emerald-700 border border-emerald-200 text-[10px] px-2 py-0.5 rounded-full font-bold font-semibold">
                                      Belum Memilih
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-4 text-center">
                                  <button
                                    onClick={() => handleDeleteSingleToken(t.id, t.code)}
                                    className="text-rose-500 hover:text-rose-700 p-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                                    title="Hapus Pemilih"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* SUBTAB 3C: MANAGE CANDIDATES PASLON */}
            {adminSubTab === "candidates" && (
              <div className="space-y-6">
                
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-100 p-4 rounded-xl border border-slate-200/60 gap-3">
                  <div>
                    <h3 className="font-display font-extrabold text-slate-800 text-base">
                      Daftar Profil Paslon OSIS
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Kelola profil kepemimpinan, data biodata, visi, misi, dan foto kampanye resmi para kandidat.
                    </p>
                  </div>
                  <button
                    onClick={() => openCandidateModal()}
                    className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer self-stretch sm:self-auto justify-center"
                  >
                    <PlusCircle className="w-4 h-4" /> Tambah Paslon
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {candidates.length === 0 ? (
                    <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-slate-200">
                      <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                      <p className="text-sm text-slate-500">Paslon belum terkonfigurasi. Silakan tambah paslon.</p>
                    </div>
                  ) : (
                    candidates
                      .sort((a, b) => a.noUrut.localeCompare(b.noUrut))
                      .map((c) => (
                        <div
                          key={c.id}
                          className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between"
                        >
                          <div>
                            {/* Poster Header */}
                            <div className="relative h-44 bg-slate-150 overflow-hidden flex">
                              {/* Ketua side (Left) */}
                              <div className="w-1/2 h-full relative border-r border-[#e2e8f0] overflow-hidden bg-slate-50 flex items-center justify-center">
                                <img
                                  src={c.avatarKetua || c.avatar}
                                  alt={`Calon Ketua: ${c.ketua}`}
                                  referrerPolicy="no-referrer"
                                  className="max-w-full max-h-full object-contain"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/200x400/indigo/white?text=KETUA+${c.noUrut}`;
                                  }}
                                />
                                <div className="absolute bottom-1.5 left-1.5 bg-slate-950/70 backdrop-blur-xs px-1.5 py-0.5 rounded text-[8px] text-white font-bold uppercase">
                                  Ketua
                                </div>
                              </div>
                              
                              {/* Wakil side (Right) */}
                              <div className="w-1/2 h-full relative overflow-hidden bg-slate-50 flex items-center justify-center">
                                <img
                                  src={c.avatarWakil || c.avatar}
                                  alt={`Calon Wakil: ${c.wakil}`}
                                  referrerPolicy="no-referrer"
                                  className="max-w-full max-h-full object-contain"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/200x400/indigo/white?text=WAKIL+${c.noUrut}`;
                                  }}
                                />
                                <div className="absolute bottom-1.5 right-1.5 bg-slate-950/70 backdrop-blur-xs px-1.5 py-0.5 rounded text-[8px] text-white font-bold uppercase">
                                  Wakil
                                </div>
                              </div>

                              <div className="absolute top-3 left-3 bg-indigo-600 text-white font-display font-extrabold text-xs px-3 py-1 rounded-xl shadow shadow-indigo-600/30 z-10">
                                Urut {c.noUrut}
                              </div>
                              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-900/90 via-slate-900/30 to-transparent p-3 text-white z-10 pointer-events-none pt-8">
                                <p className="text-xs italic font-medium opacity-90 truncate">
                                  &ldquo;{c.slogan}&rdquo;
                                </p>
                              </div>
                            </div>

                            {/* Info list */}
                            <div className="p-4 space-y-3.5 text-xs text-slate-600">
                              <div className="space-y-1.5">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                  Calon Ketua / Kelas
                                </div>
                                <div className="font-bold text-slate-800 flex justify-between gap-1 items-center">
                                  <span className="truncate">{c.ketua}</span>
                                  <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono text-[10px]">
                                    {c.kelasKetua}
                                  </span>
                                </div>
                              </div>

                              <div className="space-y-1.5 pt-2 border-t border-dashed border-slate-100">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                  Calon Wakil / Kelas
                                </div>
                                <div className="font-bold text-slate-800 flex justify-between gap-1 items-center">
                                  <span className="truncate">{c.wakil}</span>
                                  <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono text-[10px]">
                                    {c.kelasWakil}
                                  </span>
                                </div>
                              </div>

                              <div className="pt-2 border-t border-slate-100 space-y-1">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                  Visi
                                </div>
                                <p className="line-clamp-2 text-slate-500">{c.visi}</p>
                              </div>

                              <div className="space-y-1">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                  Misi Unggulan
                                </div>
                                <p className="text-[11px] text-slate-500 font-bold">
                                  {c.misi.length} poin misi terdaftar
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Options Footer */}
                          <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
                            <button
                              onClick={() => openCandidateModal(c)}
                              className="flex-1 bg-white hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 text-slate-700 border border-slate-200 text-xs font-bold py-2 rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Perbarui
                            </button>
                            <button
                              onClick={() => handleDeleteCandidate(c.id, c.noUrut)}
                              className="flex-1 bg-rose-50 hover:bg-rose-100 hover:text-rose-700 border border-rose-150 text-slate-700 border-rose-200 text-xs font-bold py-2 rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-500" /> Cabut
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* FOOTER BAR */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 text-xs space-y-1">
          <p className="font-semibold text-slate-600">
            &copy; 2026 E-Voting BY PGW. All Rights Reserved.
          </p>
          <p>
            Dirancang secara mandiri untuk melaksanakan pemilihan yang LUBER JURDIL (Langsung, Umum, Bebas, Rahasia, Jujur, dan Adil) berbasis lokal.
          </p>
        </div>
      </footer>

      {/* ==================== PORTALS, MODALS, DIALOG WINDOWS ==================== */}
      <AnimatePresence>

        {/* CUSTOM ALERT COMPONENT */}
        {alertModal && alertModal.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full overflow-hidden"
            >
              <div className="p-6 text-center">
                {alertModal.type === "success" && (
                  <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-inner">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                )}
                {alertModal.type === "warning" && (
                  <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-100 shadow-inner">
                    <AlertTriangle className="w-8 h-8" />
                  </div>
                )}
                {alertModal.type === "error" && (
                  <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100 shadow-inner">
                    <XCircle className="w-8 h-8" />
                  </div>
                )}

                <h3 className="text-base font-display font-bold text-slate-950">
                  {alertModal.title}
                </h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed font-medium">
                  {alertModal.message}
                </p>
              </div>
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
                <button
                  onClick={closeAlert}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl transition text-xs shadow-md shadow-indigo-100 cursor-pointer"
                >
                  Tutup Notifikasi
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* CUSTOM CONFIRMATION DIALOG COMPONENT */}
        {confirmModal && confirmModal.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden"
            >
              <div className="p-6 text-center">
                <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-100">
                  <Info className="w-7 h-7" />
                </div>
                <h3 className="text-base font-display font-extrabold text-slate-900">
                  {confirmModal.title}
                </h3>
                <p className="text-xs text-slate-500 mt-2.5 leading-relaxed font-medium">
                  {confirmModal.message}
                </p>
              </div>
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex gap-3">
                <button
                  onClick={closeConfirm}
                  className="flex-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-2.5 rounded-xl transition text-xs cursor-pointer"
                >
                  Urungkan
                </button>
                <button
                  onClick={() => {
                    confirmModal.onConfirm();
                    closeConfirm();
                  }}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl shadow-md cursor-pointer text-xs"
                >
                  Ya, Setuju
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* CANDIDATE EDIT/CREATE POPUP FORM MODAL */}
        {isCandModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden"
            >
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-base font-display font-bold text-slate-900 flex items-center gap-1.5">
                  <Award className="w-5 h-5 text-indigo-600" />
                  {candFormId !== null ? "Metamorfosis Data Paslon" : "Daftarkan Pasangan Calon Baru"}
                </h3>
                <button
                  onClick={closeCandidateModal}
                  className="text-slate-400 hover:text-slate-600 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveCandidate} className="p-5 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
                
                {/* Number & slogan row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Nomor Urut Paslon *
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: 04"
                      value={candFormNo}
                      onChange={(e) => setCandFormNo(e.target.value)}
                      required
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Slogan Tim Kampanye *
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Kreatif, Inovatif, Adaptif"
                      value={candFormSlogan}
                      onChange={(e) => setCandFormSlogan(e.target.value)}
                      required
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-xs"
                    />
                  </div>
                </div>

                {/* Candidate Leader Data */}
                <div className="border-t border-slate-100 pt-3">
                  <h4 className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full inline-block"></span> Biodata Calon Ketua
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[100%] text-slate-400 text-[10px] mb-1">
                        Nama Lengkap Ketua *
                      </label>
                      <input
                        type="text"
                        placeholder="Masukkan nama lengkap"
                        value={candFormKetua}
                        onChange={(e) => setCandFormKetua(e.target.value)}
                        required
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[100%] text-slate-400 text-[10px] mb-1">
                        Kelas Ketua *
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: XI MIPA 3"
                        value={candFormKelasKetua}
                        onChange={(e) => setCandFormKelasKetua(e.target.value)}
                        required
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Candidate Vice-Leader Data */}
                <div className="border-t border-slate-100 pt-3">
                  <h4 className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full inline-block"></span> Biodata Calon Wakil Ketua
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[100%] text-slate-400 text-[10px] mb-1">
                        Nama Lengkap Wakil *
                      </label>
                      <input
                        type="text"
                        placeholder="Masukkan nama lengkap"
                        value={candFormWakil}
                        onChange={(e) => setCandFormWakil(e.target.value)}
                        required
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[100%] text-slate-400 text-[10px] mb-1">
                        Kelas Wakil *
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: X IPS 2"
                        value={candFormKelasWakil}
                        onChange={(e) => setCandFormKelasWakil(e.target.value)}
                        required
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Visi form */}
                <div className="border-t border-slate-100 pt-3">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Visi Pasangan Calon *
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Tulis visi unggulan paslon secara makro..."
                    value={candFormVisi}
                    onChange={(e) => setCandFormVisi(e.target.value)}
                    required
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Misi forms */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Misi Pasangan Calon * (Tulis satu poin per baris)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Meningkatkan kualitas bimbingan belajar&#10;Melaksanakan pekan olahraga tahunan&#10;Mengupayakan integrasi teknologi digital"
                    value={candFormMisi}
                    onChange={(e) => setCandFormMisi(e.target.value)}
                    required
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none focus:bg-white"
                  />
                </div>

                {/* Dual Avatar URL & File Upload for Ketua and Wakil */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                  {/* PHOTO KETUA */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                      Foto Profil Ketua OSIS *
                    </label>
                    
                    {/* Photo Preview & Quick Upload Area */}
                    <div className="flex gap-2.5 items-center bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                      <div className="w-14 h-14 rounded-xl border border-slate-300 bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center relative shadow-inner">
                        {candFormAvatarKetua ? (
                          <img 
                            src={candFormAvatarKetua} 
                            alt="Foto Ketua" 
                            referrerPolicy="no-referrer"
                            className="max-w-full max-h-full object-contain animate-fade-in" 
                          />
                        ) : (
                          <Image className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      
                      <div className="flex-grow space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <label className="inline-flex items-center gap-1 bg-white hover:bg-slate-100 border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-500 px-2 py-1 rounded-lg text-[10px] font-bold text-slate-700 cursor-pointer shadow-3xs transition p-1 shadow-xs">
                            <Upload className="w-3 h-3 text-indigo-600" />
                            Unggah Foto
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  if (file.size > 10 * 1024 * 1024) {
                                    triggerAlert("File Terlalu Besar", "Ukuran foto tidak boleh melebihi 10MB.", "warning");
                                    return;
                                  }
                                  const reader = new FileReader();
                                  reader.onload = (event) => {
                                    const base64 = event.target?.result as string;
                                    compressImage(base64)
                                      .then((compressed) => {
                                        setCandFormAvatarKetua(compressed);
                                        triggerAlert(
                                          "Foto Ketua Siap!",
                                          "Foto Ketua berhasil diunggah & dioptimalkan agar ringan.",
                                          "success"
                                        );
                                      })
                                      .catch((err) => {
                                        console.error("Gagal mengompres gambar:", err);
                                        setCandFormAvatarKetua(base64);
                                      });
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                          
                          {candFormAvatarKetua && (
                            <button
                              type="button"
                              onClick={() => setCandFormAvatarKetua("")}
                              className="px-2 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-200/50 rounded-lg text-[10px] font-bold text-rose-600 transition"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                        <p className="text-[8px] text-slate-400 leading-none">Max 10MB, otomatis dioptimalkan.</p>
                      </div>
                    </div>

                    {/* Manual URL Input wrapper */}
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <Link2 className="w-3 h-3 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        placeholder="Atau tempel tautan URL foto Ketua..."
                        value={candFormAvatarKetua.startsWith("data:") ? "" : candFormAvatarKetua}
                        onChange={(e) => setCandFormAvatarKetua(e.target.value)}
                        className="w-full pl-7 pr-2.5 py-1 bg-slate-50 border border-slate-300 rounded-xl text-[11px] focus:ring-2 focus:ring-indigo-500 focus:outline-none placeholder-slate-450"
                      />
                    </div>
                  </div>

                  {/* PHOTO WAKIL */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                      Foto Profil Wakil Ketua OSIS *
                    </label>
                    
                    {/* Photo Preview & Quick Upload Area */}
                    <div className="flex gap-2.5 items-center bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                      <div className="w-14 h-14 rounded-xl border border-slate-300 bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center relative shadow-inner">
                        {candFormAvatarWakil ? (
                          <img 
                            src={candFormAvatarWakil} 
                            alt="Foto Wakil" 
                            referrerPolicy="no-referrer"
                            className="max-w-full max-h-full object-contain animate-fade-in" 
                          />
                        ) : (
                          <Image className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      
                      <div className="flex-grow space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <label className="inline-flex items-center gap-1 bg-white hover:bg-slate-100 border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-500 px-2 py-1 rounded-lg text-[10px] font-bold text-slate-700 cursor-pointer shadow-3xs transition p-1 shadow-xs">
                            <Upload className="w-3 h-3 text-indigo-600" />
                            Unggah Foto
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  if (file.size > 10 * 1024 * 1024) {
                                    triggerAlert("File Terlalu Besar", "Ukuran foto tidak boleh melebihi 10MB.", "warning");
                                    return;
                                  }
                                  const reader = new FileReader();
                                  reader.onload = (event) => {
                                    const base64 = event.target?.result as string;
                                    compressImage(base64)
                                      .then((compressed) => {
                                        setCandFormAvatarWakil(compressed);
                                        triggerAlert(
                                          "Foto Wakil Siap!",
                                          "Foto Wakil berhasil diunggah & dioptimalkan agar ringan.",
                                          "success"
                                        );
                                      })
                                      .catch((err) => {
                                        console.error("Gagal mengompres gambar:", err);
                                        setCandFormAvatarWakil(base64);
                                      });
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                          
                          {candFormAvatarWakil && (
                            <button
                              type="button"
                              onClick={() => setCandFormAvatarWakil("")}
                              className="px-2 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-200/50 rounded-lg text-[10px] font-bold text-rose-600 transition"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                        <p className="text-[8px] text-slate-400 leading-none">Max 10MB, otomatis dioptimalkan.</p>
                      </div>
                    </div>

                    {/* Manual URL Input wrapper */}
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <Link2 className="w-3 h-3 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        placeholder="Atau tempel tautan URL foto Wakil..."
                        value={candFormAvatarWakil.startsWith("data:") ? "" : candFormAvatarWakil}
                        onChange={(e) => setCandFormAvatarWakil(e.target.value)}
                        className="w-full pl-7 pr-2.5 py-1 bg-slate-50 border border-slate-300 rounded-xl text-[11px] focus:ring-2 focus:ring-indigo-500 focus:outline-none placeholder-slate-450"
                      />
                    </div>
                  </div>
                </div>

                {/* Modal footer controls */}
                <div className="border-t border-slate-100 pt-3.5 flex gap-3">
                  <button
                    type="button"
                    onClick={closeCandidateModal}
                    className="flex-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-2 rounded-xl transition text-xs cursor-pointer"
                  >
                    Urungkan
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold py-2 rounded-xl shadow-md transition text-xs cursor-pointer"
                  >
                    Simpan Perubahan
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}

      </AnimatePresence>
    </div>
  );
}
