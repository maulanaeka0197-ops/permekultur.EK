import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { ELEMENTS, FLOWS } from '../data/lingkarHidupData';

interface ObjectLibraryDrawerProps {
  open: boolean;
  selectedId: string | null;
  onSelectElement: (id: string) => void;
  onHoverElement: (id: string | null) => void;
  onClose: () => void;
}

type ZoneFilter = 'all' | '0' | '1' | '2' | '3' | '4-5';

export const ObjectLibraryDrawer: React.FC<ObjectLibraryDrawerProps> = ({
  open,
  selectedId,
  onSelectElement,
  onHoverElement,
  onClose,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>('all');

  const flowCountMap = useMemo(() => {
    const counts: Record<string, number> = {};
    ELEMENTS.forEach((e) => {
      counts[e.id] = FLOWS.filter(
        (f) => f.from === e.id || f.to === e.id
      ).length;
    });
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ELEMENTS.filter((el) => {
      const zStr = String(el.zona);
      const matchesZone =
        zoneFilter === 'all'
          ? true
          : zoneFilter === '4-5'
            ? zStr.includes('4') || zStr.includes('5')
            : zStr.includes(zoneFilter);
      if (!matchesZone) return false;
      if (!q) return true;
      return (
        el.name.toLowerCase().includes(q) ||
        el.label.toLowerCase().includes(q) ||
        el.specimen.plantTitle.toLowerCase().includes(q) ||
        el.description.toLowerCase().includes(q)
      );
    });
  }, [query, zoneFilter]);

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={prefersReducedMotion ? false : { opacity: 0, x: -24, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, x: -20, scale: 0.98 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Object Library"
          className="fixed left-4 top-20 bottom-24 z-20 w-[min(340px,calc(100vw-32px))] rounded-2xl bg-[#FFFDF9]/96 backdrop-blur-md border border-[#1B4332]/14 shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="px-4 py-3.5 border-b border-[#1B4332]/10 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#2D6A4F]">
                Object Library
              </p>
              <h2 className="font-serif-display text-lg font-semibold text-[#16241B]">
                20 Elemen Kebun
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Object Library"
              className="p-1.5 rounded-xl bg-[#EEF2EC] hover:bg-[#DDE5DC] text-[#16241B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search & Zone Filter */}
          <div className="p-3 border-b border-[#1B4332]/10 space-y-2.5 bg-[#FAF8F2]/60">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#1B4332]/12">
              <Search className="w-3.5 h-3.5 text-[#4F6356] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari zona, sayur, kolam, bambu..."
                className="w-full bg-transparent text-xs text-[#16241B] placeholder:text-[#748E79] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-[#4F6356] hover:text-[#16241B] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {(
                [
                  ['all', 'Semua'],
                  ['0', 'Zona 0'],
                  ['1', 'Zona 1'],
                  ['2', 'Zona 2'],
                  ['3', 'Zona 3'],
                  ['4-5', 'Zona 4–5'],
                ] as [ZoneFilter, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setZoneFilter(key)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    zoneFilter === key
                      ? 'bg-[#1B4332] text-[#FAF8F2]'
                      : 'bg-[#EEF2EC] text-[#4F6356] hover:text-[#16241B]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Element Rows */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
            {filtered.length === 0 ? (
              <p className="text-xs text-[#4F6356] text-center py-8">
                Tidak ada elemen yang cocok dengan pencarian Anda.
              </p>
            ) : (
              filtered.map((el) => {
                const active = selectedId === el.id;
                return (
                  <button
                    key={el.id}
                    type="button"
                    onMouseEnter={() => onHoverElement(el.id)}
                    onMouseLeave={() => onHoverElement(null)}
                    onClick={() => onSelectElement(el.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer group ${
                      active
                        ? 'bg-[#1B4332] text-[#FAF8F2] border-[#1B4332] shadow-md'
                        : 'bg-[#FFFDF9] hover:bg-[#EEF2EC]/70 text-[#16241B] border-[#1B4332]/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono-tabular text-[10px] uppercase tracking-[0.12em] opacity-75">
                          Zona {el.zona} · {flowCountMap[el.id] ?? 0} aliran
                        </p>
                        <p className="text-xs font-semibold mt-0.5">
                          {el.name}
                        </p>
                        <p className="text-[11px] opacity-80 mt-0.5 line-clamp-1">
                          {el.specimen.plantTitle}
                        </p>
                      </div>
                      <ArrowUpRight
                        className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          active ? 'text-[#C8E972]' : 'text-[#2D6A4F]'
                        }`}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
