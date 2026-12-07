import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  Box,
  ChevronDown,
  Compass,
  Menu,
  Sparkles,
  Sprout,
  Wrench,
  X,
} from 'lucide-react';
import { MenuMode } from '../data/lingkarHidupData';
import { PLANT_DATABASE } from '../data/plantDatabase';

export type NavSectionTarget = 'hero' | 'explore' | 'ecosystem' | 'sustainability';

interface NavbarProps {
  scrolled: boolean;
  interactive3D: boolean;
  activeMenu: MenuMode;
  activeSection: NavSectionTarget;
  onScrollToSection: (section: NavSectionTarget) => void;
  onOpenMenu: (mode: Exclude<MenuMode, 'jelajah'>) => void;
  onCloseDrawer: () => void;
  onOpenDatabase: () => void;
  onToggle3DFocus: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  scrolled,
  interactive3D,
  activeMenu,
  activeSection,
  onScrollToSection,
  onOpenMenu,
  onCloseDrawer,
  onOpenDatabase,
  onToggle3DFocus,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isCompact = scrolled || interactive3D || activeMenu !== 'jelajah';

  const handlePrimaryClick = (
    target: 'explore' | 'concept' | 'ecosystem' | 'sustainability'
  ) => {
    setMobileOpen(false);
    setMoreOpen(false);
    if (target === 'concept') {
      onOpenMenu('konsep');
      return;
    }
    if (interactive3D) {
      if (target === 'ecosystem') {
        onOpenMenu('kait');
        return;
      }
      if (target === 'sustainability') {
        onOpenMenu('lanjut');
        return;
      }
      onCloseDrawer();
      return;
    }
    onScrollToSection(target);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ${
        isCompact ? 'px-3 sm:px-6 pt-2.5' : 'px-4 sm:px-8 pt-4'
      }`}
    >
      <div
        className={`mx-auto max-w-7xl flex items-center justify-between gap-3 transition-all duration-300 ${
          isCompact
            ? 'h-14 px-4 sm:px-5 rounded-2xl glass-nature shadow-[0_12px_32px_-12px_rgba(22,36,27,0.14)]'
            : 'h-16 px-2 sm:px-4 rounded-2xl bg-transparent border border-transparent'
        }`}
      >
        {/* Left: Bumi Humus Brand Mark */}
        <button
          type="button"
          onClick={() => {
            setMoreOpen(false);
            setMobileOpen(false);
            if (interactive3D) {
              onToggle3DFocus();
            } else {
              onScrollToSection('hero');
            }
          }}
          className="btn-micro inline-flex items-center gap-2.5 text-left shrink-0 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-[#1B4332] text-[#FAF8F2] flex items-center justify-center shadow-sm">
            <Sprout className="w-4.5 h-4.5 text-[#C8E972]" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif-display text-base sm:text-lg font-semibold tracking-tight text-[#16241B] whitespace-nowrap">
              Bumi Humus
            </span>
            <span className="text-[10px] font-medium tracking-[0.14em] uppercase text-[#4F6356] whitespace-nowrap">
              Nature Tech Permaculture
            </span>
          </span>
        </button>

        {/* Center: Clean 4+More Navigation (Desktop) */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-1"
        >
          {(
            [
              {
                key: 'explore',
                label: 'Explore',
                active: !interactive3D && activeSection === 'explore' && activeMenu === 'jelajah',
              },
              {
                key: 'concept',
                label: 'Concept',
                active: activeMenu === 'konsep',
              },
              {
                key: 'ecosystem',
                label: 'Ecosystem',
                active:
                  activeMenu === 'kait' ||
                  (!interactive3D && activeSection === 'ecosystem' && activeMenu === 'jelajah'),
              },
              {
                key: 'sustainability',
                label: 'Sustainability',
                active:
                  activeMenu === 'lanjut' ||
                  (!interactive3D && activeSection === 'sustainability' && activeMenu === 'jelajah'),
              },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handlePrimaryClick(item.key)}
              className={`btn-micro px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                item.active
                  ? 'bg-[#1B4332] text-[#FAF8F2] shadow-xs'
                  : 'text-[#16241B]/85 hover:text-[#16241B] hover:bg-[#1B4332]/8'
              }`}
            >
              {item.label}
            </button>
          ))}

          {/* More Dropdown */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((v) => !v)}
              className={`btn-micro inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                moreOpen || activeMenu === 'agrowisata' || activeMenu === 'solusi'
                  ? 'bg-[#1B4332]/12 text-[#1B4332]'
                  : 'text-[#16241B]/85 hover:text-[#16241B] hover:bg-[#1B4332]/8'
              }`}
            >
              <span>More</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  moreOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 mt-2 w-64 p-2 rounded-2xl bg-[#FFFDF9] border border-[#1B4332]/14 shadow-2xl z-40"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onOpenMenu('agrowisata');
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#EEF2EC] transition-colors flex items-start gap-2.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#1B4332] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-[#16241B]">
                        Agrowisata &amp; Kunjungan
                      </p>
                      <p className="text-[11px] text-[#4F6356] leading-snug">
                        Paket edukasi &amp; reservasi tur kebun
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onOpenMenu('solusi');
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#EEF2EC] transition-colors flex items-start gap-2.5 cursor-pointer"
                  >
                    <Wrench className="w-4 h-4 text-[#B4582F] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-[#16241B]">
                        Analisis &amp; Solusi
                      </p>
                      <p className="text-[11px] text-[#4F6356] leading-snug">
                        Audit kelemahan lahan &amp; mitigasi
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onOpenDatabase();
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#EEF2EC] transition-colors flex items-start gap-2.5 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-[#2D6A4F] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-[#16241B]">
                        Database Tanaman ({PLANT_DATABASE.length})
                      </p>
                      <p className="text-[11px] text-[#4F6356] leading-snug">
                        Spesifikasi pH, hasil olahan &amp; model 3D
                      </p>
                    </div>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right: Primary 3D Focus Toggle + Mobile Menu Button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggle3DFocus}
            className={`btn-micro inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer shadow-xs ${
              interactive3D
                ? 'bg-[#FFFDF9] text-[#16241B] border border-[#1B4332]/20 hover:bg-[#EEF2EC]'
                : 'bg-[#1B4332] text-[#FAF8F2] hover:bg-[#2D6A4F]'
            }`}
          >
            {interactive3D ? (
              <>
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Cerita</span>
              </>
            ) : (
              <>
                <Box className="w-3.5 h-3.5 text-[#C8E972]" />
                <span>Fokus 3D</span>
              </>
            )}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl bg-[#FFFDF9]/90 border border-[#1B4332]/15 text-[#16241B] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Expandable Nav Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="md:hidden mt-2 mx-auto max-w-7xl rounded-2xl bg-[#FFFDF9]/96 backdrop-blur-md border border-[#1B4332]/14 shadow-2xl p-3 space-y-1"
          >
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handlePrimaryClick('explore')}
                className="px-3 py-2.5 rounded-xl bg-[#EEF2EC] text-left text-xs font-semibold text-[#16241B]"
              >
                Explore
              </button>
              <button
                type="button"
                onClick={() => handlePrimaryClick('concept')}
                className="px-3 py-2.5 rounded-xl bg-[#EEF2EC] text-left text-xs font-semibold text-[#16241B]"
              >
                Concept
              </button>
              <button
                type="button"
                onClick={() => handlePrimaryClick('ecosystem')}
                className="px-3 py-2.5 rounded-xl bg-[#EEF2EC] text-left text-xs font-semibold text-[#16241B]"
              >
                Ecosystem
              </button>
              <button
                type="button"
                onClick={() => handlePrimaryClick('sustainability')}
                className="px-3 py-2.5 rounded-xl bg-[#EEF2EC] text-left text-xs font-semibold text-[#16241B]"
              >
                Sustainability
              </button>
            </div>
            <div className="pt-2 border-t border-[#1B4332]/10 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenMenu('agrowisata');
                }}
                className="w-full px-3 py-2 rounded-xl hover:bg-[#EEF2EC] text-left text-xs font-semibold text-[#16241B] flex items-center gap-2"
              >
                <Compass className="w-3.5 h-3.5 text-[#1B4332]" />
                <span>Agrowisata &amp; Reservasi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenMenu('solusi');
                }}
                className="w-full px-3 py-2 rounded-xl hover:bg-[#EEF2EC] text-left text-xs font-semibold text-[#16241B] flex items-center gap-2"
              >
                <Wrench className="w-3.5 h-3.5 text-[#B4582F]" />
                <span>Analisis &amp; Solusi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenDatabase();
                }}
                className="w-full px-3 py-2 rounded-xl hover:bg-[#EEF2EC] text-left text-xs font-semibold text-[#16241B] flex items-center gap-2"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#2D6A4F]" />
                <span>Database Tanaman ({PLANT_DATABASE.length})</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
