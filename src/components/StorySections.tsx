import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  Box,
  Calendar,
  Droplets,
  Leaf,
  Recycle,
  Sprout,
} from 'lucide-react';
import {
  ELEMENTS,
  FlowKind,
  INDICATORS,
  YEARS,
} from '../data/lingkarHidupData';
import { CameraPresetSpec } from './LingkarHidupCanvas3D';

export interface StoryBeatSpec {
  id: string;
  section: 'hero' | 'explore' | 'ecosystem' | 'sustainability';
  cameraPreset: CameraPresetSpec;
  highlightedIds: string[];
  flows: Record<FlowKind, boolean>;
  mist?: boolean;
}

export const HERO_BEAT: StoryBeatSpec = {
  id: 'hero',
  section: 'hero',
  cameraPreset: { t: [0, 0.5, 1], r: 76, a: 0.55, b: 0.84 },
  highlightedIds: [],
  flows: { air: true, org: true, food: false },
};

export const EXPLORE_BEATS: (StoryBeatSpec & {
  eyebrow: string;
  title: string;
  summary: string;
  focusId: string;
  metrics: string[];
})[] = [
  {
    id: 'explore-zona0',
    section: 'explore',
    eyebrow: '01 / ZONA 0 · HUNIAN & PEMANEN HUJAN',
    title: 'Atap Menangkap Hujan, Memicu Seluruh Gravitasi Kebun',
    summary:
      'Air hujan dari atap rumah ditampung di tandon dataran tinggi agar mengalir ke bedeng sayur, rumah pembibitan, dan kolam secara gravitasi tanpa pompa berlebih.',
    focusId: 'tandon',
    cameraPreset: { t: [2.5, 1.4, -3], r: 42, a: 0.48, b: 0.84 },
    highlightedIds: ['rumah', 'tandon'],
    flows: { air: true, org: false, food: false },
    metrics: ['Atap penangkap hujan', 'Aliran gravitasi alami', 'Zona aktivitas harian'],
  },
  {
    id: 'explore-zona1',
    section: 'explore',
    eyebrow: '02 / ZONA 1 · KEBUN POLIKULTUR & SPIRAL HERBAL',
    title: 'Tanam Campur yang Memecah Siklus Hama',
    summary:
      'Bedeng polikultur memadukan sawi, kale, tomat, terong, dan tanaman sela aromatik. Spiral herbal menciptakan mikroklimat kering di puncak hingga lembap di kaki.',
    focusId: 'bedeng',
    cameraPreset: { t: [-1.5, 1.0, 2.5], r: 40, a: -0.35, b: 0.86 },
    highlightedIds: ['bedeng', 'spiral', 'bibit'],
    flows: { air: true, org: true, food: true },
    metrics: ['Rotasi 28–45 hari', 'Mikroklimat vertikal', 'Pembibitan mandiri'],
  },
  {
    id: 'explore-zona2',
    section: 'explore',
    eyebrow: '03 / ZONA 2 · DAPUR HUMUS & AKUAKULTUR',
    title: 'Sisa Dapur Berubah Menjadi Protein & Pupuk Kascing',
    summary:
      'Rumah kompos tiga bak berkolaborasi dengan larva Black Soldier Fly (maggot), kandang ayam, dan kolam lele-azolla untuk mendaur ulang hampir 100% limbah hayati.',
    focusId: 'kompos',
    cameraPreset: { t: [-2.0, 1.2, 8.0], r: 44, a: 0.82, b: 0.84 },
    highlightedIds: ['kompos', 'maggot', 'kolam', 'ayam'],
    flows: { air: false, org: true, food: false },
    metrics: ['Kompos 3 tahap', 'Bioreaktor maggot BSF', 'Kolam lele & azolla'],
  },
  {
    id: 'explore-zona35',
    section: 'explore',
    eyebrow: '04 / ZONA 3–5 · BUAH, BAMBU & SUAKA ALAMI',
    title: 'Lapisan Tajuk Bertingkat & Penjaga Lereng Selatan',
    summary:
      'Pohon buah tropis, rumpun bambu apus penahan erosi, pohon mulsa gamal, dan suaka flora liar mengunci kelembapan tanah serta mengundang lebah penyerbuk.',
    focusId: 'buah',
    cameraPreset: { t: [3.0, 1.5, 10.0], r: 58, a: 1.95, b: 0.86 },
    highlightedIds: ['buah', 'bambu', 'alami', 'kanopi'],
    flows: { air: false, org: true, food: true },
    metrics: ['5 titik buah produktif', 'Sabuk penahan angin', 'Koridor penyerbuk'],
  },
];

export const CONNECTION_BEATS: (StoryBeatSpec & {
  step: string;
  title: string;
  description: string;
  nodes: string[];
  accentColor: string;
  icon: 'water' | 'nutrient' | 'food' | 'bio';
})[] = [
  {
    id: 'conn-water',
    section: 'ecosystem',
    step: 'SIKLUS 01',
    title: 'Water Cycle — Menangkap & Memakai Ulang Air',
    description:
      'Air hujan disimpan di tandon tinggi, dialirkan ke kolam dan irigasi kabut bedengan. Air bekas mandi disaring oleh akar wangi sebelum menyuburkan lubang pisang.',
    nodes: ['rumah', 'tandon', 'kolam', 'saring', 'circle'],
    accentColor: '#1597FF',
    icon: 'water',
    cameraPreset: { t: [1.5, 1.2, 0.5], r: 54, a: 0.18, b: 0.78 },
    highlightedIds: ['rumah', 'tandon', 'kolam', 'saring', 'circle'],
    flows: { air: true, org: false, food: false },
    mist: true,
  },
  {
    id: 'conn-nutrient',
    section: 'ecosystem',
    step: 'SIKLUS 02',
    title: 'Nutrient Cycle — Tanpa Limbah Keluar Lahan',
    description:
      'Sisa dapur dimakan larva maggot untuk pakan ayam dan lele. Kotoran ayam dan daun pangkasan matang di rumah kompos menjadi kascing penyubur tanah.',
    nodes: ['rumah', 'maggot', 'ayam', 'kompos', 'bedeng'],
    accentColor: '#E57A1F',
    icon: 'nutrient',
    cameraPreset: { t: [-6, 1.1, 4], r: 50, a: -0.9, b: 0.8 },
    highlightedIds: ['maggot', 'ayam', 'kompos', 'bedeng'],
    flows: { air: false, org: true, food: false },
  },
  {
    id: 'conn-food',
    section: 'ecosystem',
    step: 'SIKLUS 03',
    title: 'Food Production — Pangan Harian Berlapis',
    description:
      'Sayuran cepat panen, bumbu spiral, telur, ikan lele, umbi singkong, dan buah musiman kembali ke meja makan keluarga sepanjang tahun.',
    nodes: ['bedeng', 'spiral', 'kolam', 'buah', 'rumah'],
    accentColor: '#D93870',
    icon: 'food',
    cameraPreset: { t: [1, 1.2, 2], r: 56, a: 0.55, b: 0.78 },
    highlightedIds: ['bedeng', 'spiral', 'kolam', 'buah', 'rumah'],
    flows: { air: false, org: false, food: true },
  },
  {
    id: 'conn-bio',
    section: 'ecosystem',
    step: 'SIKLUS 04',
    title: 'Biodiversity — Ekosistem yang Menyeimbangkan Diri',
    description:
      'Area alami, tanaman sela berbunga, dan pagar hidup gamal-kelor melindungi kebun secara biologis melalui predator alami dan serangga penyerbuk.',
    nodes: ['alami', 'sela', 'pagar', 'kanopi', 'bedeng'],
    accentColor: '#2D6A4F',
    icon: 'bio',
    cameraPreset: { t: [0, 1.4, 6], r: 64, a: 2.35, b: 0.82 },
    highlightedIds: ['alami', 'sela', 'pagar', 'kanopi'],
    flows: { air: true, org: true, food: true },
  },
];

export const FUTURE_BEAT: StoryBeatSpec = {
  id: 'future',
  section: 'sustainability',
  cameraPreset: { t: [0, 0.8, 2], r: 84, a: 0.65, b: 0.78 },
  highlightedIds: ['kanopi', 'buah', 'pohon', 'bambu', 'alami'],
  flows: { air: true, org: true, food: true },
};

interface StorySectionsProps {
  activeBeatId: string;
  growthYearIdx: number;
  onBeatEnter: (beat: StoryBeatSpec) => void;
  onYearChange: (yearIdx: number) => void;
  onEnter3DFocus: (focusElementId?: string) => void;
  onOpenPlant3D: (elementId: string) => void;
  onOpenAgrowisata: () => void;
  onOpenEcosystemNetwork: () => void;
  onScrollToSection: (section: 'explore' | 'ecosystem' | 'sustainability') => void;
}

export const StorySections: React.FC<StorySectionsProps> = ({
  activeBeatId,
  growthYearIdx,
  onBeatEnter,
  onYearChange,
  onEnter3DFocus,
  onOpenPlant3D,
  onOpenAgrowisata,
  onOpenEcosystemNetwork,
  onScrollToSection,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [allowParallax, setAllowParallax] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setAllowParallax(mq.matches && !prefersReducedMotion);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [prefersReducedMotion]);

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // 3-tier architectural parallax speeds (0.15x bg, 0.35x mid, 0.55x fg; disabled on mobile & reduced-motion)
  const bgParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    allowParallax ? [0, 38] : [0, 0]
  );
  const midParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    allowParallax ? [0, -76] : [0, 0]
  );
  const fgParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    allowParallax ? [0, -132] : [0, 0]
  );
  const heroOpacity = useTransform(
    scrollYProgress,
    [0, 0.72],
    allowParallax ? [1, 0] : [1, 1]
  );

  const byId = React.useMemo(
    () => Object.fromEntries(ELEMENTS.map((e) => [e.id, e])),
    []
  );

  const beatRefs = useRef<Record<string, HTMLElement | null>>({});
  const onBeatEnterRef = useRef(onBeatEnter);
  onBeatEnterRef.current = onBeatEnter;

  const allBeats = React.useMemo<StoryBeatSpec[]>(
    () => [HERO_BEAT, ...EXPLORE_BEATS, ...CONNECTION_BEATS, FUTURE_BEAT],
    []
  );

  // IntersectionObserver driving camera choreography & highlights cleanly on scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-beat-id');
            const match = allBeats.find((b) => b.id === id);
            if (match) {
              onBeatEnterRef.current(match);
            }
          }
        }
      },
      {
        rootMargin: '-38% 0px -38% 0px',
        threshold: 0.05,
      }
    );

    Object.values(beatRefs.current).forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [allBeats]);

  const registerBeat = (id: string) => (node: HTMLElement | null) => {
    beatRefs.current[id] = node;
  };

  const activeYear = YEARS[growthYearIdx] ?? YEARS[0];

  return (
    <div className="relative z-10 pointer-events-none">
      {/* ================================================================= */}
      {/* 1. IMMERSIVE 3-LAYER PARALLAX HERO SECTION                        */}
      {/* ================================================================= */}
      <section
        id="hero"
        ref={(el) => {
          heroRef.current = el;
          beatRefs.current[HERO_BEAT.id] = el;
        }}
        data-beat-id={HERO_BEAT.id}
        className="relative min-h-[100svh] flex items-center px-4 sm:px-8 pt-24 pb-16 overflow-hidden"
      >
        {/* Layer 1 (0.15x): Slow Atmospheric Mist & Topographic Contour Horizon */}
        <motion.div
          style={{ y: bgParallaxY }}
          aria-hidden="true"
          className="hidden md:block absolute -top-20 right-[-8%] w-[560px] h-[560px] rounded-full bg-radial from-[#C8DDD2]/42 via-[#E5EFE7]/16 to-transparent blur-3xl pointer-events-none"
        />
        <motion.svg
          style={{ y: bgParallaxY }}
          aria-hidden="true"
          viewBox="0 0 600 220"
          className="hidden md:block absolute bottom-0 right-0 w-[520px] h-[190px] text-[#1B4332]/[0.11] pointer-events-none"
        >
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            d="M40 210 Q180 155 310 175 T590 110"
          />
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 6"
            d="M110 215 Q240 130 370 152 T600 72"
          />
          <text
            x="458"
            y="186"
            fill="currentColor"
            fontSize="10"
            fontFamily="monospace"
            letterSpacing="2"
          >
            SLOPE -7% · 500M²
          </text>
        </motion.svg>

        {/* Layer 2 (0.35x): Midground Botanical Silhouettes (corner framing, 3D stays open) */}
        <motion.svg
          style={{ y: midParallaxY }}
          aria-hidden="true"
          viewBox="0 0 260 260"
          className="hidden lg:block absolute bottom-10 left-[-42px] w-64 h-64 text-[#1B4332]/[0.075] pointer-events-none"
        >
          <path
            fill="currentColor"
            d="M40 240 C55 155, 110 95, 225 45 C185 130, 130 190, 40 240 Z M25 180 C65 125, 105 90, 165 68 C115 118, 72 152, 25 180 Z"
          />
        </motion.svg>
        <motion.svg
          style={{ y: midParallaxY }}
          aria-hidden="true"
          viewBox="0 0 180 180"
          className="hidden xl:block absolute top-24 right-8 w-36 h-36 text-[#2D6A4F]/[0.065] pointer-events-none"
        >
          <path
            fill="currentColor"
            d="M150 20 C110 42, 74 78, 42 140 C98 118, 132 82, 150 20 Z"
          />
        </motion.svg>

        {/* Layer 3 (0.55x): Fast Foreground Editorial Lockup with Staggered Reveal */}
        <div className="mx-auto w-full max-w-7xl">
          <motion.div
            style={{ y: fgParallaxY, opacity: heroOpacity }}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto max-w-lg p-6 sm:p-8 rounded-3xl bg-[#FAF8F2]/88 backdrop-blur-md border border-[#1B4332]/12 shadow-[0_24px_60px_-18px_rgba(22,36,27,0.16)]"
          >
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2D6A4F]"
            >
              500 M² TROPICAL PERMACULTURE · ZONA 0–5
            </motion.p>
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#16241B] mt-3 leading-[1.08]"
            >
              Bumi Humus
            </motion.h1>
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 text-base sm:text-lg font-medium text-[#2D6A4F] leading-snug"
            >
              Ekosistem Kebun yang Saling Menghidupi
            </motion.p>
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 text-sm leading-relaxed text-[#4F6356]"
            >
              Arsitektur lanskap pekarangan terpadu yang menghubungkan pemanenan air hujan, vermikultur kascing, akuakultur, dan 20 zona tanaman produktif dalam satu siklus tertutup.
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={() => onEnter3DFocus()}
                className="btn-micro inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FAF8F2] text-xs sm:text-sm font-semibold shadow-md cursor-pointer"
              >
                <Box className="w-4 h-4 text-[#C8E972]" />
                <span>Masuk Fokus 3D</span>
              </button>
              <button
                type="button"
                onClick={() => onScrollToSection('explore')}
                className="btn-micro inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#FFFDF9] hover:bg-[#EEF2EC] border border-[#1B4332]/18 text-[#16241B] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <span>Jelajahi Cerita</span>
                <ArrowDown className="w-4 h-4 text-[#2D6A4F]" />
              </button>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 pt-4 border-t border-[#1B4332]/10 grid grid-cols-3 gap-3 text-left"
            >
              <div>
                <p className="font-mono-tabular text-base font-semibold text-[#16241B]">
                  20
                </p>
                <p className="text-[11px] text-[#4F6356]">Elemen Zona</p>
              </div>
              <div>
                <p className="font-mono-tabular text-base font-semibold text-[#16241B]">
                  41
                </p>
                <p className="text-[11px] text-[#4F6356]">Aliran Siklus</p>
              </div>
              <div>
                <p className="font-mono-tabular text-base font-semibold text-[#16241B]">
                  18
                </p>
                <p className="text-[11px] text-[#4F6356]">Spesies 3D</p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Minimal Scroll Prompt */}
        <motion.div
          style={{ opacity: heroOpacity }}
          className="hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF8F2]/80 border border-[#1B4332]/12 text-[11px] font-medium text-[#4F6356] backdrop-blur-sm"
        >
          <span>Scroll untuk menelusuri narasi ekosistem</span>
          <ArrowDown className="w-3.5 h-3.5 text-[#1B4332]" />
        </motion.div>
      </section>

      {/* ================================================================= */}
      {/* 2. SECTION A — EXPLORE THE ECOSYSTEM (PINNED SCROLLYTELLING)      */}
      {/* ================================================================= */}
      <section
        id="explore"
        className="relative px-4 sm:px-8 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-10 lg:space-y-[32vh]">
            {/* Sticky Chapter Intro */}
            <div className="lg:sticky lg:top-24 pointer-events-auto p-5 rounded-2xl bg-[#FAF8F2]/90 backdrop-blur-md border border-[#1B4332]/12 shadow-sm">
              <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2D6A4F]">
                Section A · Explore the Ecosystem
              </p>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#16241B] mt-1">
                Menjelajah Zonasi Lahan 0 hingga 5
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#4F6356] leading-relaxed">
                Setiap elemen ditempatkan menurut frekuensi kunjungan dan kontur kemiringan lahan agar kerja perawatan tetap ringan.
              </p>
            </div>

            {EXPLORE_BEATS.map((beat) => {
              const isActive = activeBeatId === beat.id;
              return (
                <article
                  key={beat.id}
                  ref={registerBeat(beat.id)}
                  data-beat-id={beat.id}
                  className={`pointer-events-auto nature-card rounded-2xl p-6 transition-all duration-300 ${
                    isActive
                      ? 'border-[#1B4332]/35 ring-1 ring-[#1B4332]/15 bg-[#FFFDF9]/96'
                      : 'bg-[#FFFDF9]/88 opacity-90'
                  }`}
                >
                  <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2D6A4F]">
                    {beat.eyebrow}
                  </p>
                  <h3 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#16241B] mt-2 leading-snug">
                    {beat.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-[#4F6356] leading-relaxed">
                    {beat.summary}
                  </p>

                  <ul className="mt-4 space-y-1.5 border-t border-[#1B4332]/10 pt-3">
                    {beat.metrics.map((m) => (
                      <li
                        key={m}
                        className="text-xs font-medium text-[#16241B] flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2D6A4F] shrink-0" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEnter3DFocus(beat.focusId)}
                      className="btn-micro inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FAF8F2] text-xs font-semibold cursor-pointer"
                    >
                      <Box className="w-3.5 h-3.5 text-[#C8E972]" />
                      <span>Fokus Zona di 3D</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenPlant3D(beat.focusId)}
                      className="btn-micro inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF2EC] hover:bg-[#DDE5DC] text-[#16241B] text-xs font-semibold cursor-pointer"
                    >
                      <Sprout className="w-3.5 h-3.5 text-[#2D6A4F]" />
                      <span>Model Tanaman 3D</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right side remains open for the sticky 3D garden viewport */}
          <div className="hidden lg:block lg:col-span-7" aria-hidden="true" />
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. SECTION B — UNDERSTANDING THE CONNECTION                       */}
      {/* ================================================================= */}
      <section
        id="ecosystem"
        className="relative px-4 sm:px-8 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-10 lg:space-y-[30vh]">
            <div className="lg:sticky lg:top-24 pointer-events-auto p-5 rounded-2xl bg-[#16241B]/92 text-[#FAF8F2] backdrop-blur-md border border-white/10 shadow-lg">
              <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8E972]">
                Section B · Understanding the Connection
              </p>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold mt-1">
                41 Aliran yang Saling Menguatkan
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#DDE5DC] leading-relaxed">
                Keluaran satu elemen menjadi masukan elemen berikutnya—membentuk siklus air, nutrisi, pangan, dan keragaman hayati.
              </p>
              <button
                type="button"
                onClick={onOpenEcosystemNetwork}
                className="btn-micro mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8E972] hover:underline cursor-pointer"
              >
                <span>Buka Peta Jaringan Interaktif</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {CONNECTION_BEATS.map((beat) => {
              const isActive = activeBeatId === beat.id;
              const IconComp =
                beat.icon === 'water'
                  ? Droplets
                  : beat.icon === 'nutrient'
                    ? Recycle
                    : beat.icon === 'food'
                      ? Sprout
                      : Leaf;
              return (
                <article
                  key={beat.id}
                  ref={registerBeat(beat.id)}
                  data-beat-id={beat.id}
                  className={`pointer-events-auto nature-card rounded-2xl p-6 transition-all duration-300 ${
                    isActive
                      ? 'border-[#1B4332]/35 ring-1 ring-[#1B4332]/15 bg-[#FFFDF9]/96'
                      : 'bg-[#FFFDF9]/88 opacity-90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4F6356]">
                      {beat.step}
                    </span>
                    <IconComp
                      className="w-4.5 h-4.5"
                      style={{ color: beat.accentColor }}
                    />
                  </div>
                  <h3 className="font-serif-display text-xl font-semibold text-[#16241B] mt-2 leading-snug">
                    {beat.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#4F6356] leading-relaxed">
                    {beat.description}
                  </p>

                  {/* Interactive Chain Nodes */}
                  <div className="mt-4 pt-3 border-t border-[#1B4332]/10">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#4F6356] mb-2">
                      Rantai Elemen Terhubung (ketuk untuk fokus)
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {beat.nodes.map((nodeId, idx) => (
                        <React.Fragment key={nodeId}>
                          <button
                            type="button"
                            onClick={() => onEnter3DFocus(nodeId)}
                            className="btn-micro px-2.5 py-1 rounded-lg bg-[#EEF2EC] hover:bg-[#1B4332] hover:text-[#FAF8F2] text-xs font-semibold text-[#16241B] cursor-pointer"
                          >
                            {byId[nodeId]?.label ?? nodeId}
                          </button>
                          {idx < beat.nodes.length - 1 && (
                            <ArrowRight className="w-3 h-3 text-[#748E79] shrink-0" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="hidden lg:block lg:col-span-7" aria-hidden="true" />
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. SECTION C — A SUSTAINABLE FUTURE                               */}
      {/* ================================================================= */}
      <section
        id="sustainability"
        ref={registerBeat(FUTURE_BEAT.id)}
        data-beat-id={FUTURE_BEAT.id}
        className="relative px-4 sm:px-8 pt-16 pb-20"
      >
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-6 pointer-events-auto nature-card rounded-3xl p-6 sm:p-8 bg-[#FFFDF9]/96">
            <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2D6A4F]">
              Section C · A Sustainable Future
            </p>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#16241B] mt-1.5">
              Evolusi Ekosistem Tahun 0 hingga Tahun 5
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#4F6356] leading-relaxed">
              Pilih tahapan tahun untuk menyaksikan pertumbuhan tajuk pohon kanopi dan buah secara langsung pada model 3D kebun.
            </p>

            {/* Year Selector Buttons */}
            <div className="mt-5 grid grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#EEF2EC]">
              {YEARS.map((yr, idx) => {
                const active = growthYearIdx === idx;
                return (
                  <button
                    key={yr[0]}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onYearChange(idx)}
                    className={`btn-micro py-2 px-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      active
                        ? 'bg-[#1B4332] text-[#FAF8F2] shadow-sm'
                        : 'text-[#4F6356] hover:text-[#16241B]'
                    }`}
                  >
                    {yr[0]}
                  </button>
                );
              })}
            </div>

            {/* Active Year Details */}
            <div className="mt-4 p-4 rounded-2xl bg-[#FAF8F2] border border-[#1B4332]/10">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif-display text-lg font-semibold text-[#16241B]">
                  {activeYear[0]} — {activeYear[1]}
                </h3>
                <span className="font-mono-tabular text-[11px] font-semibold text-[#2D6A4F]">
                  Tajuk{' '}
                  {growthYearIdx === 0
                    ? '35%'
                    : growthYearIdx === 1
                      ? '60%'
                      : growthYearIdx === 2
                        ? '85%'
                        : '110%'}
                </span>
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-[#4F6356] leading-relaxed">
                {activeYear[2]}
              </p>
              <ul className="mt-3 space-y-1 border-t border-[#1B4332]/10 pt-2.5">
                {activeYear[3].map((note) => (
                  <li
                    key={note}
                    className="text-xs text-[#16241B] flex items-start gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2D6A4F] mt-1.5 shrink-0" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 6 Key Indicators */}
            <div className="mt-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4F6356] mb-2">
                6 Indikator Keberhasilan Lahan
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {INDICATORS.map((ind, idx) => (
                  <div
                    key={ind}
                    className="px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#1B4332]/10 text-xs text-[#16241B] flex items-start gap-2"
                  >
                    <span className="font-mono-tabular text-[11px] font-semibold text-[#2D6A4F]">
                      0{idx + 1}
                    </span>
                    <span className="leading-snug">{ind}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Closing CTAs */}
            <div className="mt-6 pt-5 border-t border-[#1B4332]/10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onEnter3DFocus()}
                className="btn-micro inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FAF8F2] text-xs sm:text-sm font-semibold shadow-md cursor-pointer"
              >
                <Box className="w-4 h-4 text-[#C8E972]" />
                <span>Masuk Eksplorasi 3D Penuh</span>
              </button>
              <button
                type="button"
                onClick={onOpenAgrowisata}
                className="btn-micro inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#EEF2EC] hover:bg-[#DDE5DC] text-[#16241B] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#2D6A4F]" />
                <span>Reservasi Agrowisata</span>
              </button>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-6" aria-hidden="true" />
        </div>

        {/* Minimal Footer */}
        <footer className="mx-auto max-w-7xl mt-16 pt-6 border-t border-[#1B4332]/15 pointer-events-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#4F6356] bg-[#FAF8F2]/80 backdrop-blur-sm px-5 py-4 rounded-2xl">
          <p className="font-medium text-[#16241B]">
            Bumi Humus — Ekosistem Permakultur &amp; Vermikultur 500 m²
          </p>
          <p>20 Zona Vegetasi · 41 Aliran Siklus · 18 Spesies Tanaman 3D</p>
        </footer>
      </section>
    </div>
  );
};
