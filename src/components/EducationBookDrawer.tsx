import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  RotateCw,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import agroGardenImg from '../assets/images/vermi_garden_morning_1796082330882.jpg';
import {
  AGRO_PACKAGES,
  CYCLES,
  ELEMENTS,
  ETHICS,
  FLOWS,
  GOALS,
  INDICATORS,
  MenuMode,
  PRINCIPLES,
  WEAKNESSES,
  YEARS,
  ZONES,
} from '../data/lingkarHidupData';

export interface BookDrawerHandle {
  scrollToFraction: (fraction: number) => void;
  setCycleStep: (cycleIdx: number | null) => void;
}

interface EducationBookDrawerProps {
  mode: Exclude<MenuMode, 'jelajah'>;
  growthYearIdx: number;
  onYearChange: (yearIdx: number) => void;
  onNavigateMenu: (nextMenu: MenuMode) => void;
  onVisitStop: (stopKey: string) => void;
  onOpenPlant3D: (elementId: string) => void;
  onScrollProgress: (
    menu: 'konsep' | 'kait' | 'solusi' | 'lanjut',
    progress: number
  ) => void;
  onClose: () => void;
}

const ZONE_CAMERA_STOPS = [
  'rumah',
  'bedeng',
  'kompos',
  'singkong',
  'bambu',
  'alami',
];
const WEAKNESS_CAMERA_STOPS = [
  'tandon',
  'home',
  'kanopi',
  'bambu',
  'ayam',
  'kolam',
  'saring',
  'kompos',
  'rumah',
];
const CYCLE_CAMERA_STOPS = ['kolam', 'maggot', 'circle'];

const NEXT_ORDER: MenuMode[] = [
  'jelajah',
  'konsep',
  'kait',
  'solusi',
  'lanjut',
  'agrowisata',
];
const MENU_TITLES: Record<MenuMode, string> = {
  jelajah: 'Jelajah 3D',
  konsep: 'Konsep & Tujuan',
  kait: 'Keterkaitan',
  solusi: 'Analisis & Solusi',
  lanjut: 'Keberlanjutan',
  agrowisata: 'Agrowisata',
};

const MENU_ACCENT_VAR: Record<Exclude<MenuMode, 'jelajah'>, string> = {
  konsep: 'var(--accent-konsep)',
  kait: 'var(--accent-kait-hi)',
  solusi: 'var(--accent-solusi)',
  lanjut: 'var(--accent-lanjut)',
  agrowisata: 'var(--green-main)',
};

const principleArc = (i: number) => {
  const a = (i / 12) * 6.283 - 1.833;
  const b = a + 0.5;
  const pt = (r: number, t: number) =>
    `${(160 + r * Math.cos(t)).toFixed(1)} ${(160 + r * Math.sin(t)).toFixed(1)}`;
  return `M${pt(70, a)}L${pt(150, a)}A150 150 0 0 1 ${pt(150, b)}L${pt(70, b)}A70 70 0 0 0 ${pt(70, a)}Z`;
};

const principleNumPos = (i: number) => {
  const a = (i / 12) * 6.283 - 1.583;
  return {
    x: 160 + 112 * Math.cos(a),
    y: 164 + 112 * Math.sin(a),
  };
};

export const EducationBookDrawer = forwardRef<
  BookDrawerHandle,
  EducationBookDrawerProps
>(function EducationBookDrawer(
  {
    mode,
    growthYearIdx,
    onYearChange,
    onNavigateMenu,
    onVisitStop,
    onOpenPlant3D,
    onScrollProgress,
    onClose,
  },
  ref
) {
  const prefersReducedMotion = useReducedMotion();
  const scrollRef = useRef<HTMLElement | null>(null);
  const programmaticScrollRef = useRef(false);

  const [ethicIdx, setEthicIdx] = useState(0);
  const [principleIdx, setPrincipleIdx] = useState(0);
  const [zoneIdx, setZoneIdx] = useState(0);

  const initialNodes = useMemo(() => {
    const map: Record<string, [number, number]> = {};
    const total = ELEMENTS.length;
    let idx = 0;
    ELEMENTS.forEach((el) => {
      if (el.id === 'rumah') {
        map.rumah = [300, 300];
        return;
      }
      const a = (idx++ / (total - 1)) * 6.283 - 1.57;
      const r = idx % 2 ? 245 : 172;
      map[el.id] = [300 + r * Math.cos(a), 300 + r * Math.sin(a)];
    });
    return map;
  }, []);
  const [netPos, setNetPos] =
    useState<Record<string, [number, number]>>(initialNodes);
  const [selectedNetNode, setSelectedNetNode] = useState<string>('kompos');
  const [selectedCycle, setSelectedCycle] = useState<number | null>(null);
  const draggingNodeRef = useRef<string | null>(null);
  const svgWebRef = useRef<SVGSVGElement | null>(null);

  const [openedCards, setOpenedCards] = useState<Set<number>>(() => new Set());

  const [selectedPackageId, setSelectedPackageId] = useState(AGRO_PACKAGES[0].id);
  const [visitorName, setVisitorName] = useState('');
  const [visitorContact, setVisitorContact] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [guestCount, setGuestCount] = useState('6');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<{
    name: string;
    pkgName: string;
    date: string;
    guests: string;
  } | null>(null);

  useImperativeHandle(ref, () => ({
    scrollToFraction: (fraction: number) => {
      const box = scrollRef.current;
      if (!box) return;
      const max = box.scrollHeight - box.clientHeight;
      programmaticScrollRef.current = true;
      box.scrollTo({ top: Math.max(0, max * fraction), behavior: 'auto' });
      window.setTimeout(() => {
        programmaticScrollRef.current = false;
      }, 60);
    },
    setCycleStep: (cycleIdx: number | null) => {
      setSelectedCycle(cycleIdx);
    },
  }));

  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    programmaticScrollRef.current = true;
    box.scrollTop = 0;
    window.setTimeout(() => {
      programmaticScrollRef.current = false;
    }, 60);
  }, [mode]);

  const handleScroll = () => {
    if (programmaticScrollRef.current) return;
    if (mode === 'agrowisata') return;
    const box = scrollRef.current;
    if (!box) return;
    const max = box.scrollHeight - box.clientHeight;
    if (max > 0) {
      onScrollProgress(mode, box.scrollTop / max);
    }
  };

  const isDark = mode === 'kait';
  const accentColor = MENU_ACCENT_VAR[mode];
  const nextMenu = NEXT_ORDER[(NEXT_ORDER.indexOf(mode) + 1) % NEXT_ORDER.length];

  const activeCyclePath = selectedCycle !== null ? CYCLES[selectedCycle][1] : null;
  const isCycleFlow = (from: string, to: string) =>
    !!activeCyclePath &&
    activeCyclePath.some((p, i) => p === from && activeCyclePath[i + 1] === to);
  const litFlows = FLOWS.map((f) =>
    activeCyclePath
      ? isCycleFlow(f.from, f.to)
      : f.from === selectedNetNode || f.to === selectedNetNode
  );
  const nearNodes = new Set<string>(activeCyclePath || [selectedNetNode]);
  FLOWS.forEach((f, idx) => {
    if (litFlows[idx]) {
      nearNodes.add(f.from);
      nearNodes.add(f.to);
    }
  });
  const byId = useMemo(
    () => Object.fromEntries(ELEMENTS.map((e) => [e.id, e])),
    []
  );

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const dragging = draggingNodeRef.current;
    const svg = svgWebRef.current;
    if (!dragging || !svg) return;
    const b = svg.getBoundingClientRect();
    const clamp = (v: number) => Math.max(30, Math.min(565, v));
    setNetPos((prev) => ({
      ...prev,
      [dragging]: [
        clamp(((e.clientX - b.left) / b.width) * 600),
        clamp(((e.clientY - b.top) / b.height) * 600),
      ],
    }));
  };

  const toggleWeakCard = (idx: number) => {
    setOpenedCards((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
    onVisitStop(WEAKNESS_CAMERA_STOPS[idx]);
  };

  const toggleAllWeakCards = () => {
    setOpenedCards((prev) =>
      prev.size === WEAKNESSES.length
        ? new Set()
        : new Set(WEAKNESSES.map((_, i) => i))
    );
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = visitorName.trim();
    const trimmedContact = visitorContact.trim();
    const guestsNum = Number(guestCount);

    if (trimmedName.length < 2) {
      setBookingError('Masukkan nama lengkap atau nama instansi/komunitas.');
      return;
    }
    if (trimmedContact.length < 6) {
      setBookingError('Masukkan nomor WhatsApp atau email aktif yang bisa dihubungi.');
      return;
    }
    if (!visitDate) {
      setBookingError('Pilih rencana tanggal kunjungan agrowisata.');
      return;
    }
    if (!Number.isFinite(guestsNum) || guestsNum < 1 || guestsNum > 120) {
      setBookingError('Jumlah peserta harus antara 1 hingga 120 orang.');
      return;
    }

    const pkg =
      AGRO_PACKAGES.find((p) => p.id === selectedPackageId) ?? AGRO_PACKAGES[0];
    setBookingError(null);
    setBookingSuccess({
      name: trimmedName,
      pkgName: pkg.title,
      date: visitDate,
      guests: String(guestsNum),
    });
  };

  const currentYear = YEARS[growthYearIdx] ?? YEARS[0];

  return (
    <motion.section
      ref={scrollRef}
      onScroll={handleScroll}
      aria-label={MENU_TITLES[mode]}
      initial={prefersReducedMotion ? false : { opacity: 0, x: -20, scale: 0.985 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, x: -20, scale: 0.985 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed z-[15] left-4 top-[76px] bottom-5 w-[min(720px,calc(100vw-32px))] lg:w-[min(720px,53vw)] rounded-3xl shadow-2xl overflow-y-auto px-6 py-6 sm:px-8 sm:py-8 transition-colors duration-300 ${
        isDark ? 'glass-kait' : 'glass-pagi'
      } max-[700px]:left-0 max-[700px]:right-0 max-[700px]:w-full max-[700px]:top-auto max-[700px]:bottom-0 max-[700px]:h-[62vh] max-[700px]:rounded-b-none`}
    >
      {/* Top chapter bar */}
      <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-current/10">
        <div className="inline-flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: accentColor }}
          />
          <span
            className={`text-xs font-bold uppercase tracking-[0.12em] ${
              isDark ? 'text-[var(--accent-kait-hi)]' : 'text-[var(--ink)]'
            }`}
          >
            {MENU_TITLES[mode]}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={`btn-micro inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
            isDark
              ? 'bg-white/10 border-white/20 text-[var(--accent-kait-ink)] hover:bg-white/20'
              : 'bg-[var(--card-white)] border-[#25382B]/15 text-[var(--ink)] hover:bg-white'
          }`}
        >
          <span>Tutup &amp; Jelajah 3D</span>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* =============================================================== */}
          {/* 1. KONSEP & TUJUAN (Aksen: Cokelat Bata #B4582F)               */}
          {/* =============================================================== */}
          {mode === 'konsep' && (
            <div className="max-w-[780px] mx-auto">
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)]">
                Konsep &amp; Tujuan
              </h2>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--ink)]/90">
                Lingkar Hidup meniru cara alam bekerja: setiap elemen punya lebih
                dari satu manfaat, dan sisa dari satu elemen menjadi bahan bagi
                elemen lain.
              </p>

              <h3
                className="mt-7 mb-3 text-xs font-bold uppercase tracking-[0.12em]"
                style={{ color: 'var(--accent-konsep)' }}
              >
                Empat tujuan kami
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {GOALS.map((g, i) => (
                  <article
                    key={g[1]}
                    className="p-3.5 rounded-xl card-pagi shadow-sm text-xs leading-relaxed"
                    style={{
                      transform: `rotate(${[-1.2, 1.0, -0.7, 1.2][i]}deg)`,
                    }}
                  >
                    <span className="block text-2xl mb-1.5">{g[0]}</span>
                    <b className="block text-sm text-[var(--ink)] mb-1">
                      {g[1]}
                    </b>
                    <span className="text-[var(--ink-soft)]">{g[2]}</span>
                  </article>
                ))}
              </div>

              <h3
                className="mt-8 mb-3 text-xs font-bold uppercase tracking-[0.12em]"
                style={{ color: 'var(--accent-konsep)' }}
              >
                Tiga etika — ketuk lingkarannya
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <svg
                  viewBox="0 0 320 300"
                  className="w-full max-w-[270px] mx-auto block"
                >
                  {(
                    [
                      [160, 105, '#8DB35C'],
                      [110, 190, '#F0B35A'],
                      [210, 190, '#D9694A'],
                    ] as [number, number, string][]
                  ).map(([cx, cy, color], i) => (
                    <circle
                      key={ETHICS[i][0]}
                      cx={cx}
                      cy={cy}
                      r={82}
                      fill={color}
                      fillOpacity={ethicIdx === i ? 0.92 : 0.58}
                      stroke={ethicIdx === i ? '#25382B' : 'transparent'}
                      strokeWidth={2.5}
                      className="cursor-pointer transition-all"
                      tabIndex={0}
                      role="button"
                      aria-label={ETHICS[i][0]}
                      onClick={() => setEthicIdx(i)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setEthicIdx(i);
                        }
                      }}
                    />
                  ))}
                  <text
                    x="160"
                    y="75"
                    textAnchor="middle"
                    className="text-xs font-bold fill-[#25382B] pointer-events-none"
                  >
                    Peduli bumi
                  </text>
                  <text
                    x="76"
                    y="222"
                    textAnchor="middle"
                    className="text-xs font-bold fill-[#25382B] pointer-events-none"
                  >
                    Peduli sesama
                  </text>
                  <text
                    x="244"
                    y="222"
                    textAnchor="middle"
                    className="text-xs font-bold fill-[#25382B] pointer-events-none"
                  >
                    Berbagi adil
                  </text>
                </svg>

                <div className="p-5 rounded-2xl card-pagi shadow-sm min-h-[120px]">
                  <h4 className="font-serif-display text-xl font-semibold text-[var(--ink)]">
                    {ETHICS[ethicIdx][0]}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
                    {ETHICS[ethicIdx][1]}
                  </p>
                </div>
              </div>

              <h3
                className="mt-8 mb-3 text-xs font-bold uppercase tracking-[0.12em]"
                style={{ color: 'var(--accent-konsep)' }}
              >
                Dua belas prinsip — ketuk bagian roda
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <svg
                  viewBox="0 0 320 320"
                  className="w-full max-w-[280px] mx-auto block"
                >
                  {PRINCIPLES.map((p, i) => (
                    <path
                      key={p}
                      d={principleArc(i)}
                      fill={`hsl(${40 + i * 11} 55% 62%)`}
                      fillOpacity={principleIdx === i ? 0.96 : 0.65}
                      stroke={principleIdx === i ? '#25382B' : '#FFFDF7'}
                      strokeWidth={principleIdx === i ? 2.5 : 1.2}
                      className="cursor-pointer transition-all"
                      tabIndex={0}
                      role="button"
                      aria-label={p}
                      onClick={() => setPrincipleIdx(i)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setPrincipleIdx(i);
                        }
                      }}
                    />
                  ))}
                  {PRINCIPLES.map((p, i) => {
                    const pos = principleNumPos(i);
                    return (
                      <text
                        key={`${p}-n`}
                        x={pos.x}
                        y={pos.y}
                        textAnchor="middle"
                        className="text-[11px] font-bold fill-[#25382B] pointer-events-none"
                      >
                        {i + 1}
                      </text>
                    );
                  })}
                  <text
                    x="160"
                    y="157"
                    textAnchor="middle"
                    className="text-sm font-bold fill-[#25382B] pointer-events-none"
                  >
                    12
                  </text>
                  <text
                    x="160"
                    y="173"
                    textAnchor="middle"
                    className="text-xs font-semibold fill-[#66765F] pointer-events-none"
                  >
                    prinsip
                  </text>
                </svg>

                <div className="p-5 rounded-2xl card-pagi shadow-sm">
                  <h4 className="font-serif-display text-xl font-semibold text-[var(--ink)]">
                    {principleIdx + 1}. {PRINCIPLES[principleIdx]}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
                    Diterapkan pada:{' '}
                    <span className="font-semibold text-[var(--ink)]">
                      {ELEMENTS.filter((e) =>
                        e.principles.includes(principleIdx + 1)
                      )
                        .map((e) => e.name)
                        .join(', ')}
                      .
                    </span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ELEMENTS.filter((e) =>
                      e.principles.includes(principleIdx + 1)
                    ).map((el) => (
                      <button
                        key={el.id}
                        type="button"
                        onClick={() => onOpenPlant3D(el.id)}
                        className="px-2.5 py-1 rounded-full bg-[#eaf3e5] hover:bg-[#d7ebd0] text-[11px] font-semibold text-[#25382B] transition-colors cursor-pointer"
                      >
                        {el.label} · 3D
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <h3
                className="mt-8 mb-3 text-xs font-bold uppercase tracking-[0.12em]"
                style={{ color: 'var(--accent-konsep)' }}
              >
                Zona — dari pusat ke tepi
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <svg
                  viewBox="0 0 320 320"
                  className="w-full max-w-[280px] mx-auto block"
                >
                  {[5, 4, 3, 2, 1, 0].map((i) => (
                    <circle
                      key={ZONES[i][0]}
                      cx="160"
                      cy="160"
                      r={30 + i * 25}
                      fill={`hsl(${82 + i * 11} 45% ${84 - i * 7}%)`}
                      stroke={zoneIdx === i ? '#25382B' : '#FFFDF7'}
                      strokeWidth={zoneIdx === i ? 2.5 : 2}
                      fillOpacity={zoneIdx === i ? 0.98 : 0.88}
                      className="cursor-pointer transition-all"
                      tabIndex={0}
                      role="button"
                      aria-label={ZONES[i][0]}
                      onClick={() => {
                        setZoneIdx(i);
                        onVisitStop(ZONE_CAMERA_STOPS[i]);
                      }}
                    />
                  ))}
                  {ZONES.map((z, i) => (
                    <text
                      key={z[0]}
                      x="160"
                      y={i ? 164 - (17 + i * 25) : 164}
                      textAnchor="middle"
                      className="text-xs font-bold fill-[#25382B] pointer-events-none"
                    >
                      {i}
                    </text>
                  ))}
                </svg>

                <div className="p-5 rounded-2xl card-pagi shadow-sm">
                  <h4 className="font-serif-display text-xl font-semibold text-[var(--ink)]">
                    {ZONES[zoneIdx][0]}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
                    {ZONES[zoneIdx][1]}
                  </p>
                  <button
                    type="button"
                    onClick={() => onVisitStop(ZONE_CAMERA_STOPS[zoneIdx])}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--green-main)] hover:underline cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Arahkan kamera ke zona ini</span>
                  </button>
                </div>
              </div>

              <div className="mt-7 p-5 rounded-2xl card-pagi shadow-sm">
                <h3
                  className="text-xs font-bold uppercase tracking-[0.12em] mb-1.5"
                  style={{ color: 'var(--accent-konsep)' }}
                >
                  Sektor — pengaruh dari luar lahan
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
                  Matahari terbit di timur dan terbenam di barat. Angin
                  diasumsikan mengikuti muson: dari barat saat musim hujan dan
                  dari timur saat kemarau. Air mengalir dari utara (tinggi) ke
                  selatan (rendah).
                </p>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 2. KETERKAITAN (#0F2A21 bg, #EEF6E9 ink, #D6F26A sorotan)       */}
          {/* =============================================================== */}
          {mode === 'kait' && (
            <div className="max-w-[780px] mx-auto">
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--accent-kait-ink)]">
                Keterkaitan
              </h2>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--accent-kait-ink)]/90">
                Setiap garis adalah pemberian dari satu elemen ke elemen lain.
                Ketuk titik untuk menyalakan hubungannya, atau tarik untuk menata
                ulang jaringnya.
              </p>

              <h3 className="mt-6 mb-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-kait-hi)]">
                Ikuti satu siklus
              </h3>
              <div className="flex flex-wrap gap-2">
                {CYCLES.map((c, idx) => (
                  <button
                    key={c[0]}
                    type="button"
                    aria-pressed={selectedCycle === idx}
                    onClick={() => {
                      const next = selectedCycle === idx ? null : idx;
                      setSelectedCycle(next);
                      if (next !== null) onVisitStop(CYCLE_CAMERA_STOPS[next]);
                    }}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      selectedCycle === idx
                        ? 'bg-[var(--accent-kait-hi)] text-[#0F2A21] border-[var(--accent-kait-hi)]'
                        : 'bg-white/10 text-[var(--accent-kait-ink)] border-white/20 hover:bg-white/20'
                    }`}
                  >
                    {c[0]}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium">
                <span style={{ color: '#7CCBFF' }}>● air</span>
                <span style={{ color: '#FFB76B' }}>● nutrisi dan bahan</span>
                <span style={{ color: '#FF8FB8' }}>● panen</span>
                <span className="text-[#FF9E9E]">
                  ✕ tidak terhubung langsung dengan pilihan
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <svg
                  ref={svgWebRef}
                  viewBox="0 0 600 600"
                  aria-label="Jaring keterkaitan antarelemen"
                  onPointerMove={handleSvgPointerMove}
                  onPointerUp={() => {
                    draggingNodeRef.current = null;
                  }}
                  onPointerCancel={() => {
                    draggingNodeRef.current = null;
                  }}
                  className="lg:col-span-7 w-full rounded-2xl bg-[#091c15]/85 border border-white/15 touch-none"
                >
                  <g>
                    {FLOWS.map((f, i) => {
                      const [x, y] = netPos[f.from];
                      const [u, v] = netPos[f.to];
                      const d = `M${x} ${y}Q${(x + u) / 2 - (v - y) * 0.14} ${(y + v) / 2 + (u - x) * 0.14} ${u} ${v}`;
                      const stroke =
                        f.kind === 'air'
                          ? 'var(--flow-air)'
                          : f.kind === 'org'
                            ? 'var(--flow-org)'
                            : 'var(--flow-food)';
                      const isLit = litFlows[i];
                      return (
                        <path
                          key={`${f.from}-${f.to}-${i}`}
                          d={d}
                          fill="none"
                          stroke={stroke}
                          strokeWidth={isLit ? 2.6 : 1.1}
                          strokeOpacity={isLit ? 0.94 : 0.14}
                        />
                      );
                    })}
                  </g>
                  {ELEMENTS.map((el) => {
                    const [nx, ny] = netPos[el.id];
                    const isOn =
                      selectedCycle === null && selectedNetNode === el.id;
                    const isNear = nearNodes.has(el.id);
                    return (
                      <g
                        key={el.id}
                        transform={`translate(${nx} ${ny})`}
                        tabIndex={0}
                        role="button"
                        aria-label={el.name}
                        className="cursor-grab active:cursor-grabbing"
                        onPointerDown={(e) => {
                          draggingNodeRef.current = el.id;
                          e.currentTarget.ownerSVGElement?.setPointerCapture?.(
                            e.pointerId
                          );
                          setSelectedCycle(null);
                          setSelectedNetNode(el.id);
                          onVisitStop(el.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedCycle(null);
                            setSelectedNetNode(el.id);
                            onVisitStop(el.id);
                          }
                        }}
                      >
                        <circle
                          r={isOn ? 15 : 12.5}
                          fill={
                            isOn
                              ? '#D6F26A'
                              : isNear
                                ? '#EEF6E9'
                                : 'rgba(238,246,233,0.18)'
                          }
                          stroke={isOn ? '#FFFFFF' : '#2F6B4A'}
                          strokeWidth={2}
                        />
                        {!isNear && (
                          <path
                            d="M-5 -5L5 5M5 -5L-5 5"
                            stroke="#ff8a8d"
                            strokeWidth={2}
                            strokeLinecap="round"
                          />
                        )}
                        <text
                          y={27}
                          textAnchor="middle"
                          className="text-[11px] font-semibold pointer-events-none"
                          fill={isNear ? '#EEF6E9' : 'rgba(238,246,233,0.52)'}
                        >
                          {el.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div
                  className="lg:col-span-5 p-4 rounded-2xl bg-[#091c15]/85 border border-white/15 text-xs leading-relaxed text-[var(--accent-kait-ink)]"
                  aria-live="polite"
                >
                  {activeCyclePath ? (
                    <>
                      <h4 className="font-serif-display text-lg font-semibold text-[var(--accent-kait-hi)]">
                        {CYCLES[selectedCycle!][0]}
                      </h4>
                      <p className="mt-1.5 text-[var(--accent-kait-ink)]/90">
                        {CYCLES[selectedCycle!][2]}
                      </p>
                      <ol className="mt-3 pl-4 list-decimal space-y-1 text-[var(--accent-kait-ink)]">
                        {activeCyclePath.map((k, idx) => (
                          <li key={`${k}-${idx}`}>
                            <button
                              type="button"
                              onClick={() => onOpenPlant3D(k)}
                              className="hover:text-[var(--accent-kait-hi)] underline-offset-2 hover:underline text-left cursor-pointer"
                            >
                              {byId[k]?.name}
                            </button>
                          </li>
                        ))}
                      </ol>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif-display text-lg font-semibold text-[var(--accent-kait-ink)]">
                          {byId[selectedNetNode]?.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onOpenPlant3D(selectedNetNode)}
                          className="px-2.5 py-1 rounded-full bg-[var(--accent-kait-hi)] text-[#0F2A21] font-bold text-[11px] shrink-0 cursor-pointer"
                        >
                          Lihat 3D
                        </button>
                      </div>
                      <p className="mt-1 text-[var(--accent-kait-hi)] font-semibold">
                        {
                          FLOWS.filter(
                            (f) =>
                              f.from === selectedNetNode ||
                              f.to === selectedNetNode
                          ).length
                        }{' '}
                        hubungan langsung
                      </p>
                      <h5 className="mt-3 font-bold uppercase tracking-wider text-[10px] text-[var(--accent-kait-hi)]">
                        Menerima
                      </h5>
                      <ul className="mt-1 space-y-1 text-[var(--accent-kait-ink)]">
                        {FLOWS.filter((f) => f.to === selectedNetNode)
                          .length === 0 ? (
                          <li>Tidak ada di peta.</li>
                        ) : (
                          FLOWS.filter((f) => f.to === selectedNetNode).map(
                            (f, i) => (
                              <li key={`in-${i}`}>
                                <b>{byId[f.from]?.name}</b>: {f.label}
                              </li>
                            )
                          )
                        )}
                      </ul>
                      <h5 className="mt-3 font-bold uppercase tracking-wider text-[10px] text-[var(--accent-kait-hi)]">
                        Memberi
                      </h5>
                      <ul className="mt-1 space-y-1 text-[var(--accent-kait-ink)]">
                        {FLOWS.filter((f) => f.from === selectedNetNode)
                          .length === 0 ? (
                          <li>Tidak ada di peta.</li>
                        ) : (
                          FLOWS.filter((f) => f.from === selectedNetNode).map(
                            (f, i) => (
                              <li key={`out-${i}`}>
                                <b>{byId[f.to]?.name}</b>: {f.label}
                              </li>
                            )
                          )
                        )}
                      </ul>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 3. ANALISIS & SOLUSI (Aksen: Koral #D9694A)                     */}
          {/* =============================================================== */}
          {mode === 'solusi' && (
            <div className="max-w-[780px] mx-auto">
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)]">
                Analisis &amp; Solusi
              </h2>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--ink)]/90">
                Desain yang baik jujur soal kelemahannya. Balik tiap kartu untuk
                melihat alternatif yang kami usulkan.
              </p>

              <div className="mt-5 p-3.5 rounded-2xl card-pagi shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)] font-mono-tabular">
                    {openedCards.size} dari {WEAKNESSES.length} solusi dibuka
                  </p>
                  <button
                    type="button"
                    onClick={toggleAllWeakCards}
                    className="btn-micro px-3.5 py-1.5 rounded-full bg-[var(--panel-cream-solid)] border border-[#1B4332]/15 text-xs font-semibold text-[var(--ink)] hover:bg-[#EEF2EC] cursor-pointer"
                  >
                    {openedCards.size === WEAKNESSES.length
                      ? 'Tutup semua kartu'
                      : 'Balik semua kartu'}
                  </button>
                </div>
                <div className="mt-2.5 h-2 rounded-full bg-[#1B4332]/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${(openedCards.size / WEAKNESSES.length) * 100}%`,
                      backgroundColor: 'var(--accent-solusi)',
                    }}
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {WEAKNESSES.map((w, i) => {
                  const isFlipped = openedCards.has(i);
                  return (
                    <div
                      key={w[1]}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isFlipped}
                      aria-label={
                        isFlipped
                          ? `Solusi untuk ${w[1]}. Tekan Enter atau Spasi untuk kembali.`
                          : `Kelemahan: ${w[1]}. Tekan Enter atau Spasi untuk melihat solusi.`
                      }
                      onClick={() => toggleWeakCard(i)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleWeakCard(i);
                        }
                      }}
                      className={`flip-perspective group min-h-[218px] text-left cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] focus-visible:ring-offset-2 ${
                        isFlipped ? 'flip-card-flipped' : ''
                      }`}
                    >
                      <div className="flip-inner min-h-[218px]">
                        {/* Front Side: Weakness / Problem */}
                        <div
                          aria-hidden={isFlipped}
                          className="flip-face flip-face-front p-4 rounded-2xl card-pagi shadow-sm group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:border-[#1B4332]/25 flex flex-col justify-between text-xs leading-relaxed"
                        >
                          <div>
                            <span className="block text-2xl mb-1.5" aria-hidden="true">
                              {w[0]}
                            </span>
                            <h3 className="text-sm font-bold text-[var(--ink)] mb-1">
                              {w[1]}
                            </h3>
                            <p className="text-[var(--ink-soft)] leading-relaxed">
                              {w[2]}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold mt-3 pt-2.5 border-t border-[#1B4332]/10 text-[#A33E24]">
                            <RotateCw className="w-3 h-3 shrink-0" />
                            <span>Klik untuk melihat solusi</span>
                          </span>
                        </div>

                        {/* Back Side: Solution */}
                        <div
                          aria-hidden={!isFlipped}
                          className="flip-face flip-face-back p-4 rounded-2xl bg-[#16241B] text-[#FAF8F2] border border-[#C85A3D] shadow-md group-hover:shadow-lg flex flex-col justify-between text-xs leading-relaxed"
                        >
                          <div>
                            <p className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8E972]">
                              Solusi · {w[1]}
                            </p>
                            <p className="mt-2 text-[#FAF8F2]/95 leading-relaxed">
                              {w[3]}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#C8E972] mt-3 pt-2.5 border-t border-white/15">
                            <RotateCw className="w-3 h-3 shrink-0" />
                            <span>Kembali ke masalah</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 4. KEBERLANJUTAN (Aksen: Biru Langit #3D86A8)                   */}
          {/* =============================================================== */}
          {mode === 'lanjut' && (
            <div className="max-w-[780px] mx-auto">
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)]">
                Keberlanjutan
              </h2>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--ink)]/90">
                Geser waktunya dan lihat lahan tumbuh. Ini rencana dan harapan,
                bukan hasil pengukuran.
              </p>

              <svg
                viewBox="0 0 900 340"
                role="img"
                aria-label="Ilustrasi pertumbuhan lahan"
                className="mt-4 w-full rounded-2xl border border-[#25382B]/12 overflow-hidden shadow-sm"
              >
                <rect width="900" height="340" fill="#cdeaf2" />
                <circle cx="790" cy="62" r="34" fill="#ffd45e" />
                <path
                  d="M0 220Q230 160 470 215T900 200V340H0Z"
                  fill="#8DB35C"
                />
                <path
                  d="M0 265Q250 235 500 268T900 255V340H0Z"
                  fill={
                    ['#9A6B45', '#875D3B', '#724D30', '#5E3E26'][growthYearIdx]
                  }
                  style={{ transition: 'fill 0.8s' }}
                />
                <g transform="translate(400 240)">
                  <rect x="-45" y="-52" width="90" height="52" fill="#FFFDF7" />
                  <path d="M-56 -50L0 -92L56 -50Z" fill="#C9573B" />
                  <rect x="-10" y="-32" width="20" height="32" fill="#A87C52" />
                </g>
                <ellipse
                  cx="560"
                  cy="286"
                  rx="62"
                  ry="19"
                  fill="#2FA6CC"
                  stroke="#E8D3A0"
                  strokeWidth="6"
                />

                {[
                  [105, 252, '#2F7D4A'],
                  [210, 236, '#6AA84F'],
                  [700, 246, '#2F7D4A'],
                  [815, 262, '#6AA84F'],
                ].map(([x, y, c], idx) => {
                  const sc = [0.22, 0.45, 0.8, 1][growthYearIdx];
                  return (
                    <g key={idx} transform={`translate(${x} ${y}) scale(${sc})`}>
                      <rect
                        x="-5"
                        y="-60"
                        width="10"
                        height="60"
                        fill="#A87C52"
                      />
                      <circle cy="-75" r="34" fill={String(c)} />
                      <circle cx="-22" cy="-58" r="22" fill={String(c)} />
                      <circle cx="22" cy="-60" r="24" fill={String(c)} />
                    </g>
                  );
                })}

                {[
                  [60, 300, '#ff8a3d'],
                  [160, 312, '#e8484f'],
                  [270, 296, '#ffd23f'],
                  [340, 318, '#c4507a'],
                  [450, 305, '#ff8a3d'],
                  [660, 308, '#e8484f'],
                  [760, 318, '#ffd23f'],
                  [860, 302, '#c4507a'],
                  [300, 262, '#e8484f'],
                  [640, 258, '#ffd23f'],
                ].map(([x, y, c], i) => {
                  const fromYear = i < 5 ? 1 : 2;
                  const sc =
                    growthYearIdx >= fromYear
                      ? [1, 0.8, 1, 1.15][growthYearIdx]
                      : 0;
                  return (
                    <g
                      key={i}
                      transform={`translate(${x} ${y}) scale(${sc})`}
                      style={{
                        opacity: sc ? 1 : 0,
                        transition: 'opacity 0.5s',
                      }}
                    >
                      <circle cy="-12" r="14" fill="#2F7D4A" />
                      <circle cx="-12" cy="-6" r="9" fill="#6AA84F" />
                      <circle cx="12" cy="-7" r="10" fill="#6AA84F" />
                      <circle cx="3" cy="-18" r="4" fill={String(c)} />
                      <circle cx="-9" cy="-9" r="3" fill={String(c)} />
                    </g>
                  );
                })}
              </svg>

              <div className="mt-4 p-4 rounded-2xl card-pagi shadow-sm">
                <label
                  htmlFor="year-slider"
                  className="block text-xs font-bold uppercase tracking-wider text-[#265B75]"
                >
                  Waktu Pertumbuhan
                </label>
                <input
                  id="year-slider"
                  type="range"
                  min={0}
                  max={3}
                  step={1}
                  value={growthYearIdx}
                  onChange={(e) => onYearChange(Number(e.target.value))}
                  className="w-full mt-2 accent-[#3D86A8]"
                />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {YEARS.map((y, i) => (
                    <button
                      key={y[0]}
                      type="button"
                      aria-pressed={growthYearIdx === i}
                      onClick={() => onYearChange(i)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                        growthYearIdx === i
                          ? 'bg-[#286380] text-white border-[#286380]'
                          : 'bg-[var(--panel-cream-solid)] text-[var(--ink)] border-[#25382B]/15 hover:bg-[#efe2c6]'
                      }`}
                    >
                      {y[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="mt-4 p-5 rounded-2xl card-pagi shadow-sm border-l-4"
                style={{ borderLeftColor: 'var(--accent-lanjut)' }}
                aria-live="polite"
              >
                <h4 className="font-serif-display text-2xl font-semibold text-[var(--ink)]">
                  {currentYear[0]}: {currentYear[1]}
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-soft)]">
                  {currentYear[2]}
                </p>
              </div>

              <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                {['🌍 Ekologi', '💰 Ekonomi', '🤝 Sosial'].map((title, k) => (
                  <div
                    key={title}
                    className="p-4 rounded-2xl card-pagi shadow-sm text-xs leading-relaxed"
                  >
                    <b className="block text-sm text-[var(--ink)] mb-1">
                      {title}
                    </b>
                    <p className="text-[var(--ink-soft)]">
                      {currentYear[3][k]}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-5 rounded-2xl card-pagi shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#265B75]">
                  Cara mengukur keberhasilan
                </h3>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  Catat angka ini sejak awal, lalu bandingkan tiap tahun.
                </p>
                <ul className="mt-2.5 pl-5 list-disc space-y-1 text-sm text-[var(--ink)]">
                  {INDICATORS.map((ind) => (
                    <li key={ind}>{ind}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 5. AGROWISATA & PORTOFOLIO PERKEBUNAN                           */}
          {/* =============================================================== */}
          {mode === 'agrowisata' && (
            <div className="max-w-[780px] mx-auto">
              <div className="relative rounded-2xl overflow-hidden border border-[#25382B]/15 h-52 sm:h-60 shadow-sm">
                <img
                  src={agroGardenImg}
                  alt="Pekarangan Agrowisata Permakultur Lingkar Hidup"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F2A21]/92 via-[#0F2A21]/35 to-transparent flex flex-col justify-end p-5 text-[#EEF6E9]">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-kait-hi)]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Portofolio Lahan &amp; Agrowisata Edukasi</span>
                  </span>
                  <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold mt-1">
                    Kebun Belajar Lingkar Hidup
                  </h2>
                  <p className="text-xs sm:text-sm text-[#EEF6E9]/90 mt-1 max-w-xl">
                    Laboratorium hidup seluas 500 m² yang mengintegrasikan panen
                    hujan, ternak, vermikompos, kolam lele-azolla, dan hutan
                    pangan tropis.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  ['500 m²', 'Luas Pekarangan'],
                  ['20 Elemen', 'Terintegrasi Penuh'],
                  ['41 Aliran', 'Siklus Saling Menghidupi'],
                  ['6 Zona', 'Desain Permakultur'],
                ].map(([val, lab]) => (
                  <div key={lab} className="p-3.5 rounded-2xl card-pagi shadow-sm">
                    <p className="text-lg font-bold text-[var(--ink)] font-mono-tabular">
                      {val}
                    </p>
                    <p className="text-xs text-[var(--ink-soft)] mt-0.5">
                      {lab}
                    </p>
                  </div>
                ))}
              </div>

              <h3 className="mt-7 mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--green-main)]">
                Program Kunjungan &amp; Workshop
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {AGRO_PACKAGES.map((pkg) => {
                  const selected = selectedPackageId === pkg.id;
                  return (
                    <div
                      key={pkg.id}
                      className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                        selected
                          ? 'bg-[var(--card-white)] border-[var(--green-main)] ring-2 ring-[var(--green-main)]/20 shadow-md'
                          : 'card-pagi shadow-sm'
                      }`}
                    >
                      <div>
                        <p className="text-[11px] font-bold text-[var(--green-main)]">
                          {pkg.duration}
                        </p>
                        <h4 className="font-serif-display text-lg font-semibold text-[var(--ink)] mt-1 leading-snug">
                          {pkg.title}
                        </h4>
                        <p
                          className="text-sm font-bold mt-1.5 font-mono-tabular"
                          style={{ color: 'var(--accent-konsep)' }}
                        >
                          {pkg.price}
                        </p>
                        <ul className="mt-3 space-y-1.5 text-xs text-[var(--ink-soft)]">
                          {pkg.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-1.5">
                              <span className="text-[var(--green-main)] font-bold">
                                ✓
                              </span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPackageId(pkg.id);
                          setBookingSuccess(null);
                        }}
                        className={`mt-4 w-full py-2 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[var(--green-main)] text-white'
                            : 'bg-[var(--panel-cream-solid)] text-[var(--ink)] hover:bg-[#efe2c6]'
                        }`}
                      >
                        {selected ? 'Paket Dipilih' : 'Pilih Paket Ini'}
                      </button>
                    </div>
                  );
                })}
              </div>

              <h3 className="mt-8 mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--green-main)]">
                Jadwalkan Kunjungan atau Konsultasi Kebun
              </h3>
              {bookingSuccess ? (
                <div className="p-5 rounded-2xl card-pagi border-[var(--green-main)]/35 shadow-sm text-sm text-[var(--ink)]">
                  <div className="flex items-center gap-2 text-[var(--green-main)] font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Permintaan Kunjungan Tercatat</span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-[var(--ink-soft)] leading-relaxed">
                    Terima kasih,{' '}
                    <b className="text-[var(--ink)]">{bookingSuccess.name}</b>.
                    Pendaftaran untuk{' '}
                    <b className="text-[var(--ink)]">{bookingSuccess.pkgName}</b>{' '}
                    pada tanggal{' '}
                    <b className="font-mono-tabular text-[var(--ink)]">
                      {bookingSuccess.date}
                    </b>{' '}
                    ({bookingSuccess.guests} peserta) telah disiapkan. Tim
                    pengelola kebun akan segera mengonfirmasi jadwal kedatangan
                    Anda.
                  </p>
                  <button
                    type="button"
                    onClick={() => setBookingSuccess(null)}
                    className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--panel-cream-solid)] border border-[#25382B]/15 text-xs font-semibold text-[var(--ink)] cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Buat Reservasi Lain</span>
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleBookingSubmit}
                  noValidate
                  className="p-5 rounded-2xl card-pagi shadow-sm space-y-3.5"
                >
                  {bookingError && (
                    <p
                      role="alert"
                      className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-800"
                    >
                      {bookingError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="agro-name"
                        className="block text-xs font-semibold text-[var(--ink)] mb-1"
                      >
                        Nama Lengkap / Komunitas
                      </label>
                      <input
                        id="agro-name"
                        type="text"
                        value={visitorName}
                        onChange={(e) => setVisitorName(e.target.value)}
                        placeholder="Contoh: Ibu Sari / SDN Harapan"
                        className="w-full px-3 py-2 rounded-xl border border-[#25382B]/18 bg-white text-xs text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--green-main)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="agro-contact"
                        className="block text-xs font-semibold text-[var(--ink)] mb-1"
                      >
                        WhatsApp atau Email Aktif
                      </label>
                      <input
                        id="agro-contact"
                        type="text"
                        value={visitorContact}
                        onChange={(e) => setVisitorContact(e.target.value)}
                        placeholder="Contoh: 0812-xxxx-xxxx"
                        className="w-full px-3 py-2 rounded-xl border border-[#25382B]/18 bg-white text-xs text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--green-main)]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label
                        htmlFor="agro-date"
                        className="block text-xs font-semibold text-[var(--ink)] mb-1"
                      >
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[var(--green-main)]" />
                          <span>Tanggal Kunjungan</span>
                        </span>
                      </label>
                      <input
                        id="agro-date"
                        type="date"
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#25382B]/18 bg-white text-xs text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--green-main)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="agro-guests"
                        className="block text-xs font-semibold text-[var(--ink)] mb-1"
                      >
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[var(--green-main)]" />
                          <span>Jumlah Peserta</span>
                        </span>
                      </label>
                      <input
                        id="agro-guests"
                        type="number"
                        min={1}
                        max={120}
                        value={guestCount}
                        onChange={(e) => setGuestCount(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#25382B]/18 bg-white text-xs font-mono-tabular text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--green-main)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="agro-pkg"
                        className="block text-xs font-semibold text-[var(--ink)] mb-1"
                      >
                        Paket Pilihan
                      </label>
                      <select
                        id="agro-pkg"
                        value={selectedPackageId}
                        onChange={(e) => setSelectedPackageId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#25382B]/18 text-xs bg-white text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--green-main)]"
                      >
                        {AGRO_PACKAGES.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="agro-notes"
                      className="block text-xs font-semibold text-[var(--ink)] mb-1"
                    >
                      Fokus Belajar yang Diminati (Opsional)
                    </label>
                    <textarea
                      id="agro-notes"
                      rows={2}
                      value={bookingNotes}
                      onChange={(e) => setBookingNotes(e.target.value)}
                      placeholder="Misal: ingin fokus praktik vermikompos, panen sayur, atau konsultasi tandon..."
                      className="w-full px-3 py-2 rounded-xl border border-[#25382B]/18 bg-white text-xs text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--green-main)]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-micro w-full sm:w-auto px-5 py-2.5 rounded-full bg-[var(--green-main)] hover:bg-[#245339] text-white text-xs font-bold cursor-pointer"
                  >
                    Kirim Permintaan Kunjungan
                  </button>
                </form>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Next section CTA footer */}
      <div className="mt-8 pt-4 border-t border-current/10 flex justify-end">
        <button
          type="button"
          onClick={() => onNavigateMenu(nextMenu)}
          className={`btn-micro inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold shadow-sm cursor-pointer ${
            isDark
              ? 'bg-[var(--accent-kait-hi)] text-[#0F2A21] hover:bg-[#e1f788]'
              : 'bg-[var(--green-main)] text-white hover:bg-[#245339]'
          }`}
        >
          <span>Lanjut ke {MENU_TITLES[nextMenu]}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.section>
  );
});
