import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Sprout, X } from 'lucide-react';
import {
  FLOWS,
  FRUIT_PACKAGES,
  LingkarElement,
  PRINCIPLES,
} from '../data/lingkarHidupData';
import { getPlantsForElement } from '../data/plantDatabase';

interface ElementDetailCardProps {
  element: LingkarElement | null;
  byId: Record<string, LingkarElement>;
  fruitPkgId: string;
  onFruitPkgChange: (pkgId: string) => void;
  onSelectElement: (id: string) => void;
  onOpenPlant3D: (id: string) => void;
  onClose: () => void;
}

export const ElementDetailCard: React.FC<ElementDetailCardProps> = ({
  element,
  byId,
  fruitPkgId,
  onFruitPkgChange,
  onSelectElement,
  onOpenPlant3D,
  onClose,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const activeFruitPkg =
    FRUIT_PACKAGES.find((p) => p.id === fruitPkgId) ?? FRUIT_PACKAGES[0];

  const incomingFlows = element
    ? FLOWS.filter((f) => f.to === element.id)
    : [];
  const outgoingFlows = element
    ? FLOWS.filter((f) => f.from === element.id)
    : [];

  return (
    <AnimatePresence>
      {element && (
        <motion.aside
          key={element.id}
          aria-live="polite"
          initial={prefersReducedMotion ? false : { opacity: 0, x: 24, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, x: 24, scale: 0.98 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="fixed z-20 right-4 top-20 w-[min(352px,calc(100vw-32px))] max-h-[calc(100vh-180px)] overflow-y-auto p-5 rounded-2xl bg-[#FFFDF9]/96 backdrop-blur-md border border-[#1B4332]/14 shadow-2xl max-[700px]:left-4 max-[700px]:top-auto max-[700px]:bottom-24 max-[700px]:w-auto max-[700px]:max-h-[46vh]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2D6A4F]">
              Zona {element.zona} · {element.label}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail elemen"
              className="btn-micro p-1.5 rounded-xl bg-[#EEF2EC] hover:bg-[#DDE5DC] text-[#16241B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h2 className="font-serif-display text-2xl font-semibold text-[#16241B] mt-2 leading-tight">
            {element.name}
          </h2>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#4F6356]">
            {element.description}
          </p>

          {/* Interactive Fruit Package Switcher */}
          {element.id === 'buah' && (
            <div className="mt-4 p-3.5 rounded-xl bg-[#FAF8F2] border border-[#1B4332]/10">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#B4582F]">
                Pilih Paket Buah
              </p>
              <div className="mt-2 space-y-1.5">
                {FRUIT_PACKAGES.map((pkg) => {
                  const chosen = pkg.id === fruitPkgId;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => onFruitPkgChange(pkg.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer ${
                        chosen
                          ? 'bg-[#EEF2EC] border-[#1B4332] font-semibold text-[#16241B]'
                          : 'bg-[#FFFDF9] border-[#1B4332]/10 text-[#4F6356] hover:bg-[#EEF2EC]/50'
                      }`}
                    >
                      <span className="block">{pkg.name}</span>
                      <span className="block text-[11px] text-[#2D6A4F]">
                        {pkg.fruits}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11px] text-[#4F6356] leading-snug">
                {activeFruitPkg.note}
              </p>
            </div>
          )}

          {/* Plantable Options Summary */}
          {(() => {
            const opts = getPlantsForElement(element.id);
            return (
              <div className="mt-4 p-3.5 rounded-xl bg-[#FAF8F2] border border-[#1B4332]/10">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#2D6A4F]">
                  Opsi Tanaman &amp; Olahan ({opts.length})
                </p>
                <p className="mt-1 text-xs text-[#16241B] font-medium leading-snug">
                  {opts.map((o) => o.name).join(' · ')}
                </p>
                <p className="mt-1 text-[11px] text-[#4F6356] leading-snug">
                  Olahan: {opts[0]?.processedOptions.map((p) => p.title).join(', ')}
                </p>
              </div>
            );
          })()}

          {/* Open 3D Botanical Studio */}
          <button
            type="button"
            onClick={() => onOpenPlant3D(element.id)}
            className="btn-micro mt-3.5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FAF8F2] text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Sprout className="w-4 h-4 text-[#C8E972]" />
            <span>Model 3D &amp; Properti Tanaman</span>
          </button>

          {/* Ecological Flows & Principles */}
          <div className="mt-4 pt-4 border-t border-[#1B4332]/10 space-y-3.5">
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2D6A4F]">
                Menerima dari
              </h3>
              {incomingFlows.length === 0 ? (
                <p className="mt-1 text-xs text-[#4F6356]">Sumber alami (hujan &amp; surya).</p>
              ) : (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {incomingFlows.map((f, i) => (
                    <button
                      key={`${f.from}-${i}`}
                      type="button"
                      onClick={() => onSelectElement(f.from)}
                      className="text-left px-2.5 py-1 rounded-lg bg-[#EEF2EC] hover:bg-[#DDE5DC] text-xs text-[#16241B] transition-colors cursor-pointer"
                    >
                      <span className="font-semibold">
                        {byId[f.from]?.name}
                      </span>
                      : {f.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#B4582F]">
                Memberi ke
              </h3>
              {outgoingFlows.length === 0 ? (
                <p className="mt-1 text-xs text-[#4F6356]">
                  Menjaga keseimbangan ekosistem lahan.
                </p>
              ) : (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {outgoingFlows.map((f, i) => (
                    <button
                      key={`${f.to}-${i}`}
                      type="button"
                      onClick={() => onSelectElement(f.to)}
                      className="text-left px-2.5 py-1 rounded-lg bg-[#B4582F]/10 hover:bg-[#B4582F]/18 text-xs text-[#16241B] transition-colors cursor-pointer"
                    >
                      <span className="font-semibold">{byId[f.to]?.name}</span>:{' '}
                      {f.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2D6A4F]">
                Prinsip Permakultur
              </h3>
              <ul className="mt-1 pl-4 list-disc space-y-0.5 text-xs text-[#4F6356]">
                {element.principles.map((pIdx) => (
                  <li key={pIdx}>{PRINCIPLES[pIdx - 1]}</li>
                ))}
              </ul>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
