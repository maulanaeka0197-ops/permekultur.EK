import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Layers,
  MapPin,
  RotateCcw,
  RotateCw,
  Search,
  Sprout,
  Sun,
  Thermometer,
  X,
} from 'lucide-react';
import {
  EcosystemFlow,
  LingkarElement,
  PRINCIPLES,
} from '../data/lingkarHidupData';
import {
  getPlantsForElement,
  PLANT_CATEGORIES,
  PLANT_DATABASE,
  PlantCategory,
  PlantDatabaseEntry,
} from '../data/plantDatabase';
import { buildPlantSpecimen } from '../three/buildPlantModel';
import {
  afterDraw,
  createGardenTextures,
  detectSoftwareWebGL,
} from '../three/proceduralTextures';

interface Plant3DViewerModalProps {
  element: LingkarElement;
  elements: LingkarElement[];
  flows: EcosystemFlow[];
  initialCatalogOpen?: boolean;
  onClose: () => void;
  onSelectElement: (elementId: string) => void;
  onLocateInGarden?: (elementId: string) => void;
}

type StudioCameraPreset = 'full' | 'canopy' | 'roots';

const CAMERA_PRESETS: Record<
  StudioCameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  full: { pos: [2.35, 2.05, 2.95], target: [0, 1.05, 0], label: 'Penuh' },
  canopy: { pos: [1.55, 1.95, 1.85], target: [0, 1.48, 0], label: 'Tajuk & Buah' },
  roots: { pos: [1.75, 0.92, 1.85], target: [0, 0.56, 0], label: 'Media & Akar' },
};

export const Plant3DViewerModal: React.FC<Plant3DViewerModalProps> = ({
  element,
  elements,
  flows,
  initialCatalogOpen = false,
  onClose,
  onSelectElement,
  onLocateInGarden,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  const [catalogOpen, setCatalogOpen] = useState(initialCatalogOpen);
  const [categoryFilter, setCategoryFilter] = useState<PlantCategory | 'Semua'>(
    'Semua'
  );
  const [dbQuery, setDbQuery] = useState('');
  const [activePreset, setActivePreset] = useState<StudioCameraPreset>('full');

  const elementPlants = useMemo(
    () => getPlantsForElement(element.id),
    [element.id]
  );

  const [selectedPlantId, setSelectedPlantId] = useState<string>(
    () => getPlantsForElement(element.id)[0]?.id ?? PLANT_DATABASE[0].id
  );

  // Sync selected plant when switching element via Prev/Next unless chosen from full DB
  useEffect(() => {
    const matches = getPlantsForElement(element.id);
    if (!matches.some((p) => p.id === selectedPlantId)) {
      setSelectedPlantId(matches[0]?.id ?? PLANT_DATABASE[0].id);
    }
  }, [element.id, selectedPlantId]);

  const activePlant: PlantDatabaseEntry = useMemo(
    () =>
      PLANT_DATABASE.find((p) => p.id === selectedPlantId) ??
      elementPlants[0] ??
      PLANT_DATABASE[0],
    [selectedPlantId, elementPlants]
  );

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const goalPosRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.full.pos));
  const goalTargetRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.full.target));
  const presetTransitioningRef = useRef(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 480;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x132218);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    camera.position.set(...CAMERA_PRESETS.full.pos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const hemi = new THREE.HemisphereLight(0xdff5ff, 0x384d2c, 0.82);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.15);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -2.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa5f3fc, 0.72);
    rimLight.position.set(-4, 3, -3.5);
    scene.add(rimLight);

    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x1a2e20,
      roughness: 0.9,
      metalness: 0.05,
    });
    const floorGeo = new THREE.CircleGeometry(3.3, 48);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const textures = createGardenTextures(
      renderer.capabilities.getMaxAnisotropy()
    );
    const specimen = buildPlantSpecimen(activePlant.specimenType, textures);
    scene.add(specimen.group);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.full.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.4;
    controls.maxDistance = 6.2;
    controls.maxPolarAngle = Math.PI / 2.02;
    controls.autoRotateSpeed = 1.5;
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      presetTransitioningRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let disposed = false;
    let frameId = 0;
    const timerIds: number[] = [];
    // Hanya simpan id timer terbaru: timer lama sudah selesai berjalan, jadi
    // array tidak boleh tumbuh tanpa batas pada mode software-GL.
    const registerTimer = (id: number) => {
      timerIds.push(id);
      if (timerIds.length > 32) timerIds.splice(0, timerIds.length - 32);
    };
    const timer = new THREE.Timer();

    const tick = () => {
      if (disposed) return;
      timer.update();
      const dt = Math.min(0.05, timer.getDelta());
      const elapsed = timer.getElapsed();

      if (presetTransitioningRef.current) {
        const k = 1 - Math.exp(-dt * 6);
        camera.position.lerp(goalPosRef.current, k);
        controls.target.lerp(goalTargetRef.current, k);
        if (
          camera.position.distanceToSquared(goalPosRef.current) < 0.0004 &&
          controls.target.distanceToSquared(goalTargetRef.current) < 0.0004
        ) {
          presetTransitioningRef.current = false;
        }
      }

      controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
      controls.update();

      for (let i = 0; i < specimen.swayParts.length; i++) {
        specimen.swayParts[i].rotation.z =
          Math.sin(elapsed * 1.4 + i * 0.7) * 0.032;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(renderer, tick, registerTimer);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timerIds.forEach((id) => clearTimeout(id));
      timer.dispose();
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      specimen.dispose();
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [activePlant.specimenType]);

  const applyCameraPreset = (preset: StudioCameraPreset) => {
    setActivePreset(preset);
    const spec = CAMERA_PRESETS[preset];
    goalPosRef.current.set(...spec.pos);
    goalTargetRef.current.set(...spec.target);
    presetTransitioningRef.current = true;
  };

  const filteredDatabase = useMemo(() => {
    const q = dbQuery.trim().toLowerCase();
    return PLANT_DATABASE.filter((p) => {
      const catOk =
        categoryFilter === 'Semua' || p.category === categoryFilter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.scientificName.toLowerCase().includes(q) ||
        p.localNames.toLowerCase().includes(q) ||
        p.processedOptions.some((o) => o.title.toLowerCase().includes(q)) ||
        p.plantableVariants.some((v) => v.toLowerCase().includes(q))
      );
    });
  }, [categoryFilter, dbQuery]);

  const currentIdx = elements.findIndex((e) => e.id === element.id);
  const prevEl = elements[(currentIdx - 1 + elements.length) % elements.length];
  const nextEl = elements[(currentIdx + 1) % elements.length];

  const byId = useMemo(
    () => Object.fromEntries(elements.map((e) => [e.id, e])),
    [elements]
  );
  const incoming = useMemo(
    () => flows.filter((f) => f.to === element.id),
    [flows, element.id]
  );
  const outgoing = useMemo(
    () => flows.filter((f) => f.from === element.id),
    [flows, element.id]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#070f0a]/82 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plant-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-6xl rounded-2xl overflow-hidden bg-[#111f15] border border-white/15 shadow-2xl grid grid-cols-1 lg:grid-cols-12 max-h-[92vh]"
      >
        {/* Left: Interactive 3D Botanical Viewport */}
        <div className="lg:col-span-6 relative min-h-[320px] lg:min-h-[580px] bg-[#132218]">
          <div ref={mountRef} className="w-full h-full" />

          {/* Top-left studio title + database toggle */}
          <div className="absolute top-3.5 left-3.5 right-14 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0c1710]/90 border border-white/15 text-xs text-[#d6ebd0]">
              <Sprout className="w-3.5 h-3.5 text-[#9ed16b]" />
              <span>{activePlant.name}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#9fb3a2]">{activePlant.zona}</span>
            </div>

            <button
              type="button"
              onClick={() => setCatalogOpen((v) => !v)}
              aria-expanded={catalogOpen}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                catalogOpen
                  ? 'bg-[#D6F26A] text-[#0F2A21] border-[#D6F26A]'
                  : 'bg-[#0c1710]/90 text-[#eef6e9] border-white/20 hover:bg-[#1b3324]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                {catalogOpen
                  ? 'Tutup Database'
                  : `Database Tanaman (${PLANT_DATABASE.length})`}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tampilan tanaman 3D"
            className="lg:hidden absolute top-3.5 right-3.5 w-9 h-9 rounded-lg bg-[#0c1710]/90 border border-white/15 text-white flex items-center justify-center hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Bottom 3D Studio Camera Presets & Orbit Controls */}
          <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0c1710]/92 border border-white/15 text-xs text-[#e5eee6] max-w-[94%]">
            {(['full', 'canopy', 'roots'] as StudioCameraPreset[]).map(
              (preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => applyCameraPreset(preset)}
                  className={`px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    activePreset === preset
                      ? 'bg-white/20 text-white font-semibold'
                      : 'text-[#b7c9ba] hover:bg-white/10'
                  }`}
                >
                  {CAMERA_PRESETS[preset].label}
                </button>
              )
            )}

            <div className="w-px h-4 bg-white/15 mx-0.5" />

            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                autoRotate
                  ? 'bg-[#9ed16b] text-[#102014] font-semibold'
                  : 'hover:bg-white/10'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{autoRotate ? 'Putar' : 'Manual'}</span>
            </button>
            <button
              type="button"
              onClick={() => applyCameraPreset('full')}
              aria-label="Reset kamera"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Plant Database Browser OR Detailed Botanical Inspector */}
        <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto bg-[#15251a] text-[#eef6e9]">
          {catalogOpen ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#D6F26A]">
                    Katalog Spesies &amp; Opsi Pemanfaatan
                  </p>
                  <h2
                    id="plant-modal-title"
                    className="text-2xl font-bold text-white mt-0.5 font-serif-display"
                  >
                    Database Tanaman Pekarangan
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup tampilan tanaman 3D"
                  className="hidden lg:inline-flex w-9 h-9 rounded-lg bg-white/5 border border-white/10 text-[#dbe5dc] items-center justify-center hover:bg-white/15 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search & Category Filter */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0e1a12] border border-white/15">
                  <Search className="w-4 h-4 text-[#9cb0a0] shrink-0" />
                  <input
                    type="text"
                    value={dbQuery}
                    onChange={(e) => setDbQuery(e.target.value)}
                    placeholder="Cari nama tanaman, varietas, atau olahan (misal: teh, mocaf, sambal)..."
                    className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-[#7c9482] focus:outline-none"
                  />
                  {dbQuery && (
                    <button
                      type="button"
                      onClick={() => setDbQuery('')}
                      className="text-[#9cb0a0] hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(['Semua', ...PLANT_CATEGORIES] as const).map((cat) => {
                    const active = categoryFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#D6F26A] text-[#0F2A21] font-semibold'
                            : 'bg-white/8 text-[#cfe0d2] hover:bg-white/15'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Database Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[52vh] overflow-y-auto pr-1">
                {filteredDatabase.length === 0 ? (
                  <p className="col-span-full text-sm text-[#9cb0a0] py-8 text-center">
                    Tanaman atau olahan yang dicari tidak ditemukan.
                  </p>
                ) : (
                  filteredDatabase.map((plant) => {
                    const isSelected = plant.id === activePlant.id;
                    return (
                      <button
                        key={plant.id}
                        type="button"
                        onClick={() => {
                          setSelectedPlantId(plant.id);
                          setCatalogOpen(false);
                          if (plant.elementIds[0]) {
                            onSelectElement(plant.elementIds[0]);
                          }
                        }}
                        className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#1c3424] border-[#D6F26A]'
                            : 'bg-[#0e1a12] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#9cb0a0]">
                          <span>{plant.zona}</span>
                          <span>{plant.seasonSuitability}</span>
                        </div>
                        <h3 className="text-sm font-bold text-white mt-1 leading-snug">
                          {plant.name}
                        </h3>
                        <p className="text-[11px] italic text-[#9cb0a0] truncate">
                          {plant.scientificName}
                        </p>
                        <p className="text-xs text-[#cfe0d2] mt-2 line-clamp-2">
                          Opsi buat: {plant.processedOptions.map((o) => o.title).join(' · ')}
                        </p>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#9ed16b]">
                    <span>{activePlant.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activePlant.layer}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activePlant.seasonSuitability}</span>
                  </div>
                  <h2
                    id="plant-modal-title"
                    className="text-2xl font-bold text-white mt-1 tracking-tight font-serif-display"
                  >
                    {activePlant.name}
                  </h2>
                  <p className="text-xs sm:text-sm italic text-[#9cb0a0]">
                    {activePlant.scientificName} — {activePlant.localNames}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup tampilan tanaman 3D"
                  className="hidden lg:inline-flex w-9 h-9 rounded-lg bg-white/5 border border-white/10 text-[#dbe5dc] items-center justify-center hover:bg-white/15 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Selectable Plant Options for this Garden Zone/Element */}
              <div className="mt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9cb0a0] mb-1.5">
                  Opsi Tanaman di Elemen {element.label} (Ketuk untuk ganti model 3D):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {elementPlants.map((opt) => {
                    const active = opt.id === activePlant.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedPlantId(opt.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D6F26A] text-[#0F2A21]'
                            : 'bg-white/8 text-[#dbe5dc] hover:bg-white/15'
                        }`}
                      >
                        {opt.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Agronomic Properties Grid */}
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
                <div className="p-2.5 rounded-xl bg-[#0e1a12] border border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9cb0a0]">
                    <Droplets className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span>Air</span>
                  </div>
                  <p className="text-xs font-medium text-white mt-1 leading-snug">
                    {activePlant.waterNeed}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0e1a12] border border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9cb0a0]">
                    <Sun className="w-3.5 h-3.5 text-[#fbbf24]" />
                    <span>Cahaya</span>
                  </div>
                  <p className="text-xs font-medium text-white mt-1 leading-snug">
                    {activePlant.sunlight}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0e1a12] border border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9cb0a0]">
                    <Clock className="w-3.5 h-3.5 text-[#9ed16b]" />
                    <span>Siklus Panen</span>
                  </div>
                  <p className="text-xs font-medium text-white mt-1 leading-snug">
                    {activePlant.harvestCycle}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0e1a12] border border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9cb0a0]">
                    <Layers className="w-3.5 h-3.5 text-[#d9f99d]" />
                    <span>pH Tanah &amp; Jarak</span>
                  </div>
                  <p className="text-xs font-medium text-white mt-1 tabular-nums leading-snug">
                    pH {activePlant.soilPh} · {activePlant.spacing}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0e1a12] border border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9cb0a0]">
                    <Thermometer className="w-3.5 h-3.5 text-[#fb923c]" />
                    <span>Suhu Ideal</span>
                  </div>
                  <p className="text-xs font-medium text-white mt-1 tabular-nums leading-snug">
                    {activePlant.temperature}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0e1a12] border border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9cb0a0]">
                    <Sprout className="w-3.5 h-3.5 text-[#9ed16b]" />
                    <span>Estimasi Hasil</span>
                  </div>
                  <p className="text-xs font-medium text-white mt-1 tabular-nums leading-snug">
                    {activePlant.yieldEstimate}
                  </p>
                </div>
              </div>

              {/* Opsi Varietas & Hal yang Bisa Dibuat */}
              <div className="mt-4 p-3.5 rounded-xl bg-[#0e1a12] border border-white/10 space-y-2.5">
                <div>
                  <p className="text-xs font-semibold text-[#D6F26A]">
                    Varietas yang Bisa Ditanam
                  </p>
                  <p className="text-xs text-[#e4ece5] mt-1">
                    {activePlant.plantableVariants.join(' · ')}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/10">
                  <p className="text-xs font-semibold text-[#9ed16b]">
                    Opsi Produk &amp; Olahan yang Bisa Dibuat
                  </p>
                  <ul className="mt-1.5 space-y-1.5 text-xs">
                    {activePlant.processedOptions.map((opt) => (
                      <li key={opt.title} className="leading-snug">
                        <span className="font-semibold text-white">
                          {opt.title}:
                        </span>{' '}
                        <span className="text-[#c5d6c7]">{opt.detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Companion Planting & Permaculture Role */}
              <div className="mt-3 p-3.5 rounded-xl bg-[#0e1a12] border border-white/10 space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-[#9ed16b]">
                    Tanaman Pendamping:{' '}
                  </span>
                  <span className="text-[#e4ece5]">
                    {activePlant.companions.join(', ')}
                  </span>
                  <span className="text-[#9cb0a0]">
                    {' '}
                    · Perbanyakan: {activePlant.propagation}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[#d9f99d]">
                    Peran &amp; Vermikultur:{' '}
                  </span>
                  <span className="text-[#d3e2d5]">
                    {activePlant.agroRole} {activePlant.vermiNote}
                  </span>
                </div>
              </div>

              {/* Ecosystem Flow Links */}
              <div className="mt-3 pt-3 border-t border-white/10 space-y-2 text-xs">
                {incoming.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[#9cb0a0] font-semibold">
                      Menerima:
                    </span>
                    {incoming.map((f, idx) => (
                      <button
                        key={`${f.from}-${idx}`}
                        type="button"
                        onClick={() => onSelectElement(f.from)}
                        className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/15 border border-white/10 text-[#e4ece5] text-left transition-colors cursor-pointer"
                      >
                        <span className="font-semibold text-[#9ed16b]">
                          {byId[f.from]?.label}:
                        </span>{' '}
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}

                {outgoing.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[#9cb0a0] font-semibold">
                      Memberi:
                    </span>
                    {outgoing.map((f, idx) => (
                      <button
                        key={`${f.to}-${idx}`}
                        type="button"
                        onClick={() => onSelectElement(f.to)}
                        className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/15 border border-white/10 text-[#e4ece5] text-left transition-colors cursor-pointer"
                      >
                        <span className="font-semibold text-[#fbbf24]">
                          {byId[f.to]?.label}:
                        </span>{' '}
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}

                <p className="text-[#9cb0a0]">
                  <span className="font-semibold text-[#dbe5dc]">Prinsip: </span>
                  {element.principles
                    .map((pIdx) => PRINCIPLES[pIdx - 1])
                    .join(' · ')}
                </p>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-5 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setCatalogOpen(false);
                onSelectElement(prevEl.id);
              }}
              className="btn-micro inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-white hover:bg-white/15 whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{prevEl.label}</span>
            </button>

            <div className="flex items-center gap-2">
              {onLocateInGarden && (
                <button
                  type="button"
                  onClick={() => onLocateInGarden(element.id)}
                  className="btn-micro inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/8 border border-white/15 text-xs font-semibold text-[#D6F26A] hover:bg-white/15 whitespace-nowrap cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Lokasi di Kebun</span>
                </button>
              )}
              <span className="text-xs font-mono-tabular text-[#9cb0a0]">
                {currentIdx + 1} / {elements.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setCatalogOpen(false);
                onSelectElement(nextEl.id);
              }}
              className="btn-micro inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#9ed16b] text-xs font-semibold text-[#102014] hover:bg-[#b5e484] whitespace-nowrap cursor-pointer"
            >
              <span>{nextEl.label}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
