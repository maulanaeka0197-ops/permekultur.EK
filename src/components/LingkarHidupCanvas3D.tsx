import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Droplets, Sprout } from 'lucide-react';
import {
  EDGE_POSTS,
  ELEMENTS,
  FlowKind,
  MenuMode,
  SPOTS,
} from '../data/lingkarHidupData';
import {
  buildLingkarHidupScene,
  BuiltLingkarScene,
  terrainHeight,
} from '../three/buildLingkarHidupScene';
import {
  afterDraw,
  createGardenTextures,
  detectSoftwareWebGL,
} from '../three/proceduralTextures';

export interface CameraPresetSpec {
  t: [number, number, number];
  r: number;
  a: number;
  b: number;
}

export interface LingkarCanvasHandle {
  flyHome: () => void;
  flyTop: () => void;
  zoomBy: (factor: number) => void;
  flyToElement: (id: string) => void;
  flyToPreset: (preset: CameraPresetSpec) => void;
  flyToPos: (
    menu: 'konsep' | 'kait' | 'solusi' | 'lanjut',
    scrollProgress: number
  ) => void;
  visitStop: (stopKey: string) => void;
}

interface LingkarHidupCanvas3DProps {
  selectedId: string | null;
  externalHoveredId?: string | null;
  highlightedIds?: string[];
  activeFlows: Record<FlowKind, boolean>;
  menuMode: MenuMode;
  drawerOpen: boolean;
  growthYearIdx: number | null;
  fruitColor: number;
  autoRotate: boolean;
  paused: boolean;
  labelsInert: boolean;
  interactive3D?: boolean;
  showAllLabels?: boolean;
  storyOffset?: 'none' | 'right-stage' | 'hero-stage';
  drawerElementRef: React.RefObject<HTMLElement | null>;
  posLinked: boolean;
  mistOverride?: boolean | null;
  onMistChange?: (next: boolean | null) => void;
  onHoverElement?: (id: string | null) => void;
  onSelectElement: (id: string) => void;
  onDeselectElement?: () => void;
  onSelectMenu: (menu: 'konsep' | 'kait' | 'solusi' | 'lanjut') => void;
  onUserInteract?: () => void;
  onReady?: () => void;
}

interface CameraGoal {
  t: THREE.Vector3;
  r: number;
  a: number;
  b: number;
}

const HOME_GOAL: CameraGoal = {
  t: new THREE.Vector3(0, 0, 1),
  r: 78,
  a: 0.55,
  b: 0.82,
};

const TOP_GOAL: CameraGoal = {
  t: new THREE.Vector3(0, 0, 0),
  r: 88,
  a: 0,
  b: 0.04,
};

export const LingkarHidupCanvas3D = forwardRef<
  LingkarCanvasHandle,
  LingkarHidupCanvas3DProps
>(function LingkarHidupCanvas3D(
  {
    selectedId,
    externalHoveredId = null,
    highlightedIds = [],
    activeFlows,
    menuMode,
    drawerOpen,
    growthYearIdx,
    fruitColor,
    autoRotate,
    paused,
    labelsInert,
    interactive3D = true,
    showAllLabels = false,
    storyOffset = 'none',
    drawerElementRef,
    posLinked,
    mistOverride = null,
    onMistChange,
    onHoverElement,
    onSelectElement,
    onDeselectElement,
    onSelectMenu,
    onUserInteract,
    onReady,
  },
  ref
) {
  const appStageRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const tagRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const cachedTagWidths = useRef<Record<string, number>>({});
  const linkPathRef = useRef<SVGPathElement | null>(null);
  const linkDotRef = useRef<SVGCircleElement | null>(null);
  const linkSvgRef = useRef<SVGSVGElement | null>(null);

  const builtSceneRef = useRef<BuiltLingkarScene | null>(null);
  const [hoveredTarget, setHoveredTarget] = useState(false);
  const [hoveredElementId, setHoveredElementId] = useState<string | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [internalMistOverride, setInternalMistOverride] = useState<
    boolean | null
  >(null);
  const [mistNotice, setMistNotice] = useState<string | null>(null);
  const mistNoticeTimerRef = useRef<number | null>(null);

  const effectiveMistOverride =
    mistOverride !== undefined ? mistOverride : internalMistOverride;

  const setMistOverrideUnified = (next: boolean | null) => {
    setInternalMistOverride(next);
    onMistChange?.(next);
  };

  useEffect(() => {
    if (mistOverride === undefined) {
      setInternalMistOverride(null);
    }
  }, [menuMode, mistOverride]);

  useEffect(() => {
    return () => {
      if (mistNoticeTimerRef.current !== null) {
        window.clearTimeout(mistNoticeTimerRef.current);
      }
    };
  }, []);

  const isMistActive = effectiveMistOverride ?? menuMode === 'solusi';
  const effectiveHoveredId = externalHoveredId ?? hoveredElementId;

  // Latest props in refs for zero-rebind render loop
  const stateRef = useRef({
    selectedId,
    hoveredId: effectiveHoveredId,
    highlightedIds,
    activeFlows,
    menuMode,
    drawerOpen,
    growthYearIdx,
    autoRotate,
    paused,
    posLinked,
    isMistActive,
    interactive3D,
    showAllLabels,
    storyOffset,
  });
  stateRef.current = {
    selectedId,
    hoveredId: effectiveHoveredId,
    highlightedIds,
    activeFlows,
    menuMode,
    drawerOpen,
    growthYearIdx,
    autoRotate,
    paused,
    posLinked,
    isMistActive,
    interactive3D,
    showAllLabels,
    storyOffset,
  };

  const callbacksRef = useRef({
    onSelectElement,
    onDeselectElement,
    onSelectMenu,
    onUserInteract,
    onHoverElement,
    onReady,
    onMistChange,
  });
  callbacksRef.current = {
    onSelectElement,
    onDeselectElement,
    onSelectMenu,
    onUserInteract,
    onHoverElement,
    onReady,
    onMistChange,
  };

  const manualControlUntilRef = useRef<number>(0);

  // Smooth damped spherical orbit state
  const curRef = useRef<CameraGoal>({
    t: HOME_GOAL.t.clone(),
    r: 120,
    a: -0.6,
    b: 0.56,
  });
  const goalRef = useRef<CameraGoal>({
    t: HOME_GOAL.t.clone(),
    r: HOME_GOAL.r,
    a: HOME_GOAL.a,
    b: HOME_GOAL.b,
  });

  const flyToGoal = (v: CameraGoal) => {
    const cur = curRef.current;
    const goal = goalRef.current;
    goal.t.copy(v.t);
    goal.r = v.r;
    goal.a = v.a + Math.PI * 2 * Math.round((cur.a - v.a) / (Math.PI * 2));
    goal.b = v.b;
  };

  useImperativeHandle(ref, () => ({
    flyHome: () => flyToGoal(HOME_GOAL),
    flyTop: () => flyToGoal(TOP_GOAL),
    zoomBy: (factor: number) => {
      goalRef.current.r = Math.min(
        132,
        Math.max(16, goalRef.current.r * factor)
      );
    },
    flyToElement: (id: string) => {
      const built = builtSceneRef.current;
      if (!built || !built.groups[id]?.[0]) return;
      const p = built.groups[id][0].position;
      flyToGoal({
        t: new THREE.Vector3(p.x, p.y + 1, p.z),
        r: SPOTS[id] ? 58 : 26,
        a: goalRef.current.a,
        b: 0.78,
      });
    },
    flyToPreset: (preset: CameraPresetSpec) => {
      if (performance.now() < manualControlUntilRef.current) return;
      flyToGoal({
        t: new THREE.Vector3(...preset.t),
        r: preset.r,
        a: preset.a,
        b: preset.b,
      });
    },
    flyToPos: (menu, q) => {
      const p = EDGE_POSTS[menu];
      const w = appStageRef.current?.clientWidth ?? 1200;
      const phone = w <= 700;
      flyToGoal({
        t: new THREE.Vector3(
          p.x * 0.82,
          terrainHeight(p.z * 0.82) + 2,
          p.z * 0.82
        ),
        r: phone ? 27 : 44,
        a: p.a + (q - 0.5) * 0.7 + 0.22,
        b: 1.08 - q * 0.16,
      });
    },
    visitStop: (stopKey: string) => {
      if (stopKey === 'home') return flyToGoal(HOME_GOAL);
      if (stopKey === 'top') return flyToGoal(TOP_GOAL);
      const built = builtSceneRef.current;
      if (!built || !built.groups[stopKey]?.[0]) return;
      const p = built.groups[stopKey][0].position;
      flyToGoal({
        t: new THREE.Vector3(p.x, p.y + 1, p.z),
        r: 34,
        a: goalRef.current.a + 0.5,
        b: 0.92,
      });
    },
  }));

  // Update dynamic fruit color immediately when package changes
  useEffect(() => {
    builtSceneRef.current?.setFruitColor(fruitColor);
  }, [fruitColor]);

  // Measure and cache tag button widths cleanly outside the 60fps loop
  useEffect(() => {
    const measure = () => {
      ELEMENTS.forEach((el) => {
        const node = tagRefs.current[el.id];
        if (node) {
          cachedTagWidths.current[el.id] = node.offsetWidth || 84;
        }
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (appStageRef.current) ro.observe(appStageRef.current);
    return () => ro.disconnect();
  }, [showAllLabels, effectiveHoveredId, selectedId]);

  // Main WebGL2 Three.js Mount
  useEffect(() => {
    const container = mountRef.current;
    const stageWrap = appStageRef.current;
    if (!container || !stageWrap) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const calmMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (calmMotion) {
      curRef.current.r = HOME_GOAL.r;
      curRef.current.a = HOME_GOAL.a;
      curRef.current.b = HOME_GOAL.b;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(
        'Tampilan 3D tidak dapat dimuat pada perangkat atau browser ini.'
      );
      setSceneReady(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setClearAlpha(0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xe6eee6, 0.0044);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 420);
    let fit = Math.max(1, 1.05 / camera.aspect);

    // Subtle studio-grade environment reflection without overpowering outdoor light
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.36;
    pmremGenerator.dispose();

    // Tropical daylight lighting
    const hemi = new THREE.HemisphereLight(0xf1faf5, 0x5b6b3a, 0.74);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff2d6, 1.44);
    sun.position.set(28, 38, 12);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -36;
    sun.shadow.camera.right = 36;
    sun.shadow.camera.top = 36;
    sun.shadow.camera.bottom = -36;
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    const textures = createGardenTextures(
      renderer.capabilities.getMaxAnisotropy()
    );
    const built = buildLingkarHidupScene(
      scene,
      textures,
      renderer.capabilities.getMaxAnisotropy()
    );
    builtSceneRef.current = built;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster & pointer orbit handlers
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const activePointers = new Map<number, [number, number]>();
    let moved = 0;
    let pinchDist = 0;
    let lastHoverId: string | null = null;
    let lastHoverFlag = false;

    const allPostMeshes = Object.values(built.edgePosts);
    const allWaterMeshes = built.waterFeatures;
    const allGroupMeshes = Object.values(built.groups).flat();

    const setPointerFromEvent = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = 1 - ((e.clientY - rect.top) / rect.height) * 2;
    };

    const showMistNotice = (label: string) => {
      setMistNotice(label);
      if (mistNoticeTimerRef.current !== null) {
        window.clearTimeout(mistNoticeTimerRef.current);
      }
      mistNoticeTimerRef.current = window.setTimeout(() => {
        setMistNotice(null);
      }, 2600);
    };

    const findElementIdFromIntersections = (): {
      elementId: string | null;
      anyInteractive: boolean;
    } => {
      const postHits = raycaster.intersectObjects(allPostMeshes, true);
      if (postHits.length > 0) {
        return { elementId: null, anyInteractive: true };
      }
      const waterHits = raycaster.intersectObjects(allWaterMeshes, true);
      if (waterHits.length > 0) {
        return { elementId: null, anyInteractive: true };
      }
      const elHits = raycaster.intersectObjects(allGroupMeshes, true);
      for (const hit of elHits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj && !obj.userData.id) obj = obj.parent;
        if (obj?.userData.id) {
          return { elementId: obj.userData.id as string, anyInteractive: true };
        }
      }
      return { elementId: null, anyInteractive: false };
    };

    const handleTap = (e: PointerEvent) => {
      setPointerFromEvent(e);
      raycaster.setFromCamera(pointerNdc, camera);

      const postHits = raycaster.intersectObjects(allPostMeshes, true);
      for (const hit of postHits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj && !obj.userData.menu) obj = obj.parent;
        if (obj?.userData.menu) {
          callbacksRef.current.onSelectMenu(obj.userData.menu);
          return;
        }
      }

      const waterHits = raycaster.intersectObjects(allWaterMeshes, true);
      for (const hit of waterHits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj && !obj.userData.waterFeature) obj = obj.parent;
        if (obj?.userData.waterFeature) {
          const nextState = !stateRef.current.isMistActive;
          setInternalMistOverride(nextState);
          callbacksRef.current.onMistChange?.(nextState);
          showMistNotice(
            `${obj.userData.waterFeature} · ${nextState ? 'Aktif' : 'Nonaktif'}`
          );
          return;
        }
      }

      const elHits = raycaster.intersectObjects(allGroupMeshes, true);
      for (const hit of elHits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj && !obj.userData.id) obj = obj.parent;
        if (obj?.userData.id) {
          callbacksRef.current.onSelectElement(obj.userData.id);
          return;
        }
      }

      if (stateRef.current.selectedId) {
        callbacksRef.current.onDeselectElement?.();
      }
    };

    let lastHoverCheck = 0;
    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.interactive3D) return;
      manualControlUntilRef.current = performance.now() + 2600;
      callbacksRef.current.onUserInteract?.();
      activePointers.set(e.pointerId, [e.clientX, e.clientY]);
      renderer.domElement.setPointerCapture(e.pointerId);
      if (activePointers.size === 1) moved = 0;
      pinchDist = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.interactive3D) {
        if (lastHoverFlag) {
          lastHoverFlag = false;
          setHoveredTarget(false);
        }
        if (lastHoverId !== null) {
          lastHoverId = null;
          setHoveredElementId(null);
          callbacksRef.current.onHoverElement?.(null);
        }
        return;
      }

      const p = activePointers.get(e.pointerId);
      if (p) {
        const dx = e.clientX - p[0];
        const dy = e.clientY - p[1];
        activePointers.set(e.pointerId, [e.clientX, e.clientY]);
        moved += Math.abs(dx) + Math.abs(dy);
        if (activePointers.size === 1) {
          goalRef.current.a -= dx * 0.006;
          goalRef.current.b = Math.min(
            1.35,
            Math.max(0.04, goalRef.current.b - dy * 0.005)
          );
        } else {
          const pts = Array.from(activePointers.values());
          if (pts.length >= 2) {
            const d = Math.hypot(
              pts[0][0] - pts[1][0],
              pts[0][1] - pts[1][1]
            );
            if (pinchDist && d) {
              goalRef.current.r = Math.min(
                132,
                Math.max(16, goalRef.current.r * (pinchDist / d))
              );
            }
            pinchDist = d;
            moved = 99;
          }
        }
        return;
      }

      // Hover cursor & element highlight raycast throttled to ~20Hz
      const now = performance.now();
      if (!isSoftwareGl && now - lastHoverCheck > 48) {
        lastHoverCheck = now;
        setPointerFromEvent(e);
        raycaster.setFromCamera(pointerNdc, camera);
        const res = findElementIdFromIntersections();
        if (res.anyInteractive !== lastHoverFlag) {
          lastHoverFlag = res.anyInteractive;
          setHoveredTarget(res.anyInteractive);
        }
        if (res.elementId !== lastHoverId) {
          lastHoverId = res.elementId;
          setHoveredElementId(res.elementId);
          callbacksRef.current.onHoverElement?.(res.elementId);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!stateRef.current.interactive3D) return;
      activePointers.delete(e.pointerId);
      pinchDist = 0;
      if (moved < 6) handleTap(e);
    };

    const onPointerCancel = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      pinchDist = 0;
    };

    const onPointerLeave = () => {
      if (lastHoverFlag) {
        lastHoverFlag = false;
        setHoveredTarget(false);
      }
      if (lastHoverId !== null) {
        lastHoverId = null;
        setHoveredElementId(null);
        callbacksRef.current.onHoverElement?.(null);
      }
    };

    const onWheel = (e: WheelEvent) => {
      // CRITICAL: Never hijack page scroll unless Interactive 3D Focus is active
      if (!stateRef.current.interactive3D) return;
      e.preventDefault();
      manualControlUntilRef.current = performance.now() + 2600;
      callbacksRef.current.onUserInteract?.();
      goalRef.current.r = Math.min(
        132,
        Math.max(16, goalRef.current.r * Math.exp(e.deltaY * 0.001))
      );
    };

    const elDom = renderer.domElement;
    elDom.addEventListener('pointerdown', onPointerDown);
    elDom.addEventListener('pointermove', onPointerMove);
    elDom.addEventListener('pointerup', onPointerUp);
    elDom.addEventListener('pointercancel', onPointerCancel);
    elDom.addEventListener('pointerleave', onPointerLeave);
    elDom.addEventListener('wheel', onWheel, { passive: false });

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    elDom.addEventListener('webglcontextlost', onContextLost);

    const ro = new ResizeObserver(() => {
      const w = stageWrap.clientWidth || 1;
      const h = stageWrap.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      fit = Math.max(1, 1.05 / camera.aspect);
      camera.updateProjectionMatrix();
    });
    ro.observe(stageWrap);

    // Pre-allocated vectors & arrays for 60fps loop (zero allocations!)
    const projVec = new THREE.Vector3();
    const linkVec = new THREE.Vector3();
    const usedBoxes: [number, number, number][] = [];
    const tagIds = ELEMENTS.map((e) => e.id);

    let offY = 0;
    let offX = 0;
    let disposed = false;
    let firstFrameDone = false;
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
      const st = stateRef.current;

      if (!st.paused) {
        const k = calmMotion ? 1 : 1 - Math.exp(-dt * 5.4);

        // Auto-rotate gently in Explore/Orbit mode or Hero ambient mode unless user is controlling camera
        const shouldAutoRotate =
          st.autoRotate &&
          !st.drawerOpen &&
          !st.selectedId &&
          activePointers.size === 0 &&
          performance.now() >= manualControlUntilRef.current;
        if (shouldAutoRotate) {
          goalRef.current.a += dt * (st.interactive3D ? 0.14 : 0.045);
        }

        const cur = curRef.current;
        const goal = goalRef.current;
        cur.t.lerp(goal.t, k);
        cur.r += (goal.r - cur.r) * k;
        cur.a += (goal.a - cur.a) * k;
        cur.b += (goal.b - cur.b) * k;

        const r = cur.r * fit;
        camera.position.set(
          cur.t.x + r * Math.sin(cur.b) * Math.sin(cur.a),
          cur.t.y + r * Math.cos(cur.b),
          cur.t.z + r * Math.sin(cur.b) * Math.cos(cur.a)
        );
        camera.lookAt(cur.t);

        const w = stageWrap.clientWidth || 1;
        const h = stageWrap.clientHeight || 1;
        const phone = w <= 768;
        const targetOffY = phone
          ? st.drawerOpen
            ? 0.28
            : st.selectedId
              ? 0.22
              : 0
          : 0;
        const targetOffX = st.drawerOpen && !phone
          ? -0.24
          : !phone && st.storyOffset === 'right-stage'
            ? -0.17
            : !phone && st.storyOffset === 'hero-stage'
              ? -0.13
              : 0;
        offY += (targetOffY - offY) * k;
        offX += (targetOffX - offX) * k;
        camera.setViewOffset(w, h, w * offX, h * offY, w, h);

        built.update(elapsed, dt, {
          selectedId: st.selectedId,
          hoveredId: st.hoveredId,
          highlightedIds: st.highlightedIds,
          activeFlows: st.activeFlows,
          drawerOpen: st.drawerOpen,
          growthYearIdx: st.growthYearIdx,
          calmMotion,
          mistActive: st.isMistActive,
        });

        renderer.render(scene, camera);

        if (!firstFrameDone) {
          firstFrameDone = true;
          setSceneReady(true);
          callbacksRef.current.onReady?.();
        }

        // Update SVG pointer link between Drawer and Pos Edukasi booth
        const svgEl = linkSvgRef.current;
        const pathEl = linkPathRef.current;
        const dotEl = linkDotRef.current;
        if (svgEl && pathEl && dotEl) {
          const menuKey = st.menuMode;
          const postGroup =
            menuKey !== 'jelajah' && menuKey !== 'agrowisata'
              ? built.edgePosts[menuKey]
              : null;
          const showLink = st.drawerOpen && st.posLinked && !!postGroup;
          svgEl.style.opacity = showLink ? '1' : '0';
          if (showLink && postGroup) {
            linkVec.set(-4.1, 3, 2.45);
            postGroup.localToWorld(linkVec).project(camera);
            const lx = ((linkVec.x + 1) / 2) * w;
            const ly = ((1 - linkVec.y) / 2) * h;
            const drawerNode = drawerElementRef.current;
            const stageRect = stageWrap.getBoundingClientRect();
            const drawerRect = drawerNode?.getBoundingClientRect();
            const sx = phone
              ? w / 2
              : drawerRect
                ? drawerRect.right - stageRect.left
                : w * 0.45;
            const sy = phone
              ? drawerRect
                ? drawerRect.top - stageRect.top
                : h * 0.42
              : Math.max(110, Math.min(h - 120, ly + 70));
            pathEl.setAttribute(
              'd',
              phone
                ? `M${sx} ${sy}Q${sx} ${(sy + ly) / 2} ${lx} ${ly}`
                : `M${sx} ${sy}Q${(sx + lx) / 2} ${sy} ${lx} ${ly}`
            );
            dotEl.setAttribute('cx', lx.toFixed(1));
            dotEl.setAttribute('cy', ly.toFixed(1));
          }
        }

        // Update floating 3D labels / minimal hover-only tooltip
        usedBoxes.length = 0;
        const sortedIds = [...tagIds].sort((a, b) => {
          const selDiff =
            (b === st.selectedId ? 2 : b === st.hoveredId ? 1 : 0) -
            (a === st.selectedId ? 2 : a === st.hoveredId ? 1 : 0);
          if (selDiff !== 0) return selDiff;
          return (
            camera.position.distanceToSquared(built.anchors[a]) -
            camera.position.distanceToSquared(built.anchors[b])
          );
        });

        for (let i = 0; i < sortedIds.length; i++) {
          const id = sortedIds[i];
          const tag = tagRefs.current[id];
          if (!tag) continue;

          const isImportant =
            id === st.hoveredId ||
            id === st.selectedId ||
            (!st.interactive3D && st.highlightedIds?.[0] === id);

          if (!st.showAllLabels && !isImportant) {
            tag.style.visibility = 'hidden';
            continue;
          }

          projVec.copy(built.anchors[id]).project(camera);
          const x = ((projVec.x + 1) / 2) * w;
          const y = ((1 - projVec.y) / 2) * h;
          const tw = cachedTagWidths.current[id] || 84;
          let overlaps =
            projVec.z > 1 || x < 24 || x > w - 24 || y < 24 || y > h - 24;
          if (!overlaps && st.showAllLabels) {
            for (let u = 0; u < usedBoxes.length; u++) {
              const [ux, uy, uw] = usedBoxes[u];
              if (
                Math.abs(ux - x) < (uw + tw) / 2 + 4 &&
                Math.abs(uy - y) < 25
              ) {
                overlaps = true;
                break;
              }
            }
          }
          if (!overlaps) usedBoxes.push([x, y, tw]);
          tag.style.visibility = overlaps ? 'hidden' : 'visible';
          tag.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
        }
      }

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
      elDom.removeEventListener('pointerdown', onPointerDown);
      elDom.removeEventListener('pointermove', onPointerMove);
      elDom.removeEventListener('pointerup', onPointerUp);
      elDom.removeEventListener('pointercancel', onPointerCancel);
      elDom.removeEventListener('pointerleave', onPointerLeave);
      elDom.removeEventListener('wheel', onWheel);
      elDom.removeEventListener('webglcontextlost', onContextLost);
      built.dispose();
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
      if (elDom.parentNode === container) {
        container.removeChild(elDom);
      }
      builtSceneRef.current = null;
    };
  }, []);

  const postColor =
    menuMode !== 'jelajah' && menuMode !== 'agrowisata'
      ? EDGE_POSTS[menuMode].c
      : '#1B4332';

  return (
    <div
      ref={appStageRef}
      className="relative w-full h-full overflow-hidden select-none sky-pagi-bg"
    >
      {/* Dedicated WebGL Mount */}
      <div
        ref={mountRef}
        style={{
          filter: 'var(--season-canvas-filter)',
          touchAction: interactive3D ? 'none' : 'pan-y',
        }}
        className={`w-full h-full transition-[filter] duration-700 ${
          interactive3D
            ? hoveredTarget
              ? 'cursor-pointer'
              : 'cursor-grab active:cursor-grabbing'
            : 'cursor-default'
        }`}
      />

      {/* Elegant Architectural Loading Overlay */}
      {!sceneReady && !webglError && (
        <div
          aria-live="polite"
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#FAF8F2]/92 backdrop-blur-md transition-opacity duration-500"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#1B4332]/10 border border-[#1B4332]/15 flex items-center justify-center animate-pulse">
            <Sprout className="w-6 h-6 text-[#1B4332]" />
          </div>
          <p className="mt-4 font-serif-display text-lg font-semibold text-[#16241B]">
            Menyiapkan Ekosistem Bumi Humus
          </p>
          <p className="mt-1 text-xs text-[#4F6356]">
            Memuat topografi 500 m², 20 zona vegetasi, dan siklus air 3D…
          </p>
        </div>
      )}

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-[var(--bg-ivory)] text-[var(--ink)] text-center">
          <p className="max-w-md text-sm font-medium">{webglError}</p>
        </div>
      )}

      {/* Minimal Tooltip / Optional All-Label Layer */}
      <div
        className={`fixed inset-0 pointer-events-none z-[1] transition-opacity duration-300 ${
          labelsInert ? 'opacity-20' : 'opacity-100'
        }`}
        aria-hidden={labelsInert}
      >
        {ELEMENTS.map((el) => {
          const isSelected = selectedId === el.id;
          const isHovered = effectiveHoveredId === el.id;
          const isPrimaryHighlight =
            !interactive3D && highlightedIds?.[0] === el.id;
          return (
            <button
              key={el.id}
              ref={(node) => {
                tagRefs.current[el.id] = node;
              }}
              type="button"
              tabIndex={-1}
              onClick={() => interactive3D && onSelectElement(el.id)}
              className={`fixed top-0 left-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-tight whitespace-nowrap border shadow-sm transition-colors duration-150 ${
                showAllLabels ? 'pointer-events-auto' : 'pointer-events-none'
              } ${
                isSelected
                  ? 'bg-[#1B4332] text-[#FAF8F2] border-white/40 shadow-md z-10'
                  : isHovered || isPrimaryHighlight
                    ? 'bg-[#FFFDF9]/95 text-[#16241B] border-[#1B4332]/30 shadow-md z-10'
                    : 'bg-[#FFFDF9]/90 text-[#16241B] border-[#1B4332]/15 hover:bg-white'
              }`}
            >
              {showAllLabels ? el.label : el.name}
            </button>
          );
        })}
      </div>

      {/* SVG Connector Line from Book Drawer to Edge Pos Booth */}
      <svg
        ref={linkSvgRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-[16] transition-opacity duration-400"
        style={{ opacity: 0 }}
        aria-hidden="true"
      >
        <path
          ref={linkPathRef}
          fill="none"
          stroke={postColor}
          strokeWidth={2.5}
          strokeDasharray="6 6"
          strokeLinecap="round"
          className="svg-flow-animate"
        />
        <circle
          ref={linkDotRef}
          r={8}
          fill={postColor}
          stroke="#FAF8F2"
          strokeWidth={2.5}
        />
      </svg>

      {/* Misting Status Toast Notice when tapped in 3D */}
      {mistNotice && (
        <div className="fixed right-5 top-20 z-20 pointer-events-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-nature shadow-md text-xs font-semibold text-[#16241B] whitespace-nowrap">
            <Droplets className="w-3.5 h-3.5 text-[#2FA6CC]" />
            <span>{mistNotice}</span>
          </div>
        </div>
      )}
    </div>
  );
});
