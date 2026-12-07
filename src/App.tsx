import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence } from 'motion/react';
import {
  BookDrawerHandle,
  EducationBookDrawer,
} from './components/EducationBookDrawer';
import { ElementDetailCard } from './components/ElementDetailCard';
import { GardenAtmosphereLayer } from './components/GardenAtmosphereLayer';
import {
  LingkarCanvasHandle,
  LingkarHidupCanvas3D,
} from './components/LingkarHidupCanvas3D';
import { Navbar, NavSectionTarget } from './components/Navbar';
import { ObjectLibraryDrawer } from './components/ObjectLibraryDrawer';
import { SceneToolbar } from './components/SceneToolbar';
import {
  HERO_BEAT,
  StoryBeatSpec,
  StorySections,
} from './components/StorySections';
import {
  ELEMENTS,
  FLOWS,
  FlowKind,
  FRUIT_PACKAGES,
  LingkarElement,
  MenuMode,
  SeasonMode,
} from './data/lingkarHidupData';

const Plant3DViewerModal = lazy(() =>
  import('./components/Plant3DViewerModal').then((m) => ({
    default: m.Plant3DViewerModal,
  }))
);

const TOUR_STOPS: Record<'konsep' | 'kait' | 'solusi' | 'lanjut', string[]> = {
  konsep: ['home', 'rumah', 'kolam', 'kompos', 'top'],
  kait: ['kompos', 'maggot', 'ayam', 'bedeng'],
  solusi: ['tandon', 'kanopi', 'bambu', 'ayam', 'kolam', 'saring'],
  lanjut: ['pohon', 'buah', 'kanopi', 'home'],
};

type ViewMode = 'story' | 'focus3d';

export default function App() {
  const canvasRef = useRef<LingkarCanvasHandle | null>(null);
  const drawerHandleRef = useRef<BookDrawerHandle | null>(null);
  const drawerElementRef = useRef<HTMLElement | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('story');
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [activeBeatId, setActiveBeatId] = useState<string>(HERO_BEAT.id);
  const [activeSection, setActiveSection] = useState<NavSectionTarget>('hero');
  const [storyHighlightIds, setStoryHighlightIds] = useState<string[]>([]);

  const [menuMode, setMenuMode] = useState<MenuMode>('jelajah');
  const [season, setSeason] = useState<SeasonMode>('pagi');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState<boolean>(false);
  const [showAllLabels, setShowAllLabels] = useState<boolean>(false);
  const [mistOverride, setMistOverride] = useState<boolean | null>(null);

  const [modalElementId, setModalElementId] = useState<string | null>(null);
  const [modalCatalogInitial, setModalCatalogInitial] = useState<boolean>(false);
  const [activeFlows, setActiveFlows] = useState<Record<FlowKind, boolean>>({
    air: true,
    org: true,
    food: false,
  });
  const [fruitPkgId, setFruitPkgId] = useState<string>(FRUIT_PACKAGES[0].id);
  const [growthYearIdx, setGrowthYearIdx] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [posLinked, setPosLinked] = useState<boolean>(false);

  // Automated tour state
  const [tourRunning, setTourRunning] = useState<boolean>(false);
  const [tourProgress, setTourProgress] = useState<number>(0);
  const tourTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.dataset.season = season;
  }, [season]);

  // Track window scroll for sticky header state
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll in 3D Focus, Drawer, or Plant 3D Modal
  const drawerOpen = menuMode !== 'jelajah';
  useEffect(() => {
    const shouldLock = viewMode === 'focus3d' || drawerOpen || !!modalElementId;
    document.body.style.overflow = shouldLock ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [viewMode, drawerOpen, modalElementId]);

  const byId = useMemo(
    () => Object.fromEntries(ELEMENTS.map((e) => [e.id, e])),
    []
  );

  const selectedElement: LingkarElement | null = selectedId
    ? (byId[selectedId] ?? null)
    : null;
  const modalElement: LingkarElement | null = modalElementId
    ? (byId[modalElementId] ?? null)
    : null;
  const activeFruitPkg =
    FRUIT_PACKAGES.find((p) => p.id === fruitPkgId) ?? FRUIT_PACKAGES[0];

  const isMistActive = mistOverride ?? menuMode === 'solusi';
  const hudInert = drawerOpen || !!modalElement;

  const stopTour = useCallback(() => {
    if (tourTimerRef.current !== null) {
      window.clearTimeout(tourTimerRef.current);
      tourTimerRef.current = null;
    }
    setTourRunning(false);
    setTourProgress(0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (modalElementId) {
        setModalElementId(null);
      } else if (menuMode !== 'jelajah') {
        setMenuMode('jelajah');
        setPosLinked(false);
        if (viewMode === 'focus3d') {
          canvasRef.current?.flyHome();
        }
      } else if (libraryOpen) {
        setLibraryOpen(false);
      } else if (selectedId) {
        setSelectedId(null);
        canvasRef.current?.flyHome();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalElementId, libraryOpen, menuMode, selectedId, viewMode]);

  useEffect(() => {
    return () => {
      if (tourTimerRef.current !== null) {
        window.clearTimeout(tourTimerRef.current);
      }
    };
  }, []);

  const handleSelectElement = useCallback((id: string) => {
    setViewMode('focus3d');
    setSelectedId(id);
    canvasRef.current?.flyToElement(id);
  }, []);

  const handleNavigateMenu = useCallback((next: MenuMode) => {
    setMenuMode(next);
    setSelectedId(null);
    setLibraryOpen(false);
    if (next === 'jelajah') {
      setPosLinked(false);
      canvasRef.current?.flyHome();
      return;
    }
    if (next === 'agrowisata') {
      setPosLinked(false);
      canvasRef.current?.flyHome();
      return;
    }
    if (next === 'lanjut') {
      setGrowthYearIdx(0);
    }
    setPosLinked(true);
    canvasRef.current?.flyToPos(next, 0);
  }, []);

  const handleBookScrollProgress = useCallback(
    (menu: 'konsep' | 'kait' | 'solusi' | 'lanjut', progress: number) => {
      setPosLinked(true);
      canvasRef.current?.flyToPos(menu, progress);
    },
    []
  );

  const handleVisitStop = useCallback((stopKey: string) => {
    setPosLinked(false);
    canvasRef.current?.visitStop(stopKey);
  }, []);

  const handleEnter3DFocus = useCallback((focusId?: string) => {
    stopTour();
    setMenuMode('jelajah');
    setViewMode('focus3d');
    setStoryHighlightIds([]);
    setMistOverride(null);
    setActiveFlows({ air: true, org: true, food: false });
    if (focusId) {
      setSelectedId(focusId);
      window.setTimeout(() => {
        canvasRef.current?.flyToElement(focusId);
      }, 60);
    } else {
      setSelectedId(null);
      window.setTimeout(() => {
        canvasRef.current?.flyHome();
      }, 60);
    }
  }, [stopTour]);

  const handleExit3DFocus = useCallback(() => {
    stopTour();
    setMenuMode('jelajah');
    setSelectedId(null);
    setHoveredId(null);
    setLibraryOpen(false);
    setAutoRotate(false);
    setMistOverride(null);
    setViewMode('story');
    setActiveSection('hero');
    setActiveBeatId(HERO_BEAT.id);
    setStoryHighlightIds([]);
    setActiveFlows(HERO_BEAT.flows);
    canvasRef.current?.flyToPreset(HERO_BEAT.cameraPreset);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [stopTour]);

  const handleScrollToSection = useCallback((section: NavSectionTarget) => {
    setMenuMode('jelajah');
    setViewMode('story');
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleBeatEnter = useCallback(
    (beat: StoryBeatSpec) => {
      if (viewMode !== 'story' || drawerOpen || modalElementId) return;
      setActiveBeatId(beat.id);
      setActiveSection(beat.section);
      setStoryHighlightIds(beat.highlightedIds);
      setActiveFlows(beat.flows);
      setMistOverride(beat.mist ? true : null);
      canvasRef.current?.flyToPreset(beat.cameraPreset);
    },
    [viewMode, drawerOpen, modalElementId]
  );

  const toggleFlow = (kind: FlowKind) => {
    setActiveFlows((prev) => ({ ...prev, [kind]: !prev[kind] }));
  };

  const startOrStopTour = () => {
    if (tourRunning) {
      stopTour();
      return;
    }

    setViewMode('focus3d');
    setLibraryOpen(false);

    const actions: Array<() => void> = [];
    ['rumah', 'tandon', 'kolam', 'kompos', 'bedeng'].forEach((id) => {
      actions.push(() => {
        setMenuMode('jelajah');
        setPosLinked(false);
        setSelectedId(id);
        canvasRef.current?.flyToElement(id);
      });
    });

    (['konsep', 'kait', 'solusi', 'lanjut'] as const).forEach((m) => {
      const count = TOUR_STOPS[m].length;
      for (let i = 0; i < count; i++) {
        actions.push(() => {
          setSelectedId(null);
          setMenuMode(m);
          setPosLinked(true);
          const frac = count > 1 ? i / (count - 1) : 0;
          canvasRef.current?.flyToPos(m, frac);
          window.setTimeout(() => {
            drawerHandleRef.current?.scrollToFraction(frac);
            if (m === 'lanjut') setGrowthYearIdx(Math.min(3, i));
            if (m === 'kait') {
              drawerHandleRef.current?.setCycleStep(i === 0 ? null : i - 1);
            }
          }, 80);
        });
      }
    });

    actions.push(() => {
      setMenuMode('agrowisata');
      setPosLinked(false);
      canvasRef.current?.flyHome();
    });

    actions.push(() => {
      setMenuMode('jelajah');
      setPosLinked(false);
      setSelectedId(null);
      canvasRef.current?.flyHome();
    });

    setTourRunning(true);
    let idx = 0;
    const stepNext = () => {
      if (idx >= actions.length) {
        stopTour();
        return;
      }
      actions[idx]();
      setTourProgress(((idx + 1) / actions.length) * 100);
      idx += 1;
      tourTimerRef.current = window.setTimeout(
        stepNext,
        idx >= actions.length ? 1600 : 4000
      );
    };
    stepNext();
  };

  const storyOffset =
    viewMode === 'story' && !drawerOpen
      ? activeSection === 'hero'
        ? 'hero-stage'
        : 'right-stage'
      : 'none';

  const activeGrowthYear =
    menuMode === 'lanjut' ||
    (viewMode === 'story' && activeSection === 'sustainability')
      ? growthYearIdx
      : null;

  return (
    <div className="relative min-h-screen text-[var(--ink)] bg-[var(--bg-ivory)]">
      {/* ================================================================= */}
      {/* PERSISTENT FIXED 3D WORLD STAGE                                   */}
      {/* ================================================================= */}
      <div className="fixed inset-0 z-0">
        <LingkarHidupCanvas3D
          ref={canvasRef}
          selectedId={selectedId}
          externalHoveredId={hoveredId}
          highlightedIds={viewMode === 'story' ? storyHighlightIds : []}
          activeFlows={activeFlows}
          menuMode={menuMode}
          drawerOpen={drawerOpen}
          growthYearIdx={activeGrowthYear}
          fruitColor={activeFruitPkg.fruitColor}
          autoRotate={
            viewMode === 'story' && activeSection === 'hero'
              ? true
              : autoRotate
          }
          paused={!!modalElement}
          labelsInert={hudInert}
          interactive3D={viewMode === 'focus3d' && !drawerOpen && !modalElement}
          showAllLabels={viewMode === 'focus3d' && showAllLabels}
          storyOffset={storyOffset}
          drawerElementRef={drawerElementRef}
          posLinked={posLinked}
          mistOverride={mistOverride}
          onMistChange={(next) => setMistOverride(next)}
          onHoverElement={(id) => setHoveredId(id)}
          onSelectElement={(id) => {
            stopTour();
            if (menuMode !== 'jelajah') setMenuMode('jelajah');
            handleSelectElement(id);
          }}
          onDeselectElement={() => {
            setSelectedId(null);
          }}
          onSelectMenu={(m) => {
            stopTour();
            handleNavigateMenu(m);
          }}
          onUserInteract={() => {
            if (tourRunning) stopTour();
          }}
        />
      </div>

      {/* Subtle Weather Rays & Floating Organic Particles */}
      <GardenAtmosphereLayer
        menuMode={menuMode}
        season={season}
        paused={!!modalElement}
      />

      {/* ================================================================= */}
      {/* REDESIGNED TRANSPARENT -> COMPACT STICKY HEADER                   */}
      {/* ================================================================= */}
      <Navbar
        scrolled={scrolled}
        interactive3D={viewMode === 'focus3d'}
        activeMenu={menuMode}
        activeSection={activeSection}
        onScrollToSection={handleScrollToSection}
        onOpenMenu={(m) => {
          stopTour();
          handleNavigateMenu(m);
        }}
        onCloseDrawer={() => {
          stopTour();
          handleNavigateMenu('jelajah');
        }}
        onOpenDatabase={() => {
          setModalCatalogInitial(true);
          setModalElementId(selectedId ?? 'bedeng');
        }}
        onToggle3DFocus={() => {
          if (viewMode === 'focus3d') {
            handleExit3DFocus();
          } else {
            handleEnter3DFocus();
          }
        }}
      />

      {/* ================================================================= */}
      {/* STORY SCROLL MODE: PARALLAX HERO & PINNED SCROLLYTELLING          */}
      {/* ================================================================= */}
      {viewMode === 'story' && !drawerOpen && (
        <StorySections
          activeBeatId={activeBeatId}
          growthYearIdx={growthYearIdx}
          onBeatEnter={handleBeatEnter}
          onYearChange={(y) => setGrowthYearIdx(y)}
          onEnter3DFocus={handleEnter3DFocus}
          onOpenPlant3D={(id) => {
            setModalCatalogInitial(false);
            setModalElementId(id);
          }}
          onOpenAgrowisata={() => handleNavigateMenu('agrowisata')}
          onOpenEcosystemNetwork={() => handleNavigateMenu('kait')}
          onScrollToSection={handleScrollToSection}
        />
      )}

      {/* ================================================================= */}
      {/* INTERACTIVE 3D FOCUS MODE HUD                                     */}
      {/* ================================================================= */}
      {viewMode === 'focus3d' && !drawerOpen && !modalElement && (
        <>
          <ObjectLibraryDrawer
            open={libraryOpen}
            selectedId={selectedId}
            onHoverElement={(id) => setHoveredId(id)}
            onSelectElement={(id) => {
              stopTour();
              handleSelectElement(id);
            }}
            onClose={() => setLibraryOpen(false)}
          />

          <ElementDetailCard
            element={selectedElement}
            byId={byId}
            fruitPkgId={fruitPkgId}
            onFruitPkgChange={setFruitPkgId}
            onSelectElement={(id) => {
              stopTour();
              handleSelectElement(id);
            }}
            onOpenPlant3D={(id) => {
              setModalCatalogInitial(false);
              setModalElementId(id);
            }}
            onClose={() => {
              setSelectedId(null);
              canvasRef.current?.flyHome();
            }}
          />

          <SceneToolbar
            autoRotate={autoRotate}
            libraryOpen={libraryOpen}
            season={season}
            mistActive={isMistActive}
            tourRunning={tourRunning}
            showAllLabels={showAllLabels}
            activeFlows={activeFlows}
            onTopView={() => {
              stopTour();
              setSelectedId(null);
              canvasRef.current?.flyTop();
            }}
            onToggleOrbit={() => setAutoRotate((r) => !r)}
            onZoomIn={() => canvasRef.current?.zoomBy(0.84)}
            onZoomOut={() => canvasRef.current?.zoomBy(1.18)}
            onResetView={() => {
              stopTour();
              setSelectedId(null);
              canvasRef.current?.flyHome();
            }}
            onToggleLibrary={() => setLibraryOpen((v) => !v)}
            onSeasonChange={setSeason}
            onToggleMist={() => setMistOverride(!isMistActive)}
            onToggleTour={startOrStopTour}
            onToggleLabels={() => setShowAllLabels((v) => !v)}
            onToggleFlow={toggleFlow}
          />
        </>
      )}

      {/* ================================================================= */}
      {/* EDUCATIONAL BOOK / AGROWISATA DRAWER                              */}
      {/* ================================================================= */}
      <AnimatePresence>
        {menuMode !== 'jelajah' && (
          <div
            ref={(el) => {
              drawerElementRef.current =
                (el?.firstElementChild as HTMLElement | null) ?? null;
            }}
          >
            <EducationBookDrawer
              ref={drawerHandleRef}
              mode={menuMode}
              growthYearIdx={growthYearIdx}
              onYearChange={(y) => setGrowthYearIdx(y)}
              onNavigateMenu={handleNavigateMenu}
              onVisitStop={handleVisitStop}
              onOpenPlant3D={(id) => {
                setModalCatalogInitial(false);
                setSelectedId(id);
                setModalElementId(id);
              }}
              onScrollProgress={handleBookScrollProgress}
              onClose={() => handleNavigateMenu('jelajah')}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Tour Progress Bar */}
      {tourRunning && (
        <div
          className="fixed left-0 bottom-0 h-1 bg-[#1B4332] z-30 transition-[width] duration-300"
          style={{ width: `${tourProgress}%` }}
          aria-hidden="true"
        />
      )}

      {/* ================================================================= */}
      {/* LAZY 3D BOTANICAL SPECIMEN & DATABASE MODAL                       */}
      {/* ================================================================= */}
      <Suspense fallback={null}>
        <AnimatePresence>
          {modalElement && (
            <Plant3DViewerModal
              key="plant-3d-modal"
              element={modalElement}
              elements={ELEMENTS}
              flows={FLOWS}
              initialCatalogOpen={modalCatalogInitial}
              onClose={() => setModalElementId(null)}
              onSelectElement={(id) => {
                setModalElementId(id);
                setSelectedId(id);
                canvasRef.current?.flyToElement(id);
              }}
              onLocateInGarden={(id) => {
                setModalElementId(null);
                setMenuMode('jelajah');
                setViewMode('focus3d');
                setSelectedId(id);
                canvasRef.current?.flyToElement(id);
              }}
            />
          )}
        </AnimatePresence>
      </Suspense>
    </div>
  );
}
