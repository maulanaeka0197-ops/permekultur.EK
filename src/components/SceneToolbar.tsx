import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CloudRain,
  Compass,
  Droplets,
  Layers,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sun,
  SunMedium,
  Tag,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FlowKind, SeasonMode } from '../data/lingkarHidupData';

interface SceneToolbarProps {
  autoRotate: boolean;
  libraryOpen: boolean;
  season: SeasonMode;
  mistActive: boolean;
  tourRunning: boolean;
  showAllLabels: boolean;
  activeFlows: Record<FlowKind, boolean>;
  onTopView: () => void;
  onToggleOrbit: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onToggleLibrary: () => void;
  onSeasonChange: (season: SeasonMode) => void;
  onToggleMist: () => void;
  onToggleTour: () => void;
  onToggleLabels: () => void;
  onToggleFlow: (kind: FlowKind) => void;
}

export const SceneToolbar: React.FC<SceneToolbarProps> = ({
  autoRotate,
  libraryOpen,
  season,
  mistActive,
  tourRunning,
  showAllLabels,
  activeFlows,
  onTopView,
  onToggleOrbit,
  onZoomIn,
  onZoomOut,
  onResetView,
  onToggleLibrary,
  onSeasonChange,
  onToggleMist,
  onToggleTour,
  onToggleLabels,
  onToggleFlow,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  return (
    <div className="fixed left-4 right-4 bottom-5 z-20 pointer-events-none flex flex-col items-center">
      <div className="relative pointer-events-auto" ref={moreRef}>
        {/* More Popover (Musim, Irigasi Kabut, Tur Otomatis, Label 3D, Aliran) */}
        <AnimatePresence>
          {moreOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-full right-0 mb-3 w-[min(320px,calc(100vw-32px))] p-3.5 rounded-2xl bg-[#FFFDF9] border border-[#1B4332]/15 shadow-2xl space-y-3"
            >
              {/* Season Switcher */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#4F6356] mb-1.5">
                  Musim &amp; Atmosfer
                </p>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EEF2EC]">
                  {(
                    [
                      ['pagi', 'Sejuk', Sun],
                      ['hujan', 'Hujan', CloudRain],
                      ['kemarau', 'Kemarau', SunMedium],
                    ] as const
                  ).map(([key, label, Icon]) => {
                    const active = season === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onSeasonChange(key)}
                        className={`btn-micro inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                          active
                            ? 'bg-[#FFFDF9] text-[#16241B] shadow-xs'
                            : 'text-[#4F6356] hover:text-[#16241B]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Flow Layers */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#4F6356] mb-1.5">
                  Lapisan Aliran 3D
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['air', 'Air', 'var(--flow-air)'],
                      ['org', 'Nutrisi', 'var(--flow-org)'],
                      ['food', 'Panen', 'var(--flow-food)'],
                    ] as [FlowKind, string, string][]
                  ).map(([kind, label, color]) => {
                    const active = activeFlows[kind];
                    return (
                      <button
                        key={kind}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onToggleFlow(kind)}
                        className={`btn-micro inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                          active
                            ? 'bg-[#FFFDF9] border-[#1B4332]/25 text-[#16241B] shadow-xs'
                            : 'bg-[#EEF2EC]/60 border-transparent text-[#4F6356]'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: color }}
                        />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Scene Toggles: Misting, Auto Tour, Labels */}
              <div className="pt-2 border-t border-[#1B4332]/10 space-y-1.5">
                <button
                  type="button"
                  aria-pressed={mistActive}
                  onClick={onToggleMist}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    mistActive
                      ? 'bg-[#286380] text-white'
                      : 'bg-[#EEF2EC] text-[#16241B] hover:bg-[#DDE5DC]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Droplets className="w-3.5 h-3.5" />
                    <span>Irigasi Kabut</span>
                  </span>
                  <span className="font-mono-tabular text-[11px] opacity-85">
                    {mistActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={tourRunning}
                  onClick={() => {
                    onToggleTour();
                    setMoreOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    tourRunning
                      ? 'bg-[#B4582F] text-white'
                      : 'bg-[#EEF2EC] text-[#16241B] hover:bg-[#DDE5DC]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {tourRunning ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    <span>Tur Otomatis</span>
                  </span>
                  <span className="font-mono-tabular text-[11px] opacity-85">
                    {tourRunning ? 'Berjalan' : 'Mulai'}
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={showAllLabels}
                  onClick={onToggleLabels}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    showAllLabels
                      ? 'bg-[#1B4332] text-[#FAF8F2]'
                      : 'bg-[#EEF2EC] text-[#16241B] hover:bg-[#DDE5DC]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Mode Label 3D</span>
                  </span>
                  <span className="font-mono-tabular text-[11px] opacity-85">
                    {showAllLabels ? 'Semua' : 'Hover'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Compact Floating Toolbar */}
        <nav
          aria-label="Kontrol kamera 3D"
          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-2xl glass-nature shadow-[0_14px_38px_-12px_rgba(22,36,27,0.20)] max-w-[calc(100vw-24px)] overflow-x-auto"
        >
          <button
            type="button"
            onClick={onTopView}
            className="btn-micro inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold text-[#16241B] hover:bg-[#FFFDF9] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-[#1B4332]" />
            <span className="hidden sm:inline">Top View</span>
            <span className="sm:hidden">Atas</span>
          </button>

          <button
            type="button"
            aria-pressed={autoRotate}
            onClick={onToggleOrbit}
            className={`btn-micro inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              autoRotate
                ? 'bg-[#1B4332] text-[#FAF8F2] shadow-xs'
                : 'text-[#16241B] hover:bg-[#FFFDF9]'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Orbit</span>
          </button>

          <div className="w-px h-4 bg-[#1B4332]/15 mx-0.5 shrink-0" />

          <button
            type="button"
            aria-label="Zoom In"
            title="Zoom In"
            onClick={onZoomIn}
            className="btn-micro p-1.5 sm:px-2 rounded-xl text-[#16241B] hover:bg-[#FFFDF9] shrink-0 cursor-pointer inline-flex items-center gap-1 text-xs font-semibold"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Zoom In</span>
          </button>

          <button
            type="button"
            aria-label="Zoom Out"
            title="Zoom Out"
            onClick={onZoomOut}
            className="btn-micro p-1.5 sm:px-2 rounded-xl text-[#16241B] hover:bg-[#FFFDF9] shrink-0 cursor-pointer inline-flex items-center gap-1 text-xs font-semibold"
          >
            <ZoomOut className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Zoom Out</span>
          </button>

          <button
            type="button"
            onClick={onResetView}
            className="btn-micro inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold text-[#16241B] hover:bg-[#FFFDF9] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#1B4332]" />
            <span className="hidden sm:inline">Reset View</span>
            <span className="sm:hidden">Reset</span>
          </button>

          <div className="w-px h-4 bg-[#1B4332]/15 mx-0.5 shrink-0" />

          <button
            type="button"
            aria-expanded={libraryOpen}
            onClick={onToggleLibrary}
            className={`btn-micro inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              libraryOpen
                ? 'bg-[#1B4332] text-[#FAF8F2] shadow-xs'
                : 'bg-[#FFFDF9]/85 text-[#16241B] hover:bg-[#FFFDF9]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Object Library</span>
            <span className="sm:hidden">Objek</span>
          </button>

          <button
            type="button"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((v) => !v)}
            className={`btn-micro inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              moreOpen
                ? 'bg-[#1B4332]/15 text-[#1B4332]'
                : 'text-[#16241B] hover:bg-[#FFFDF9]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>More</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
