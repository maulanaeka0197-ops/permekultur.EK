import * as THREE from 'three';
import {
  EDGE_POSTS,
  ELEMENTS,
  FLOWS,
  FlowKind,
  MenuMode,
  SPOTS,
} from '../data/lingkarHidupData';
import { GardenTextures } from './proceduralTextures';

export const terrainHeight = (z: number): number => -z * 0.07;

export const toWorldXZ = (x: number, y: number): [number, number] => [
  (x - 100) / 5,
  (y - 125) / 5,
];

export interface LingkarSceneState {
  selectedId: string | null;
  hoveredId: string | null;
  highlightedIds?: string[];
  activeFlows: Record<FlowKind, boolean>;
  drawerOpen: boolean;
  growthYearIdx: number | null;
  calmMotion: boolean;
  mistActive: boolean;
}

export interface BuiltLingkarScene {
  groups: Record<string, THREE.Group[]>;
  anchors: Record<string, THREE.Vector3>;
  edgePosts: Record<'konsep' | 'kait' | 'solusi' | 'lanjut', THREE.Group>;
  waterFeatures: THREE.Group[];
  update: (elapsed: number, dt: number, state: LingkarSceneState) => void;
  setFruitColor: (hex: number) => void;
  dispose: () => void;
}

export function buildLingkarHidupScene(
  scene: THREE.Scene,
  textures: GardenTextures,
  maxAnisotropy: number
): BuiltLingkarScene {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const dynamicTextures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Deterministic PRNG matching original design seed
  let seed = 11;
  const rnd = (): number => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  // Material cache by color + optional texture key
  const matCache = new Map<string, THREE.MeshStandardMaterial>();
  const getMat = (
    color: string | number,
    opts?: {
      map?: THREE.Texture;
      normalMap?: THREE.Texture;
      normalScale?: THREE.Vector2;
      roughness?: number;
      metalness?: number;
      flatShading?: boolean;
      transparent?: boolean;
      opacity?: number;
      depthWrite?: boolean;
      side?: THREE.Side;
      vertexColors?: boolean;
    }
  ): THREE.MeshStandardMaterial => {
    const nScaleKey = opts?.normalScale
      ? `${opts.normalScale.x}_${opts.normalScale.y}`
      : 'noscl';
    const key = `${color}_${opts?.map?.uuid ?? 'nomap'}_${opts?.normalMap?.uuid ?? 'nonorm'}_${nScaleKey}_${opts?.roughness ?? 0.88}_${opts?.transparent ? 1 : 0}_${opts?.opacity ?? 1}_${opts?.flatShading === false ? 0 : 1}_${opts?.side ?? THREE.FrontSide}_${opts?.vertexColors ? 1 : 0}`;
    const existing = matCache.get(key);
    if (existing) return existing;
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color,
        map: opts?.map,
        normalMap: opts?.normalMap,
        normalScale: opts?.normalScale,
        roughness: opts?.roughness ?? 0.88,
        metalness: opts?.metalness ?? 0.04,
        flatShading: opts?.flatShading ?? true,
        transparent: opts?.transparent ?? false,
        opacity: opts?.opacity ?? 1,
        depthWrite: opts?.depthWrite ?? true,
        side: opts?.side ?? THREE.FrontSide,
        vertexColors: opts?.vertexColors ?? false,
      })
    );
    matCache.set(key, mat);
    return mat;
  };

  // Shared primitive geometry helpers
  const boxGeoCache = new Map<string, THREE.BoxGeometry>();
  const getBoxGeo = (w: number, h: number, d: number) => {
    const k = `${w}_${h}_${d}`;
    if (!boxGeoCache.has(k)) boxGeoCache.set(k, trackGeo(new THREE.BoxGeometry(w, h, d)));
    return boxGeoCache.get(k)!;
  };

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    castShadow = true,
    receiveShadow = true
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    parent.add(m);
    return m;
  };

  const addBox = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    color: string | number,
    x = 0,
    y = 0,
    z = 0,
    map?: THREE.Texture
  ) => addMesh(parent, getBoxGeo(w, h, d), getMat(color, { map }), x, y, z);

  const addCyl = (
    parent: THREE.Object3D,
    rTop: number,
    rBot: number,
    h: number,
    color: string | number,
    x = 0,
    y = 0,
    z = 0,
    seg = 10,
    map?: THREE.Texture
  ) =>
    addMesh(
      parent,
      trackGeo(new THREE.CylinderGeometry(rTop, rBot, h, seg)),
      getMat(color, { map }),
      x,
      y,
      z
    );

  const addBall = (
    parent: THREE.Object3D,
    r: number,
    color: string | number,
    x = 0,
    y = 0,
    z = 0
  ) =>
    addMesh(
      parent,
      trackGeo(new THREE.IcosahedronGeometry(r, 0)),
      getMat(color),
      x,
      y,
      z
    );

  const addCone = (
    parent: THREE.Object3D,
    r: number,
    h: number,
    color: string | number,
    x = 0,
    y = 0,
    z = 0,
    seg = 6
  ) =>
    addMesh(
      parent,
      trackGeo(new THREE.ConeGeometry(r, h, seg)),
      getMat(color),
      x,
      y,
      z
    );

  // =========================================================================
  // 1. EXTENDED SURROUNDING VALLEY & HILLSIDE (so terrain never floats in void)
  // =========================================================================
  const valleyGeo = trackGeo(new THREE.PlaneGeometry(280, 280, 56, 56));
  valleyGeo.rotateX(-Math.PI / 2);
  const vp = valleyGeo.attributes.position;
  const valleyColors = new Float32Array(vp.count * 3);
  const tmpColor = new THREE.Color();
  const valleyBaseCol = new THREE.Color('#eef4e1');
  const valleyWarmRidgeCol = new THREE.Color('#faf3dc');
  const valleyMossCol = new THREE.Color('#cedfb8');

  for (let i = 0; i < vp.count; i++) {
    const vx = vp.getX(i);
    const vz = vp.getZ(i);
    const baseSlope = terrainHeight(THREE.MathUtils.clamp(vz, -35, 35));
    const inInnerPlot = Math.abs(vx) < 22 && Math.abs(vz) < 27;
    let finalY: number;
    let ridgeWeight = 0.5;
    if (inInnerPlot) {
      // Depress slightly underneath main cutaway block so it seats cleanly
      finalY = baseSlope - 2.6;
    } else {
      const dist = Math.hypot(
        Math.max(0, Math.abs(vx) - 22),
        Math.max(0, Math.abs(vz) - 27)
      );
      const rollingHills =
        Math.sin(vx * 0.045) * Math.cos(vz * 0.04) * 3.8 +
        Math.sin((vx + vz) * 0.08) * 1.1;
      const horizonRise = Math.min(18, Math.pow(dist * 0.055, 1.35));
      finalY = baseSlope - 1.4 + rollingHills * Math.min(1, dist / 24) + horizonRise;
      ridgeWeight = THREE.MathUtils.clamp(0.5 + rollingHills * 0.08 + horizonRise * 0.015, 0, 1);
    }
    vp.setY(i, finalY);

    tmpColor.copy(valleyMossCol).lerp(valleyBaseCol, ridgeWeight);
    if (ridgeWeight > 0.68) {
      tmpColor.lerp(valleyWarmRidgeCol, (ridgeWeight - 0.68) * 1.4);
    }
    valleyColors[i * 3] = tmpColor.r;
    valleyColors[i * 3 + 1] = tmpColor.g;
    valleyColors[i * 3 + 2] = tmpColor.b;
  }
  valleyGeo.setAttribute('color', new THREE.BufferAttribute(valleyColors, 3));
  valleyGeo.computeVertexNormals();
  const valleyMesh = addMesh(
    scene,
    valleyGeo,
    getMat('#8DB35C', {
      map: textures.grass,
      normalMap: textures.grassNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.94,
      flatShading: false,
      vertexColors: true,
    }),
    0,
    0,
    0,
    false,
    true
  );
  valleyMesh.name = 'SurroundingValley';

  // Perimeter hillside forest ring (InstancedMesh = 2 draw calls, multi-lobe crowns)
  const bgTreeCount = 72;
  const bgTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.48, 3.5, 8));
  const createBgCrownGeo = (): THREE.BufferGeometry => {
    const base = new THREE.IcosahedronGeometry(1.95, 1);
    const pos = base.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const lobe =
        1 +
        0.18 * Math.sin(vx * 2.1 + vz * 1.4) +
        0.14 * Math.cos(vy * 2.6 - vx * 1.3);
      pos.setXYZ(i, vx * lobe * 1.12, vy * lobe * 0.88, vz * lobe * 1.08);
    }
    base.computeVertexNormals();
    return base;
  };
  const bgCrownGeo = trackGeo(createBgCrownGeo());
  const bgTrunkMat = getMat('#7b5d42', {
    map: textures.bark,
    normalMap: textures.barkNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.92,
    flatShading: false,
  });
  const bgCrownMat = getMat('#ffffff', { roughness: 0.86, flatShading: false });
  const bgTrunks = new THREE.InstancedMesh(bgTrunkGeo, bgTrunkMat, bgTreeCount);
  const bgCrowns = new THREE.InstancedMesh(bgCrownGeo, bgCrownMat, bgTreeCount);
  bgTrunks.receiveShadow = true;
  bgCrowns.castShadow = true;

  const dummy = new THREE.Object3D();
  const crownColors = ['#2d6d43', '#428749', '#53964d', '#275c39'].map(
    (c) => new THREE.Color(c)
  );
  for (let i = 0; i < bgTreeCount; i++) {
    const angle = (i / bgTreeCount) * Math.PI * 2 + (rnd() - 0.5) * 0.14;
    const rad = 36 + rnd() * 44;
    const tx = Math.cos(angle) * rad;
    const tz = Math.sin(angle) * rad * 1.12;
    const dist = Math.hypot(
      Math.max(0, Math.abs(tx) - 22),
      Math.max(0, Math.abs(tz) - 27)
    );
    const groundY =
      terrainHeight(THREE.MathUtils.clamp(tz, -35, 35)) -
      1.4 +
      (Math.sin(tx * 0.045) * Math.cos(tz * 0.04) * 3.8 +
        Math.sin((tx + tz) * 0.08) * 1.1) *
        Math.min(1, dist / 24) +
      Math.min(18, Math.pow(dist * 0.055, 1.35));
    const s = 0.85 + rnd() * 0.75;

    dummy.position.set(tx, groundY + 1.45 * s, tz);
    dummy.scale.set(s, s, s);
    dummy.rotation.set((rnd() - 0.5) * 0.06, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.06);
    dummy.updateMatrix();
    bgTrunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, groundY + 3.55 * s, tz);
    dummy.scale.set(s * (1.0 + rnd() * 0.2), s * (0.86 + rnd() * 0.22), s * (1.0 + rnd() * 0.2));
    dummy.updateMatrix();
    bgCrowns.setMatrixAt(i, dummy.matrix);
    bgCrowns.setColorAt(i, crownColors[i % crownColors.length]);
  }
  bgTrunks.computeBoundingSphere();
  bgCrowns.computeBoundingSphere();
  scene.add(bgTrunks, bgCrowns);

  // =========================================================================
  // 2. MAIN 500 m² SLOPED PERMACULTURE TERRACE BLOCK (42 x 52) & EXCLUSION MASKS
  // =========================================================================
  const STONE_PATH_PTS: [number, number][] = [
    [100, 2],
    [82, 40],
    [122, 70],
    [100, 100],
    [74, 140],
    [108, 176],
    [126, 215],
    [118, 248],
  ];
  const SWALE_PTS: [number, number][] = [
    [12, 196],
    [60, 208],
    [120, 178],
    [188, 182],
  ];

  const sampleCurveXZ = (pts: [number, number][], samples = 64) => {
    const curve = new THREE.CatmullRomCurve3(
      pts.map(([x, y]) => {
        const [wx, wz] = toWorldXZ(x, y);
        return new THREE.Vector3(wx, 0, wz);
      })
    );
    const out: [number, number][] = [];
    for (let i = 0; i <= samples; i++) {
      const p = curve.getPoint(i / samples);
      out.push([p.x, p.z]);
    }
    return out;
  };
  const stoneCurveSamples = sampleCurveXZ(STONE_PATH_PTS, 72);
  const swaleCurveSamples = sampleCurveXZ(SWALE_PTS, 64);

  const minCurveDist = (wx: number, wz: number, samples: [number, number][]) => {
    let minD2 = Infinity;
    for (let i = 0; i < samples.length; i++) {
      const dx = wx - samples[i][0];
      const dz = wz - samples[i][1];
      const d2 = dx * dx + dz * dz;
      if (d2 < minD2) minD2 = d2;
    }
    return Math.sqrt(minD2);
  };

  // Precomputed structure footprints in world XZ (preserving exact layout & coordinates)
  const structureMaskAt = (wx: number, wz: number, pad = 0): number => {
    // Rectangular footprints: [cx, cz, halfW, halfD]
    const rects: [number, number, number, number][] = [
      [0, -5, 3.6, 2.7],        // rumah
      [9.6, -2.6, 2.5, 1.8],    // bibit
      [-5.6, -1, 2.1, 1.2],     // saring
      [-10, -17, 1.9, 1.4],     // maggot
      [-9.6, 14.2, 3.5, 1.6],   // kompos
      [1.6, 14.2, 4.1, 2.0],    // singkong
      [11.6, 14.4, 3.3, 2.3],   // kacang
      [0, 1.2, 0.75, 1.7],      // bedeng north stone bridge
    ];
    for (let i = 0; i < rects.length; i++) {
      const [cx, cz, hw, hd] = rects[i];
      if (Math.abs(wx - cx) <= hw + pad && Math.abs(wz - cz) <= hd + pad) {
        return 1;
      }
    }
    // Circular / elliptical footprints: [cx, cz, rx, rz]
    const ellipses: [number, number, number, number][] = [
      [7, -9.8, 2.15, 2.15],    // tandon
      [-6.4, -9, 2.6, 2.6],     // spiral
      [0, 3.4, 3.65, 3.65],     // bedeng
      [9.6, 6.4, 4.1, 3.05],    // kolam
      [-12.8, 5.4, 1.9, 1.7],   // ayam coop on stilts
      [-10.45, 7.15, 1.9, 1.5], // chicken scratch yard
      [-13.8, -7.8, 2.3, 2.3],  // banana circle
    ];
    for (let i = 0; i < ellipses.length; i++) {
      const [cx, cz, rx, rz] = ellipses[i];
      const nx = (wx - cx) / (rx + pad);
      const nz = (wz - cz) / (rz + pad);
      if (nx * nx + nz * nz <= 1) return 1;
    }
    return 0;
  };

  const treeTrunkCollars: [number, number, number][] = [
    ...SPOTS.buah.map(([sx, sy]): [number, number, number] => {
      const [wx, wz] = toWorldXZ(sx, sy);
      return [wx, wz, 0.52];
    }),
    ...SPOTS.kanopi.map(([sx, sy]): [number, number, number] => {
      const [wx, wz] = toWorldXZ(sx, sy);
      return [wx, wz, 0.68];
    }),
    [-5.4, 20.0, 0.58],
    [-2.4, 19.0, 0.65],
    [0.6, 20.1, 0.56],
    [11.0, 19.6, 0.58],
    [14.6, 18.4, 0.62],
    [16.6, 20.6, 0.54],
  ];

  const isClearForFoliage = (wx: number, wz: number, pad = 0.25): boolean => {
    if (structureMaskAt(wx, wz, pad) > 0) return false;
    if (minCurveDist(wx, wz, stoneCurveSamples) < 0.95 + pad) return false;
    if (minCurveDist(wx, wz, swaleCurveSamples) < 0.95 + pad) return false;
    // Keep dense bamboo culm interior and tree trunk collars free of piercing grass tufts
    if (Math.abs(wx - -14.4) < 3.05 && Math.abs(wz - 19.6) < 1.85) return false;
    for (let i = 0; i < treeTrunkCollars.length; i++) {
      const [tx, tz, tr] = treeTrunkCollars[i];
      if (Math.hypot(wx - tx, wz - tz) < tr + pad * 0.4) return false;
    }
    return true;
  };

  // Organic humus shading around compost, coops, beds, banana circle & swale
  const humusSpots: [number, number, number, number][] = [
    [-9.6, 14.2, 5.6, 0.85],  // kompos
    [-11.6, 6.2, 5.4, 0.78],  // ayam & pagar yard
    [0, 3.4, 5.4, 0.62],      // bedeng perimeter
    [-13.8, -7.8, 4.2, 0.68], // banana circle
    [1.6, 14.2, 5.2, 0.55],   // singkong
    [11.6, 14.4, 4.6, 0.52],  // kacang
    [-10, -17, 3.4, 0.55],    // maggot
  ];

  const getHumusInfluence = (wx: number, wz: number): number => {
    let h = 0;
    for (let i = 0; i < humusSpots.length; i++) {
      const [sx, sz, rad, strength] = humusSpots[i];
      const d = Math.hypot(wx - sx, wz - sz);
      if (d < rad) {
        const t = 1 - d / rad;
        h = Math.max(h, t * t * strength);
      }
    }
    const swaleDist = minCurveDist(wx, wz, swaleCurveSamples);
    if (swaleDist < 2.2) {
      const t = 1 - swaleDist / 2.2;
      h = Math.max(h, t * t * 0.65);
    }
    return THREE.MathUtils.clamp(h, 0, 1);
  };

  const landGeo = trackGeo(new THREE.BoxGeometry(42, 4, 52, 40, 1, 50));
  const lp = landGeo.attributes.position;
  const landColors = new Float32Array(lp.count * 3);
  const meadowBright = new THREE.Color('#f7faed');
  const meadowRich = new THREE.Color('#d8e6be');
  const humusTint = new THREE.Color('#c8ae89');

  for (let i = 0; i < lp.count; i++) {
    const vx = lp.getX(i);
    const vy = lp.getY(i);
    const vz = lp.getZ(i);
    if (vy > 0) {
      const clearOfStructure = 1 - structureMaskAt(vx, vz, 0.45);
      const edgeFade =
        THREE.MathUtils.clamp((20.2 - Math.abs(vx)) * 0.9, 0, 1) *
        THREE.MathUtils.clamp((25.2 - Math.abs(vz)) * 0.9, 0, 1);
      const microRelief =
        (Math.sin(vx * 0.42 + vz * 0.27) * 0.018 +
          Math.cos(vx * 0.85 - vz * 0.68) * 0.012) *
        clearOfStructure *
        edgeFade;
      lp.setY(i, terrainHeight(vz) + microRelief);

      const meadowNoise =
        0.5 +
        0.32 * Math.sin(vx * 0.28 + vz * 0.21) +
        0.18 * Math.cos(vx * 0.62 - vz * 0.44);
      tmpColor
        .copy(meadowRich)
        .lerp(meadowBright, THREE.MathUtils.clamp(meadowNoise, 0, 1));
      const humus = getHumusInfluence(vx, vz);
      if (humus > 0) {
        tmpColor.lerp(humusTint, humus * 0.72);
      }
      landColors[i * 3] = tmpColor.r;
      landColors[i * 3 + 1] = tmpColor.g;
      landColors[i * 3 + 2] = tmpColor.b;
    } else {
      lp.setY(i, -5);
      landColors[i * 3] = 1;
      landColors[i * 3 + 1] = 1;
      landColors[i * 3 + 2] = 1;
    }
  }
  landGeo.setAttribute('color', new THREE.BufferAttribute(landColors, 3));
  landGeo.computeVertexNormals();
  const landMesh = new THREE.Mesh(landGeo, [
    getMat('#9A6B45', {
      map: textures.soil,
      normalMap: textures.soilNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      vertexColors: true,
    }),
    getMat('#9A6B45', {
      map: textures.soil,
      normalMap: textures.soilNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      vertexColors: true,
    }),
    getMat('#8DB35C', {
      map: textures.grass,
      normalMap: textures.grassNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughness: 0.9,
      flatShading: false,
      vertexColors: true,
    }),
    getMat('#7D5435', { vertexColors: true }),
    getMat('#9A6B45', {
      map: textures.soil,
      normalMap: textures.soilNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      vertexColors: true,
    }),
    getMat('#9A6B45', {
      map: textures.soil,
      normalMap: textures.soilNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      vertexColors: true,
    }),
  ]);
  landMesh.receiveShadow = true;
  scene.add(landMesh);

  // Curved path & drainage swale strips
  const addStrip = (
    pts: [number, number][],
    halfW: number,
    color: string,
    lift: number,
    map?: THREE.Texture,
    normalMap?: THREE.Texture
  ) => {
    const curve = new THREE.CatmullRomCurve3(
      pts.map(([x, y]) => {
        const [wx, wz] = toWorldXZ(x, y);
        return new THREE.Vector3(wx, 0, wz);
      })
    );
    const verts: number[] = [];
    const uvs: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const p = curve.getPoint(t);
      const tan = curve.getTangent(t);
      for (let sIdx = 0; sIdx < 2; sIdx++) {
        const s = sIdx === 0 ? -1 : 1;
        const z = p.z + tan.x * s * halfW;
        verts.push(p.x - tan.z * s * halfW, terrainHeight(z) + lift, z);
        uvs.push(sIdx, t * 8);
      }
      if (i < 60) {
        const k = i * 2;
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    const geo = trackGeo(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const m = addMesh(
      scene,
      geo,
      getMat(color, {
        map,
        normalMap,
        normalScale: normalMap ? new THREE.Vector2(0.38, 0.38) : undefined,
        roughness: map === textures.water ? 0.14 : 0.9,
        side: THREE.DoubleSide,
        flatShading: false,
      }),
      0,
      0,
      0,
      false,
      true
    );
    return m;
  };

  addStrip(STONE_PATH_PTS, 0.75, '#e8d3a0', 0.06, textures.stone);
  addStrip(SWALE_PTS, 0.8, '#9A6B45', 0.08, textures.soil, textures.soilNormal);
  addStrip(SWALE_PTS, 0.4, '#2FA6CC', 0.12, textures.water);

  // =========================================================================
  // 3. ANIMATED COLLECTIONS & BOTANICAL HELPERS
  // =========================================================================
  interface SwayNode {
    obj: THREE.Object3D;
    kind: 'canopy' | 'palm' | 'bamboo';
    phase: number;
  }
  const sway: SwayNode[] = [];
  const ripples: { mesh: THREE.Mesh; offset: number }[] = [];
  let pondWaterMesh: THREE.Mesh | null = null;
  const hens: {
    group: THREE.Group;
    radius: number;
    angle: number;
    speed: number;
  }[] = [];
  const pondFish: { group: THREE.Group; offset: number; rx: number; rz: number }[] = [];
  const fruitMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: FRUIT_PACKAGE_DEFAULT_COLOR,
      roughness: 0.32,
      metalness: 0.02,
      flatShading: false,
    })
  );
  const unripeFruitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#5a9436',
      roughness: 0.38,
      flatShading: false,
    })
  );

  // Shared botanical bark materials & foliage spray assets
  const barkTones = ['#6f533c', '#7c5f45', '#5e4735', '#85674c'];
  const getBarkMat = (toneIdx = 0) =>
    getMat(barkTones[toneIdx % barkTones.length], {
      map: textures.bark,
      normalMap: textures.barkNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.92,
      flatShading: false,
    });

  // Tapered organic trunk/branch tube geometry with subtle bark ridge contour
  const createTaperedTubeGeo = (
    curve: THREE.CatmullRomCurve3,
    tubularSegs: number,
    rStart: number,
    rEnd: number,
    radialSegs = 9,
    fluting = 0.05
  ): THREE.BufferGeometry => {
    const frames = curve.computeFrenetFrames(tubularSegs, false);
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= tubularSegs; i++) {
      const t = i / tubularSegs;
      const p = curve.getPointAt(t);
      const N = frames.normals[i];
      const B = frames.binormals[i];
      // Natural root-collar flare near base + steady organic taper upward
      const rootFlare = t < 0.2 ? Math.pow((0.2 - t) / 0.2, 2) * 0.35 : 0;
      const baseR = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.85)) * (1 + rootFlare);

      for (let j = 0; j <= radialSegs; j++) {
        const theta = (j / radialSegs) * Math.PI * 2;
        const flute =
          1 +
          fluting *
            (Math.sin(theta * 3 + t * 5) * 0.65 + Math.cos(theta * 5 - t * 3) * 0.35);
        const r = baseR * flute;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const vx = p.x + r * (cosT * N.x + sinT * B.x);
        const vy = p.y + r * (cosT * N.y + sinT * B.y);
        const vz = p.z + r * (cosT * N.z + sinT * B.z);
        positions.push(vx, vy, vz);
        uvs.push(j / radialSegs, t * 2.2);
      }
    }

    const row = radialSegs + 1;
    for (let i = 0; i < tubularSegs; i++) {
      for (let j = 0; j < radialSegs; j++) {
        const a = i * row + j;
        const b = (i + 1) * row + j;
        const c = (i + 1) * row + (j + 1);
        const d = i * row + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  // Sculpted asymmetric foliage core (no spheres!)
  const createOrganicSubCrownGeo = (seedPhase: number): THREE.BufferGeometry => {
    const geo = new THREE.IcosahedronGeometry(1, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const bump =
        1 +
        0.16 * Math.sin(vx * 2.6 + seedPhase) * Math.cos(vz * 2.3) +
        0.11 * Math.cos(vy * 3.1 - vx * 1.9 + seedPhase);
      pos.setXYZ(i, vx * bump * 1.12, vy * bump * 0.82, vz * bump * 1.06);
    }
    geo.computeVertexNormals();
    return geo;
  };
  const subCrownGeos = [0.4, 1.9, 3.5].map((ph) =>
    trackGeo(createOrganicSubCrownGeo(ph))
  );

  // Crossed arched leaf-spray card geometry (shared across canopy crowns & living hedge)
  const createCrossedSprayGeo = (width = 1.18, height = 1.24): THREE.BufferGeometry => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    const addCurvedCard = (rotY: number, tiltX: number) => {
      const plane = new THREE.PlaneGeometry(width, height, 3, 4);
      const pPos = plane.attributes.position;
      const pUv = plane.attributes.uv;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const baseV = positions.length / 3;

      for (let i = 0; i < pPos.count; i++) {
        const lx = pPos.getX(i);
        const ly = pPos.getY(i) + height * 0.42; // pivot near twig base
        const uNorm = lx / (width * 0.5);
        const vNorm = (ly / height);
        // Gentle botanical arch + cup
        const lz = Math.sin(vNorm * Math.PI) * 0.16 - uNorm * uNorm * 0.08 + vNorm * tiltX;

        const rx = lx * cosY - lz * sinY;
        const rz = lx * sinY + lz * cosY;
        positions.push(rx, ly, rz);
        uvs.push(pUv.getX(i), pUv.getY(i));
      }

      const pIdx = plane.getIndex()!;
      for (let i = 0; i < pIdx.count; i++) {
        indices.push(baseV + pIdx.getX(i));
      }
      plane.dispose();
    };

    addCurvedCard(0, 0.12);
    addCurvedCard(Math.PI / 2.2, -0.1);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };
  const canopySprayGeo = trackGeo(createCrossedSprayGeo(1.25, 1.28));
  const hedgeSprayGeo = trackGeo(createCrossedSprayGeo(0.76, 0.78));
  const bambooSprayCardGeo = trackGeo(createCrossedSprayGeo(1.05, 1.15));

  const getCanopySprayMat = (tint: string) => {
    const key = `cspray_${tint}`;
    if (matCache.has(key)) return matCache.get(key)!;
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: tint,
        map: textures.canopySpray,
        alphaTest: 0.42,
        roughness: 0.62,
        metalness: 0.02,
        side: THREE.DoubleSide,
        flatShading: false,
      })
    );
    matCache.set(key, mat);
    return mat;
  };

  const bambooSprayMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#d8ecc2',
      map: textures.bambooSpray,
      alphaTest: 0.38,
      roughness: 0.58,
      metalness: 0.02,
      side: THREE.DoubleSide,
      flatShading: false,
    })
  );

  // Sculpted species fruit geometries
  const mangoFruitGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, -0.18),
        new THREE.Vector2(0.08, -0.13),
        new THREE.Vector2(0.13, -0.02),
        new THREE.Vector2(0.115, 0.1),
        new THREE.Vector2(0.05, 0.17),
        new THREE.Vector2(0.0, 0.19),
      ],
      12
    )
  );
  const papayaFruitGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, -0.2),
        new THREE.Vector2(0.105, -0.12),
        new THREE.Vector2(0.118, 0.02),
        new THREE.Vector2(0.075, 0.14),
        new THREE.Vector2(0.028, 0.2),
        new THREE.Vector2(0.0, 0.21),
      ],
      12
    )
  );

  // Arched elongated botanical blade geometry (for banana, papaya lobes, cassava)
  const createArchedBladeGeo = (
    width: number,
    length: number,
    archDrop: number,
    cupDepth: number
  ): THREE.BufferGeometry => {
    const geo = new THREE.PlaneGeometry(width, length, 4, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const rawX = pos.getX(i);
      const rawY = pos.getY(i);
      const v = THREE.MathUtils.clamp((rawY + length / 2) / length, 0, 1);
      const uNorm = rawX / (width / 2);
      const profile = Math.sin(Math.pow(v, 0.65) * Math.PI) * (0.4 + 0.6 * (1 - v * 0.4));
      const x = rawX * profile;
      const y = Math.sin(v * Math.PI * 0.85) * archDrop * 0.48 - v * v * archDrop + Math.abs(uNorm) * cupDepth * (1 - v * 0.3);
      const z = v * length;
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  };
  const bananaBladeGeo = trackGeo(createArchedBladeGeo(0.58, 1.95, 0.56, 0.08));
  const papayaLobeGeo = trackGeo(createArchedBladeGeo(0.24, 0.72, 0.18, 0.03));
  const cassavaLobeGeo = trackGeo(createArchedBladeGeo(0.14, 0.62, 0.16, 0.02));
  const pedicelGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.016, 0.34, 5));
  const papayaRingGeo = trackGeo(new THREE.TorusGeometry(0.145, 0.016, 5, 12));
  const papayaPetioleGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.034, 0.92, 6));
  const bananaFruitGeo = trackGeo(new THREE.CapsuleGeometry(0.065, 0.18, 4, 7));
  const bananaHeartGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.34, 8));
  const hedgeStakeGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.11, 1, 7));

  // Upgraded Organic Tropical Canopy Tree Builder (Mango / Jackfruit / Mulch / Wild Forest)
  const addTree = (
    parent: THREE.Object3D,
    x: number,
    z: number,
    s: number,
    c: string,
    opts?: { withFruit?: boolean; barkTone?: number; variant?: 'broad' | 'mulch' | 'wild' }
  ) => {
    const barkMat = getBarkMat(opts?.barkTone ?? Math.floor(rnd() * 4));
    const leanX = (rnd() - 0.5) * 0.24 * s;
    const leanZ = (rnd() - 0.5) * 0.24 * s;
    const trunkH = (opts?.variant === 'mulch' ? 1.85 : 2.15) * s;

    // Grounded curved trunk extending cleanly into soil (y = -0.2)
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -0.2, z),
      new THREE.Vector3(x + leanX * 0.35, trunkH * 0.38, z + leanZ * 0.35),
      new THREE.Vector3(x + leanX * 0.85, trunkH * 0.76, z + leanZ * 0.85),
      new THREE.Vector3(x + leanX, trunkH, z + leanZ),
    ]);
    const trunkMesh = addMesh(
      parent,
      trackGeo(createTaperedTubeGeo(trunkCurve, 10, 0.27 * s, 0.15 * s, 9, 0.06)),
      barkMat,
      0,
      0,
      0,
      true,
      true
    );
    trunkMesh.castShadow = true;

    // 3 organic root-flare buttresses gripping the terrain
    for (let r = 0; r < 3; r++) {
      const ra = (r / 3) * Math.PI * 2 + rnd() * 0.6;
      const rCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x + Math.cos(ra) * 0.1 * s, 0.38 * s, z + Math.sin(ra) * 0.1 * s),
        new THREE.Vector3(x + Math.cos(ra) * 0.28 * s, 0.1 * s, z + Math.sin(ra) * 0.28 * s),
        new THREE.Vector3(x + Math.cos(ra) * 0.44 * s, -0.12, z + Math.sin(ra) * 0.44 * s),
      ]);
      addMesh(
        parent,
        trackGeo(createTaperedTubeGeo(rCurve, 5, 0.095 * s, 0.03 * s, 6, 0.04)),
        barkMat,
        0,
        0,
        0,
        true,
        true
      );
    }

    const forkTop = new THREE.Vector3(x + leanX, trunkH, z + leanZ);
    const branchCount = opts?.variant === 'mulch' ? 4 : 4;
    const branchTips: THREE.Vector3[] = [];
    const baseAz = rnd() * Math.PI * 2;

    for (let b = 0; b < branchCount; b++) {
      const az = baseAz + (b / branchCount) * Math.PI * 2 + (rnd() - 0.5) * 0.48;
      const reach = (0.78 + rnd() * 0.48) * s;
      const lift = (0.55 + rnd() * 0.45) * s;
      const startH = trunkH * (0.74 + (b % 2) * 0.12);
      const startPt = new THREE.Vector3(
        x + leanX * (startH / trunkH),
        startH,
        z + leanZ * (startH / trunkH)
      );
      const midPt = new THREE.Vector3(
        startPt.x + Math.cos(az) * reach * 0.48,
        startPt.y + lift * 0.6,
        startPt.z + Math.sin(az) * reach * 0.48
      );
      const tipPt = new THREE.Vector3(
        startPt.x + Math.cos(az) * reach,
        startPt.y + lift,
        startPt.z + Math.sin(az) * reach
      );
      branchTips.push(tipPt);

      const bCurve = new THREE.CatmullRomCurve3([startPt, midPt, tipPt]);
      addMesh(
        parent,
        trackGeo(createTaperedTubeGeo(bCurve, 7, 0.115 * s, 0.048 * s, 7, 0.04)),
        barkMat,
        0,
        0,
        0,
        true,
        true
      );
    }

    // Crown group pivots cleanly at the fork apex for gentle organic wind sway
    const t = new THREE.Group();
    t.position.copy(forkTop);
    parent.add(t);

    // Rich shaded green palette derived smoothly around base color c
    const cBase = new THREE.Color(c);
    const deepShade = `#${cBase.clone().multiplyScalar(0.68).getHexString()}`;
    const midShade = `#${cBase.clone().getHexString()}`;
    const sunlitHighlight = `#${cBase.clone().lerp(new THREE.Color('#9ed15b'), 0.42).getHexString()}`;
    const coreMatDeep = getMat(deepShade, { roughness: 0.86, flatShading: false });
    const coreMatMid = getMat(midShade, { roughness: 0.82, flatShading: false });

    const sprayMatDark = getCanopySprayMat('#4f8f48');
    const sprayMatMid = getCanopySprayMat(sunlitHighlight);
    const sprayMatBright = getCanopySprayMat('#b8de78');

    // Inner crown volume hubs (apex + each asymmetric branch tip)
    const hubs: { local: THREE.Vector3; rad: number; mat: THREE.Material }[] = [
      { local: new THREE.Vector3(0, 0.62 * s, 0), rad: 0.92 * s, mat: coreMatMid },
    ];
    branchTips.forEach((worldTip, idx) => {
      hubs.push({
        local: worldTip.clone().sub(forkTop),
        rad: (0.64 + rnd() * 0.22) * s,
        mat: idx % 2 === 0 ? coreMatDeep : coreMatMid,
      });
    });

    hubs.forEach((hub, hIdx) => {
      const core = addMesh(
        t,
        subCrownGeos[hIdx % subCrownGeos.length],
        hub.mat,
        hub.local.x,
        hub.local.y,
        hub.local.z,
        true,
        true
      );
      core.scale.set(hub.rad, hub.rad * 0.85, hub.rad);
      core.rotation.set(rnd() * 0.5, rnd() * Math.PI * 2, rnd() * 0.5);

      // Surround each hub with angled crossed-arch leaf-spray cards for crisp foliage silhouette
      const sprayCount = hIdx === 0 ? 5 : 4;
      for (let sp = 0; sp < sprayCount; sp++) {
        const ang = (sp / sprayCount) * Math.PI * 2 + rnd() * 0.55;
        const elev = (sp % 2 === 0 ? 0.22 : -0.1) * hub.rad;
        const dist = hub.rad * 0.62;
        const card = addMesh(
          t,
          canopySprayGeo,
          sp % 3 === 0 ? sprayMatBright : sp % 2 === 0 ? sprayMatMid : sprayMatDark,
          hub.local.x + Math.cos(ang) * dist,
          hub.local.y + elev,
          hub.local.z + Math.sin(ang) * dist,
          true,
          true
        );
        const cardS = (0.78 + rnd() * 0.34) * s;
        card.scale.setScalar(cardS);
        card.rotation.set(
          Math.sin(ang) * 0.38,
          ang + rnd() * 0.5,
          -Math.cos(ang) * 0.38
        );
      }

      // Optional hanging mango/orchard fruits tucked naturally below outer branch hubs
      if (opts?.withFruit && hIdx > 0) {
        const fruitCount = hIdx % 2 === 1 ? 2 : 1;
        for (let f = 0; f < fruitCount; f++) {
          const fAng = rnd() * Math.PI * 2;
          const fx = hub.local.x + Math.cos(fAng) * 0.35 * s;
          const fy = hub.local.y - 0.42 * s;
          const fz = hub.local.z + Math.sin(fAng) * 0.35 * s;
          const pedicel = addMesh(
            t,
            pedicelGeo,
            getMat('#5a7d32', { roughness: 0.7 }),
            fx,
            fy + 0.16 * s,
            fz,
            false,
            false
          );
          pedicel.scale.set(1, s, 1);
          pedicel.rotation.z = (rnd() - 0.5) * 0.15;
          const fr = addMesh(t, mangoFruitGeo, fruitMaterial, fx, fy, fz, true, true);
          fr.scale.setScalar(0.95 * s);
          fr.rotation.set(0.1, fAng, 0.14);
        }
      }
    });

    sway.push({ obj: t, kind: 'canopy', phase: sway.length * 0.85 });
    return t;
  };

  // Botanically accurate Papaya Tree (slender ringed stem, clustered upper fruits, lobed palmate crown)
  const addPapaya = (parent: THREE.Object3D, x: number, z: number, s: number) => {
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -0.18, z),
      new THREE.Vector3(x + 0.05 * s, 1.0 * s, z - 0.04 * s),
      new THREE.Vector3(x - 0.02 * s, 2.35 * s, z + 0.03 * s),
    ]);
    const stemMat = getMat('#7a825c', {
      map: textures.bark,
      normalMap: textures.barkNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.86,
      flatShading: false,
    });
    addMesh(
      parent,
      trackGeo(createTaperedTubeGeo(stemCurve, 10, 0.23 * s, 0.11 * s, 9, 0.02)),
      stemMat,
      0,
      0,
      0,
      true,
      true
    );

    // Leaf-scar collar rings on upper papaya stem
    for (let r = 0; r < 6; r++) {
      const ry = (0.75 + r * 0.24) * s;
      const ring = addMesh(parent, papayaRingGeo, getBarkMat(1), x, ry, z, false, true);
      ring.rotation.x = Math.PI / 2;
      ring.scale.setScalar(s * (1 - r * 0.05));
    }

    // Tight cluster of oblong papayas hugging upper trunk below the petiole crown
    for (let p = 0; p < 7; p++) {
      const pa = (p / 7) * Math.PI * 2 + 0.2;
      const py = (1.78 + (p % 3) * 0.14) * s;
      const fr = addMesh(
        parent,
        papayaFruitGeo,
        p < 4 ? fruitMaterial : unripeFruitMat,
        x + Math.cos(pa) * 0.21 * s,
        py,
        z + Math.sin(pa) * 0.21 * s,
        true,
        true
      );
      fr.scale.setScalar(0.9 * s);
      fr.rotation.set(Math.sin(pa) * 0.22, pa, -Math.cos(pa) * 0.22);
    }

    // Umbrella crown of hollow arching petioles & multi-lobe palmate blades
    const crown = new THREE.Group();
    crown.position.set(x - 0.02 * s, 2.35 * s, z + 0.03 * s);
    parent.add(crown);

    const petioleMat = getMat('#6e9344', { roughness: 0.65, flatShading: false });
    const leafDark = getMat('#368041', { roughness: 0.56, side: THREE.DoubleSide, flatShading: false });
    const leafMid = getMat('#4fa148', { roughness: 0.54, side: THREE.DoubleSide, flatShading: false });

    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + rnd() * 0.2;
      const tierLift = i % 2 === 0 ? 0.34 : 0.08;
      const arm = new THREE.Group();
      arm.rotation.y = a;
      crown.add(arm);

      const pet = addMesh(arm, papayaPetioleGeo, petioleMat, 0, 0.42 * s, 0.36 * s, true, false);
      pet.scale.setScalar(s);
      pet.rotation.x = 0.92 - tierLift;

      const fan = new THREE.Group();
      fan.position.set(0, (0.48 + tierLift * 0.42) * s, 0.72 * s);
      fan.rotation.x = 0.25 - tierLift * 0.4;
      arm.add(fan);

      for (let lb = -2; lb <= 2; lb++) {
        const lobe = addMesh(
          fan,
          papayaLobeGeo,
          (i + Math.abs(lb)) % 2 === 0 ? leafMid : leafDark,
          0,
          0,
          0,
          true,
          true
        );
        const lScale = (1 - Math.abs(lb) * 0.16) * s;
        lobe.scale.setScalar(lScale);
        lobe.rotation.y = lb * 0.48;
      }
    }

    sway.push({ obj: crown, kind: 'palm', phase: sway.length * 1.15 });
    return crown;
  };

  // Botanically accurate Banana Clump (layered pseudostem + sucker + paddle leaves + hanging bunch)
  const addBananaClump = (
    parent: THREE.Object3D,
    x: number,
    z: number,
    s: number,
    withBunch = false
  ) => {
    const pseudoMat = getMat('#5f873f', {
      map: textures.bark,
      roughness: 0.74,
      flatShading: false,
    });
    const leafDark = getMat('#3b8640', { roughness: 0.52, side: THREE.DoubleSide, flatShading: false });
    const leafBright = getMat('#5ba449', { roughness: 0.48, side: THREE.DoubleSide, flatShading: false });
    const heartMat = getMat('#7b1634', { roughness: 0.48, flatShading: false });

    const stalks: [number, number, number][] = [
      [0, 0, s],
      [0.36 * s, 0.22 * s, s * 0.68],
    ];

    let mainCrown: THREE.Group | null = null;
    stalks.forEach(([ox, oz, sc], idx) => {
      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x + ox, -0.15, z + oz),
        new THREE.Vector3(x + ox * 1.1, 0.9 * sc, z + oz * 1.1),
        new THREE.Vector3(x + ox * 1.15, 1.85 * sc, z + oz * 1.15),
      ]);
      addMesh(
        parent,
        trackGeo(createTaperedTubeGeo(stemCurve, 8, 0.21 * sc, 0.11 * sc, 8, 0.02)),
        pseudoMat,
        0,
        0,
        0,
        true,
        true
      );

      const crown = new THREE.Group();
      crown.position.set(x + ox * 1.15, 1.82 * sc, z + oz * 1.15);
      parent.add(crown);
      if (idx === 0) mainCrown = crown;

      const leafCount = idx === 0 ? 7 : 5;
      for (let l = 0; l < leafCount; l++) {
        const la = (l / leafCount) * Math.PI * 2 + idx * 0.7 + rnd() * 0.22;
        const lf = addMesh(
          crown,
          bananaBladeGeo,
          l % 2 === 0 ? leafBright : leafDark,
          0,
          0,
          0,
          true,
          true
        );
        lf.scale.setScalar(sc * (0.88 + rnd() * 0.2));
        lf.rotation.order = 'YXZ';
        lf.rotation.y = la;
        lf.rotation.x = -0.35 + (l % 3) * 0.22;
      }

      if (idx === 0 && withBunch) {
        const bunchAng = rnd() * Math.PI * 2;
        const bx = Math.cos(bunchAng) * 0.34 * sc;
        const bz = Math.sin(bunchAng) * 0.34 * sc;
        for (let b = 0; b < 5; b++) {
          const ban = addMesh(
            crown,
            bananaFruitGeo,
            getMat('#d4b838', { roughness: 0.42, flatShading: false }),
            bx,
            (-0.18 - b * 0.11) * sc,
            bz,
            true,
            false
          );
          ban.scale.setScalar(sc);
          ban.rotation.set(0.3, bunchAng + b * 0.6, 0.4);
        }
        const heart = addMesh(
          crown,
          bananaHeartGeo,
          heartMat,
          bx,
          -0.82 * sc,
          bz,
          true,
          false
        );
        heart.scale.setScalar(sc);
        heart.rotation.x = Math.PI;
      }

      sway.push({ obj: crown, kind: 'palm', phase: sway.length * 1.05 });
    });

    return mainCrown;
  };

  // Botanically accurate Cassava Plant (slender woody forked stems + palmate leaf rosettes)
  const addCassava = (parent: THREE.Object3D, x: number, z: number, s: number) => {
    const stalkMat = getBarkMat(3);
    const leafMat = getMat('#539c48', { roughness: 0.56, side: THREE.DoubleSide, flatShading: false });
    const leafDark = getMat('#3d823e', { roughness: 0.58, side: THREE.DoubleSide, flatShading: false });

    for (let st = 0; st < 2; st++) {
      const ox = st === 0 ? -0.14 * s : 0.16 * s;
      const oz = st === 0 ? 0.08 * s : -0.1 * s;
      const h = (st === 0 ? 1.55 : 1.32) * s;
      const stalkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, -0.12, z),
        new THREE.Vector3(x + ox * 0.6, h * 0.5, z + oz * 0.6),
        new THREE.Vector3(x + ox, h, z + oz),
      ]);
      addMesh(
        parent,
        trackGeo(createTaperedTubeGeo(stalkCurve, 6, 0.068 * s, 0.036 * s, 6, 0.03)),
        stalkMat,
        0,
        0,
        0,
        true,
        true
      );

      const crown = new THREE.Group();
      crown.position.set(x + ox, h, z + oz);
      parent.add(crown);

      for (let f = 0; f < 6; f++) {
        const finger = addMesh(
          crown,
          cassavaLobeGeo,
          f % 2 === 0 ? leafMat : leafDark,
          0,
          0,
          0,
          true,
          true
        );
        finger.scale.setScalar(s * 0.92);
        finger.rotation.order = 'YXZ';
        finger.rotation.y = (f / 6) * Math.PI * 2 + st * 0.5;
        finger.rotation.x = 0.18;
      }
      sway.push({ obj: crown, kind: 'bamboo', phase: sway.length * 0.9 });
    }
  };

  const addBush = (parent: THREE.Object3D, x: number, z: number, r: number, c: string) =>
    addBall(parent, r, c, x, r * 0.7, z);

  // =========================================================================
  // 4. BUILD ALL 20 ELEMENTS
  // =========================================================================
  const buildElementGeometry: Record<string, (g: THREE.Group) => void> = {
    rumah(g) {
      addBox(g, 6.4, 3, 4.6, '#f3e2c4', 0, 1.5, 0);
      const roof = addCyl(g, 0.1, 4.9, 2.4, '#c9573b', 0, 4.2, 0, 4);
      roof.rotation.y = Math.PI / 4;
      roof.scale.z = 0.78;
      addBox(g, 1.1, 1.9, 0.15, '#7b5232', 0, 0.95, 2.33, textures.wood);
      for (const x of [-2, 2]) {
        addBox(g, 1.1, 1, 0.12, '#6cc3dc', x, 1.7, 2.33);
      }
      addBox(g, 6.8, 0.15, 0.2, '#8fa3ab', 0, 3, 2.6);
    },
    tandon(g) {
      // Grounded stone plinth pad + flush tank + lid (fixed floating gap)
      addCyl(g, 1.9, 1.95, 0.34, '#8a8f88', 0, 0.17, 0, 16, textures.stone);
      addCyl(g, 1.7, 1.7, 2.8, '#dfeaec', 0, 1.72, 0, 16);
      addCyl(g, 1.76, 1.76, 0.22, '#4fc3e0', 0, 3.22, 0, 16);
    },
    spiral(g) {
      for (let i = 0; i < 30; i++) {
        const a = i * 0.42;
        const r = 2.3 - i * 0.065;
        const h = 0.4 + i * 0.06;
        addBox(
          g,
          0.6,
          h,
          0.6,
          '#b5a48a',
          Math.cos(a) * r,
          h / 2,
          Math.sin(a) * r,
          textures.stone
        );
        if (i % 2) {
          addBall(
            g,
            0.3,
            ['#3f8b48', '#6fb04a', '#8a6fb0'][i % 3],
            Math.cos(a) * r * 0.75,
            h + 0.1,
            Math.sin(a) * r * 0.75
          );
        }
      }
    },
    bedeng(g) {
      addCyl(g, 3.4, 3.5, 0.6, '#8a6240', 0, 0.3, 0, 18, textures.soil);
      addCyl(g, 1, 1, 0.65, '#e8d3a0', 0, 0.32, 0, 12, textures.stone);
      addBox(g, 0.9, 0.66, 3, '#e8d3a0', 0, 0.32, -2.2, textures.stone);
      for (let i = 0; i < 60; i++) {
        const a = rnd() * 6.28;
        const r = 1.3 + rnd() * 1.9;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        if (Math.abs(x) < 0.7 && z < 0) continue;
        const k = (rnd() * 4) | 0;
        if (k === 3) {
          addCone(g, 0.2, 0.9, '#2f8f4e', x, 1, z, 4);
        } else {
          addBall(
            g,
            0.22 + rnd() * 0.18,
            ['#57b04f', '#a6d94a', '#c4507a'][k],
            x,
            0.75,
            z
          );
        }
      }
    },
    bibit(g) {
      for (const x of [-2, 2]) {
        for (const z of [-1.4, 1.4]) {
          addCyl(g, 0.08, 0.08, 2, '#8a8f88', x, 1, z, 6);
        }
      }
      const glassMat = getMat('#dff6ff', {
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        roughness: 0.12,
        flatShading: false,
      });
      addMesh(g, getBoxGeo(4.6, 0.12, 3.4), glassMat, 0, 2.1, 0, false, false);
      addBox(g, 3.6, 0.7, 2.2, '#8a6a40', 0, 0.35, 0, textures.wood);
      for (let i = 0; i < 24; i++) {
        addBall(
          g,
          0.18,
          '#55a84a',
          -1.5 + (i % 6) * 0.6,
          0.85,
          -0.8 + Math.floor(i / 6) * 0.52
        );
      }
    },
    saring(g) {
      ['#8d8d86', '#c2a877', '#4f9c73'].forEach((c, i) =>
        addBox(g, 1.1, 1.1 - i * 0.2, 1.8, c, -1.2 + i * 1.2, 0.55 - i * 0.1, 0)
      );
      for (let i = 0; i < 9; i++) {
        addCone(g, 0.1, 1.5, '#27724a', 0.9 + rnd() * 0.8, 1.2, -0.8 + rnd() * 1.6, 4);
      }
    },
    ayam(g) {
      // Coop positioned at (-1.2, -0.8) on stilts
      addBox(g, 2.2, 1.4, 1.8, '#a8573a', -1.2, 1.5, -0.8, textures.wood);
      const r = addCone(g, 1.8, 1, '#6e3b28', -1.2, 2.7, -0.8, 4);
      r.rotation.y = 0.785;
      for (const x of [-2, -0.4]) {
        for (const z of [-1.5, -0.1]) {
          addBox(g, 0.15, 0.8, 0.15, '#6e4a30', x, 0.4, z, textures.wood);
        }
      }
      // Chickens orbit cleanly around (1.15, 0.95) outside coop walls
      for (let i = 0; i < 5; i++) {
        const h = new THREE.Group();
        g.add(h);
        addBall(h, 0.36, '#fffaf0', 0, 0.45, 0);
        addBall(h, 0.2, '#fffaf0', 0.34, 0.78, 0);
        addBox(h, 0.14, 0.18, 0.08, '#e5392f', 0.34, 1, 0);
        const beak = addCone(h, 0.07, 0.2, '#ffb020', 0.58, 0.76, 0, 4);
        beak.rotation.z = -1.57;
        hens.push({
          group: h,
          radius: 0.65 + rnd() * 0.85,
          angle: rnd() * 6.28,
          speed: 0.22 + rnd() * 0.24,
        });
      }
    },
    pagar(g) {
      const hedgeLeafMats = [
        getCanopySprayMat('#478f46'),
        getCanopySprayMat('#65a94c'),
        getCanopySprayMat('#85be57'),
      ];
      for (let i = 0; i < 22; i++) {
        const a = i * 0.2856;
        if (i === 5 || i === 6) continue;
        const x = Math.cos(a) * 4.6;
        const z = Math.sin(a) * 3.9;
        const stakeH = 0.95 + (i % 3) * 0.12;
        const stake = addMesh(
          g,
          hedgeStakeGeo,
          getBarkMat(i % 3),
          x,
          stakeH * 0.5 - 0.08,
          z,
          true,
          true
        );
        stake.scale.set(1, stakeH + 0.15, 1);
        const hCrown = new THREE.Group();
        hCrown.position.set(x, stakeH * 0.86, z);
        g.add(hCrown);
        const spray = addMesh(
          hCrown,
          hedgeSprayGeo,
          hedgeLeafMats[i % 3],
          0,
          0.12,
          0,
          true,
          true
        );
        const sc = 0.95 + rnd() * 0.42;
        spray.scale.set(sc, sc * 0.92, sc);
        spray.rotation.y = a + rnd() * 1.4;
        sway.push({ obj: hCrown, kind: 'bamboo', phase: sway.length * 0.65 });
      }
    },
    maggot(g) {
      addBox(g, 3, 1, 2, '#6b5442', 0, 0.7, 0, textures.wood);
      for (let i = 0; i < 3; i++) {
        addBox(g, 0.7, 0.15, 1.6, '#e5cf9a', -0.95 + i * 0.95, 1.25, 0);
      }
      const roof = addBox(g, 3.4, 0.15, 2.5, '#8a8f88', 0, 2.2, 0);
      roof.rotation.x = 0.12;
      for (const x of [-1.5, 1.5]) {
        addCyl(g, 0.08, 0.08, 2.2, '#7b5232', x, 1.1, -1, 5, textures.wood);
      }
    },
    kompos(g) {
      ['#9A6B45', '#7D5435', '#5D3D24'].forEach((c, i) => {
        const x = -2 + i * 2;
        addBox(g, 1.7, 1, 2, '#A87C52', x, 0.5, 0, textures.wood);
        const mound = addBall(g, 0.8, c, x, 1, 0);
        mound.scale.y = 0.6;
      });
      for (const x of [-3, -1, 1, 3]) {
        for (const z of [-1.2, 1.2]) {
          addBox(g, 0.18, 2.8, 0.18, '#A87C52', x, 1.4, z, textures.wood);
        }
      }
      for (const s of [-1, 1]) {
        const r = addBox(g, 6.6, 0.18, 1.8, '#C9573B', 0, 3.1, s * 0.75);
        r.rotation.x = s * 0.45;
      }
    },
    kolam(g) {
      const rim = addCyl(g, 3.9, 3.9, 0.35, '#cfc3a6', 0, 0.12, 0, 24, textures.stone);
      rim.scale.z = 0.75;
      const water = addCyl(
        g,
        3.4,
        3.4,
        0.36,
        '#2fa6cc',
        0,
        0.16,
        0,
        24,
        textures.water
      );
      water.scale.z = 0.74;
      pondWaterMesh = water;
      for (let i = 0; i < 30; i++) {
        addCyl(
          g,
          0.16,
          0.16,
          0.05,
          '#8fd14f',
          -2.4 + rnd() * 2,
          0.37,
          -1.3 + rnd() * 2.4,
          7
        );
      }
      const ringGeo = trackGeo(new THREE.RingGeometry(0.9, 1, 24));
      for (let i = 0; i < 3; i++) {
        const rMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: '#e9fbff',
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        const r = new THREE.Mesh(ringGeo, rMat);
        r.rotation.x = -Math.PI / 2;
        r.position.set(0.5 + i * 0.6, 0.38, -0.6 + i * 0.6);
        g.add(r);
        ripples.push({ mesh: r, offset: i / 3 });
      }
      // Animated catfish swimming in pond
      for (let f = 0; f < 2; f++) {
        const fg = new THREE.Group();
        addMesh(
          fg,
          trackGeo(new THREE.CapsuleGeometry(0.09, 0.34, 4, 8)),
          getMat('#1e3a42', { roughness: 0.45 }),
          0,
          0.28,
          0,
          false,
          false
        ).rotation.z = Math.PI / 2;
        g.add(fg);
        pondFish.push({ group: fg, offset: f * 3.1, rx: 1.5, rz: 1.0 });
      }
    },
    circle(g) {
      addCyl(g, 1.3, 1.1, 0.3, '#9A6B45', 0, 0.15, 0, 12, textures.soil);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        addBananaClump(g, Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0.88, i % 2 === 0);
      }
    },
    singkong(g) {
      for (let i = 0; i < 8; i++) {
        const x = -3 + (i % 4) * 2;
        const z = i > 3 ? 1 : -0.8;
        addCassava(g, x, z, 0.72 + (i % 2) * 0.12);
        addBush(g, x + 0.75, z + 0.45, 0.28, '#73ad4e');
      }
    },
    kacang(g) {
      for (let r = 0; r < 3; r++) {
        addBox(g, 6, 0.35, 0.8, '#9A6B45', 0, 0.18, -1.6 + r * 1.6, textures.soil);
        for (let i = 0; i < 10; i++) {
          const b = addBush(g, -2.7 + i * 0.6, -1.6 + r * 1.6, 0.33, '#6AA84F');
          b.position.y = 0.55;
        }
      }
    },
    bambu(g) {
      const culmTones = ['#789f44', '#8eb354', '#658b3d'];
      const nodeRingGeo = trackGeo(new THREE.TorusGeometry(0.115, 0.02, 5, 10));
      const nodeRingMat = getMat('#567332', { roughness: 0.72 });

      for (let i = 0; i < 26; i++) {
        const x = -3 + rnd() * 6;
        const z = -1.8 + rnd() * 3.6;
        const h = 3.1 + rnd() * 2.6;
        const leanX = (x / 3.4) * (0.14 + rnd() * 0.18);
        const leanZ = (z / 2.2) * (0.12 + rnd() * 0.14);

        const culmCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x, -0.15, z),
          new THREE.Vector3(x + leanX * 0.45, h * 0.5, z + leanZ * 0.45),
          new THREE.Vector3(x + leanX, h, z + leanZ),
        ]);
        addMesh(
          g,
          trackGeo(createTaperedTubeGeo(culmCurve, 8, 0.115, 0.068, 7, 0.015)),
          getMat(culmTones[i % 3], { roughness: 0.52, flatShading: false }),
          0,
          0,
          0,
          true,
          true
        );

        // Bamboo node collar rings along culm
        for (let frac = 0.22; frac <= 0.85; frac += 0.24) {
          const np = culmCurve.getPointAt(frac);
          const ring = addMesh(g, nodeRingGeo, nodeRingMat, np.x, np.y, np.z, false, true);
          ring.rotation.x = Math.PI / 2;
          ring.scale.setScalar(1 - frac * 0.32);
        }

        const t = new THREE.Group();
        t.position.set(x + leanX, h * 0.92, z + leanZ);
        g.add(t);
        const topSpray = addMesh(t, bambooSprayCardGeo, bambooSprayMat, 0, 0.05, 0, true, true);
        topSpray.scale.setScalar(0.85 + rnd() * 0.4);
        topSpray.rotation.y = rnd() * Math.PI * 2;
        if (h > 4.2) {
          const sideSpray = addMesh(t, bambooSprayCardGeo, bambooSprayMat, 0.1, -0.45, -0.1, true, true);
          sideSpray.scale.setScalar(0.75);
          sideSpray.rotation.set(0.25, rnd() * Math.PI * 2, 0.2);
        }
        sway.push({ obj: t, kind: 'bamboo', phase: sway.length * 0.72 });
      }
    },
    pohon(g) {
      addTree(g, -3, 0.4, 1.18, '#387d47', { barkTone: 0, variant: 'mulch' });
      addTree(g, 0, -0.6, 1.46, '#5d9c4b', { barkTone: 1, variant: 'mulch' });
      addTree(g, 3, 0.5, 1.12, '#2f7242', { barkTone: 2, variant: 'mulch' });
    },
    alami(g) {
      addTree(g, -2.6, 0, 1.18, '#2d6d43', { barkTone: 2, variant: 'wild' });
      addTree(g, 1, -1.2, 1.38, '#53944c', { barkTone: 0, variant: 'wild' });
      addTree(g, 3, 1, 1.04, '#367c46', { barkTone: 3, variant: 'wild' });
      for (let i = 0; i < 45; i++) {
        addBall(
          g,
          0.16,
          ['#ff7fa3', '#fff', '#ffd23f'][i % 3],
          -4 + rnd() * 8,
          0.2,
          -2.5 + rnd() * 5
        );
      }
    },
  };

  const groups: Record<string, THREE.Group[]> = {};
  const anchors: Record<string, THREE.Vector3> = {};

  ELEMENTS.forEach((el) => {
    const spots = el.spots || SPOTS[el.id] || [[el.x, el.y]];
    groups[el.id] = spots.map(([sx, sy], i) => {
      const g = new THREE.Group();
      const [wx, wz] = toWorldXZ(sx, sy);
      g.position.set(wx, terrainHeight(wz), wz);
      g.userData.id = el.id;
      scene.add(g);

      if (el.id === 'buah') {
        if (i % 2) {
          addPapaya(g, 0, 0, 1.08);
        } else {
          addTree(g, 0, 0, 0.92, ['#3d8e4a', '#48994d', '#347d43'][i % 3], {
            withFruit: true,
            barkTone: i,
            variant: 'broad',
          });
        }
      } else if (el.id === 'kanopi') {
        addTree(g, 0, 0, 1.48, ['#2d6d43', '#5a9c4d', '#387e48'][i % 3], {
          barkTone: i + 1,
          variant: 'broad',
        });
      } else if (el.id === 'sela') {
        for (let k = 0; k < 9; k++) {
          const px = -1 + rnd() * 2;
          const pz = -1 + rnd() * 2;
          addBush(g, px, pz, 0.35, '#2F7D4A');
          addBall(g, 0.15, ['#e8384f', '#ffd23f', '#ff9f1c', '#7a4fb0'][k % 4], px, 0.65, pz);
        }
      } else {
        buildElementGeometry[el.id]?.(g);
      }
      return g;
    });

    const first = groups[el.id][0].position;
    anchors[el.id] = new THREE.Vector3(
      first.x,
      first.y + el.anchorHeight,
      first.z + (el.anchorZOffset ?? 0)
    );
  });

  // =========================================================================
  // 5. INSTANCED MULTI-BLADE GRASS TUFTS, WILDFLOWERS & STONES (3 Draw Calls!)
  // =========================================================================
  // Merged 3-blade curved grass cluster geometry (zero extra draw calls!)
  const createGrassClusterGeo = (): THREE.BufferGeometry => {
    const positions: number[] = [];
    const indices: number[] = [];
    const bladeAngles = [0, 2.094, 4.188];
    const bladeHeights = [0.54, 0.45, 0.5];
    const bladeLeans = [0.11, 0.085, 0.12];

    for (let b = 0; b < bladeAngles.length; b++) {
      const ang = bladeAngles[b];
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const px = -sinA;
      const pz = cosA;
      const h = bladeHeights[b];
      const lean = bladeLeans[b];
      const baseHalfW = 0.048;
      const midHalfW = 0.03;

      const vOffset = positions.length / 3;
      // 0: bottom-left, 1: bottom-right, 2: mid-left, 3: mid-right, 4: tip
      const rOff = 0.025;
      positions.push(
        cosA * rOff - px * baseHalfW,
        0,
        sinA * rOff - pz * baseHalfW,
        cosA * rOff + px * baseHalfW,
        0,
        sinA * rOff + pz * baseHalfW,
        cosA * (rOff + lean * 0.42) - px * midHalfW,
        h * 0.52,
        sinA * (rOff + lean * 0.42) - pz * midHalfW,
        cosA * (rOff + lean * 0.42) + px * midHalfW,
        h * 0.52,
        sinA * (rOff + lean * 0.42) + pz * midHalfW,
        cosA * (rOff + lean) + (b === 1 ? 0.02 : 0),
        h,
        sinA * (rOff + lean)
      );
      indices.push(
        vOffset + 0,
        vOffset + 1,
        vOffset + 2,
        vOffset + 1,
        vOffset + 3,
        vOffset + 2,
        vOffset + 2,
        vOffset + 3,
        vOffset + 4
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  const grassWindUniform = { value: 0 };
  const tuftGeo = trackGeo(createGrassClusterGeo());
  const tuftMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.85,
      metalness: 0.02,
      flatShading: false,
      side: THREE.DoubleSide,
    })
  );
  tuftMat.customProgramCacheKey = () => 'bumi-humus-grass-wind-v1';
  tuftMat.onBeforeCompile = (shader) => {
    shader.uniforms.uGrassTime = grassWindUniform;
    shader.vertexShader =
      `uniform float uGrassTime;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float tipFactor = clamp(position.y * 1.9, 0.0, 1.0);
        tipFactor *= tipFactor;
        #ifdef USE_INSTANCING
          vec3 grassInstPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        #else
          vec3 grassInstPos = vec3(0.0);
        #endif
        float grassWave = sin(uGrassTime * 1.65 + grassInstPos.x * 0.42 + grassInstPos.z * 0.37)
                        + 0.45 * cos(uGrassTime * 2.5 + grassInstPos.x * 0.88 - grassInstPos.z * 0.64);
        transformed.x += grassWave * 0.055 * tipFactor;
        transformed.z += grassWave * 0.032 * tipFactor;`
      );
  };

  const TUFT_COUNT = 950;
  const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, TUFT_COUNT);
  tufts.receiveShadow = true;
  const tuftPalette = ['#65a34a', '#7eb856', '#97c962', '#558e40', '#b1d46e'].map(
    (c) => new THREE.Color(c)
  );

  let tuftPlaced = 0;
  let tuftAttempts = 0;
  while (tuftPlaced < TUFT_COUNT && tuftAttempts < 7500) {
    tuftAttempts++;
    const x = -19.6 + rnd() * 39.2;
    const z = -24.6 + rnd() * 49.2;
    if (!isClearForFoliage(x, z, 0.28)) continue;

    // Gentle density boost near perimeter fences & natural sanctuary edges
    const nearEdge = Math.abs(x) > 16.0 || Math.abs(z) > 20.5;
    const nearWild = Math.hypot(x - 13.6, z - 19.6) < 6.5 || Math.hypot(x + 14.4, z - 19.6) < 6;
    if (!nearEdge && !nearWild && rnd() < 0.22) continue;

    const sy = 0.48 + rnd() * 0.88;
    const sw = 0.85 + rnd() * 0.38;
    dummy.position.set(x, terrainHeight(z) - 0.02, z);
    dummy.rotation.set((rnd() - 0.5) * 0.14, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.14);
    dummy.scale.set(sw, sy, sw);
    dummy.updateMatrix();
    tufts.setMatrixAt(tuftPlaced, dummy.matrix);
    tufts.setColorAt(tuftPlaced, tuftPalette[tuftPlaced % tuftPalette.length]);
    tuftPlaced++;
  }
  tufts.count = tuftPlaced;
  tufts.computeBoundingSphere();
  scene.add(tufts);

  // Wildflowers (220 instances, safely outside structures/paths)
  const flowerGeo = trackGeo(new THREE.IcosahedronGeometry(0.13, 0));
  const flowerMat = getMat('#ffffff', { roughness: 0.72 });
  const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, 220);
  const flowerPalette = ['#fff6e0', '#ffc94d', '#ff8fa8', '#c79be8'].map(
    (c) => new THREE.Color(c)
  );
  let flowerPlaced = 0;
  let flowerAttempts = 0;
  while (flowerPlaced < 220 && flowerAttempts < 2400) {
    flowerAttempts++;
    const x = -19.5 + rnd() * 39;
    const z = -24.5 + rnd() * 49;
    if (!isClearForFoliage(x, z, 0.32)) continue;
    dummy.position.set(x, terrainHeight(z) + 0.2, z);
    dummy.rotation.set(0, rnd() * Math.PI, 0);
    dummy.scale.setScalar(0.85 + rnd() * 0.35);
    dummy.updateMatrix();
    flowers.setMatrixAt(flowerPlaced, dummy.matrix);
    flowers.setColorAt(flowerPlaced, flowerPalette[flowerPlaced % 4]);
    flowerPlaced++;
  }
  flowers.count = flowerPlaced;
  flowers.computeBoundingSphere();
  scene.add(flowers);

  // Field stones (45 instances, safely outside structures/paths)
  const stoneGeo = trackGeo(new THREE.IcosahedronGeometry(0.24, 0));
  const stoneMat = getMat('#bdb5a4', { map: textures.stone, roughness: 0.92 });
  const stones = new THREE.InstancedMesh(stoneGeo, stoneMat, 45);
  stones.castShadow = true;
  stones.receiveShadow = true;
  let stonePlaced = 0;
  let stoneAttempts = 0;
  while (stonePlaced < 45 && stoneAttempts < 800) {
    stoneAttempts++;
    const x = -19.5 + rnd() * 39;
    const z = -24.5 + rnd() * 49;
    if (!isClearForFoliage(x, z, 0.38)) continue;
    const sc = 0.75 + rnd() * 0.95;
    dummy.position.set(x, terrainHeight(z) + 0.08, z);
    dummy.rotation.set(0, rnd() * Math.PI, 0);
    dummy.scale.set(sc, sc * 0.55, sc);
    dummy.updateMatrix();
    stones.setMatrixAt(stonePlaced, dummy.matrix);
    stonePlaced++;
  }
  stones.count = stonePlaced;
  stones.computeBoundingSphere();
  scene.add(stones);

  // =========================================================================
  // 6. PERIMETER FENCE, CLOUDS & BUTTERFLIES
  // =========================================================================
  const postGeo = getBoxGeo(0.22, 1.1, 0.22);
  const postMat = getMat('#a87c52', { map: textures.wood });
  const addFencePost = (x: number, z: number) =>
    addMesh(scene, postGeo, postMat, x, terrainHeight(z) + 0.55, z, true, true);

  for (let x = -20.5; x <= 20.5; x += 2.05) {
    addFencePost(x, -25.5);
    if (Math.abs(x) > 3) addFencePost(x, 25.5);
  }
  for (let z = -25.5; z <= 25.5; z += 2.04) {
    addFencePost(-20.5, z);
    addFencePost(20.5, z);
  }
  for (const x of [-20.5, 20.5]) {
    const r = addBox(scene, 0.12, 0.14, 51.1, '#c49a6c', x, 0.85, 0, textures.wood);
    r.rotation.x = Math.atan(0.07);
  }
  addBox(
    scene,
    41,
    0.14,
    0.12,
    '#c49a6c',
    0,
    terrainHeight(-25.5) + 0.85,
    -25.5,
    textures.wood
  );
  for (const x of [-11.8, 11.8]) {
    addBox(
      scene,
      17.4,
      0.14,
      0.12,
      '#c49a6c',
      x,
      terrainHeight(25.5) + 0.85,
      25.5,
      textures.wood
    );
  }

  // Drifting clouds
  const clouds: THREE.Group[] = [];
  const cloudMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#fffaf2',
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    })
  );
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    g.position.set(-45 + rnd() * 90, 17 + rnd() * 7, -48 + rnd() * 30);
    scene.add(g);
    for (let k = 0; k < 4; k++) {
      const c = addMesh(
        g,
        trackGeo(new THREE.IcosahedronGeometry(1.5 + rnd(), 1)),
        cloudMat,
        k * 2 - 3,
        rnd(),
        rnd(),
        false,
        false
      );
      c.castShadow = false;
      c.receiveShadow = false;
    }
    clouds.push(g);
  }

  // Butterflies
  const flies: { g: THREE.Group; w: THREE.Group[]; x: number; z: number; o: number }[] = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group();
    scene.add(g);
    const w = [-1, 1].map((d) => {
      const p = new THREE.Group();
      g.add(p);
      const wing = addBox(
        p,
        0.38,
        0.04,
        0.3,
        ['#ffb02e', '#ff6f91', '#fff3b0'][i % 3],
        d * 0.2,
        0,
        0
      );
      wing.castShadow = false;
      return p;
    });
    flies.push({
      g,
      w,
      x: -14 + rnd() * 28,
      z: -18 + rnd() * 36,
      o: rnd() * 9,
    });
  }

  // =========================================================================
  // 7. 4 EDGE EDUKASI BOOTHS (POS KONSEP, KAIT, SOLUSI, LANJUT)
  // =========================================================================
  const edgePosts = {} as Record<'konsep' | 'kait' | 'solusi' | 'lanjut', THREE.Group>;
  (Object.entries(EDGE_POSTS) as [Exclude<MenuMode, 'jelajah' | 'agrowisata'>, typeof EDGE_POSTS.konsep][]).forEach(
    ([m, p]) => {
      const g = new THREE.Group();
      g.position.set(p.x, terrainHeight(p.z), p.z);
      g.rotation.y = p.a;
      g.userData.menu = m;
      scene.add(g);
      edgePosts[m] = g;

      addBox(g, 11, 5, 5.4, '#8a6240', 0, -2.6, 0, textures.soil);
      addBox(g, 11.2, 0.35, 5.6, '#d9b98a', 0, 0, 0, textures.wood);
      for (const x of [-4.8, 4.8]) {
        for (const z of [-2.2, 2.2]) {
          addBox(g, 0.3, 4.4, 0.3, '#7b5232', x, 2.3, z, textures.wood);
        }
      }
      for (const d of [-1, 1]) {
        const roof = addBox(g, 11.4, 0.22, 3.2, p.c, 0, 5, d * 1.35);
        roof.rotation.x = d * 0.42;
      }

      // Signboard CanvasTexture with SRGBColorSpace + maxAnisotropy
      const cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = 128;
      const ctx = cv.getContext('2d')!;
      ctx.fillStyle = '#fff8e8';
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = p.c;
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, 498, 114);
      ctx.fillStyle = '#25382b';
      ctx.font = 'bold 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.n, 256, 66);

      const signTex = new THREE.CanvasTexture(cv);
      signTex.colorSpace = THREE.SRGBColorSpace;
      signTex.anisotropy = maxAnisotropy;
      dynamicTextures.push(signTex);

      const signMat = trackMat(new THREE.MeshBasicMaterial({ map: signTex }));
      const sign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(8, 2)), signMat);
      sign.position.set(0, 3, 2.45);
      g.add(sign);

      for (const x of [-4, 4]) {
        addCyl(g, 0.55, 0.4, 0.8, '#c9573b', x, 0.6, 1.6);
        addBall(g, 0.7, '#4f9a48', x, 1.35, 1.6);
        addBall(g, 0.22, '#ffd23f', x + 0.3, 1.9, 1.9);
      }
    }
  );

  // =========================================================================
  // 8. 41 CURVED 3D ECOSYSTEM FLOWS & STREAMING PARTICLES
  // =========================================================================
  const FLOW_COLORS: Record<FlowKind, string> = {
    air: '#1597ff',
    org: '#ff8a1f',
    food: '#ff3f7f',
  };
  const flowDotGeo = trackGeo(new THREE.SphereGeometry(0.24, 8, 6));
  const flows = FLOWS.map((fl) => {
    const p = groups[fl.from][0].position.clone();
    const q = groups[fl.to][0].position.clone();
    p.y += 2;
    q.y += 2;
    const mid = p.clone().add(q).multiplyScalar(0.5);
    mid.y = Math.max(p.y, q.y) + 2 + p.distanceTo(q) * 0.22;
    const curve = new THREE.QuadraticBezierCurve3(p, mid, q);
    const g = new THREE.Group();
    scene.add(g);

    const dotMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: FLOW_COLORS[fl.kind],
        transparent: true,
        fog: false,
      })
    );
    const lineMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: FLOW_COLORS[fl.kind],
        transparent: true,
        depthWrite: false,
        fog: false,
      })
    );
    const tube = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 36, 0.07, 5)), lineMat);
    g.add(tube);

    const count = Math.max(3, Math.round(p.distanceTo(q) / 3));
    const dots: THREE.Mesh[] = [];
    for (let i = 0; i < count; i++) {
      const d = new THREE.Mesh(flowDotGeo, dotMat);
      g.add(d);
      dots.push(d);
    }

    return {
      from: fl.from,
      to: fl.to,
      kind: fl.kind,
      group: g,
      curve,
      dotMat,
      lineMat,
      dots,
      length: curve.getLength(),
      opacity: 0,
    };
  });

  // =========================================================================
  // 8B. INTERACTIVE MISTING IRRIGATION & WATER FEATURES (Analisis & Solusi)
  // =========================================================================
  const waterFeatures: THREE.Group[] = [];
  const mistOrigins: { x: number; y: number; z: number; spread: number }[] = [];
  const mistCones: THREE.Mesh[] = [];
  const mistSpinners: THREE.Object3D[] = [];

  const riserMat = getMat('#7b8f94', { roughness: 0.42, metalness: 0.35 });
  const nozzleCapMat = getMat('#d98a4a', { roughness: 0.35, metalness: 0.45 });
  const activeRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#2FA6CC',
      emissive: '#1597FF',
      emissiveIntensity: 0.15,
      roughness: 0.3,
    })
  );
  const sprayConeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#d9f4ff',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const sprayConeGeo = trackGeo(
    new THREE.CylinderGeometry(0.08, 1.45, 1.65, 16, 1, true)
  );

  const mistLocations: {
    elId: string;
    label: string;
    dx: number;
    dz: number;
    height: number;
    spread: number;
  }[] = [
    {
      elId: 'bedeng',
      label: 'Irigasi Kabut Kebun Sayur',
      dx: 1.6,
      dz: 1.2,
      height: 2.1,
      spread: 1.85,
    },
    {
      elId: 'bibit',
      label: 'Penyiram Kabut Pembibitan',
      dx: -1.1,
      dz: 0.6,
      height: 1.75,
      spread: 1.35,
    },
    {
      elId: 'spiral',
      label: 'Nozel Kabut Spiral Herbal',
      dx: 0,
      dz: 0,
      height: 2.45,
      spread: 1.5,
    },
    {
      elId: 'kolam',
      label: 'Pelimpah & Aerator Kolam',
      dx: -1.8,
      dz: 0.9,
      height: 1.1,
      spread: 1.45,
    },
  ];

  mistLocations.forEach((loc) => {
    const basePos = groups[loc.elId]?.[0]?.position;
    if (!basePos) return;
    const wg = new THREE.Group();
    const wx = basePos.x + loc.dx;
    const wz = basePos.z + loc.dz;
    const wy = terrainHeight(wz);
    wg.position.set(wx, wy, wz);
    wg.userData.waterFeature = loc.label;
    scene.add(wg);
    waterFeatures.push(wg);

    // Pipe stake
    const pole = addMesh(
      wg,
      trackGeo(new THREE.CylinderGeometry(0.06, 0.08, loc.height, 8)),
      riserMat,
      0,
      loc.height / 2,
      0
    );
    pole.castShadow = true;

    // Pressure ring collar
    const collar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.12, 0.035, 8, 16)),
      activeRingMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = loc.height - 0.14;
    wg.add(collar);

    // Rotating mist spinner head
    const spinner = new THREE.Group();
    spinner.position.y = loc.height;
    const cap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.07, 0.16, 8)),
      nozzleCapMat
    );
    spinner.add(cap);
    const arm = new THREE.Mesh(
      getBoxGeo(0.46, 0.05, 0.06),
      nozzleCapMat
    );
    arm.position.y = 0.08;
    spinner.add(arm);
    wg.add(spinner);
    mistSpinners.push(spinner);

    // Translucent mist spray plume cone
    const coneMesh = new THREE.Mesh(sprayConeGeo, sprayConeMat);
    coneMesh.position.y = loc.height - 0.72;
    coneMesh.visible = false;
    wg.add(coneMesh);
    mistCones.push(coneMesh);

    mistOrigins.push({
      x: wx,
      y: wy + loc.height + 0.05,
      z: wz,
      spread: loc.spread,
    });
  });

  // Instanced water mist micro-droplets (96 particles = 1 draw call)
  const MIST_COUNT = 96;
  const mistDropGeo = trackGeo(new THREE.IcosahedronGeometry(0.11, 0));
  const mistDropMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#e8f9ff',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const mistMesh = new THREE.InstancedMesh(mistDropGeo, mistDropMat, MIST_COUNT);
  mistMesh.visible = false;
  const mistSeeds: {
    originIdx: number;
    angle: number;
    phase: number;
    speed: number;
    radialBias: number;
  }[] = [];
  for (let i = 0; i < MIST_COUNT; i++) {
    mistSeeds.push({
      originIdx: i % Math.max(1, mistOrigins.length),
      angle: rnd() * Math.PI * 2,
      phase: rnd(),
      speed: 0.55 + rnd() * 0.45,
      radialBias: 0.35 + rnd() * 0.65,
    });
    dummy.position.set(0, -50, 0);
    dummy.scale.setScalar(0.01);
    dummy.updateMatrix();
    mistMesh.setMatrixAt(i, dummy.matrix);
  }
  mistMesh.computeBoundingSphere();
  scene.add(mistMesh);

  let mistPower = 0;

  // =========================================================================
  // 8b. ZERO-ALLOCATION HOVER, SELECTION & SCROLL HIGHLIGHT GROUND RINGS
  // =========================================================================
  const haloInnerGeo = trackGeo(new THREE.RingGeometry(1.65, 1.95, 36));
  haloInnerGeo.rotateX(-Math.PI / 2);
  const haloOuterGeo = trackGeo(new THREE.RingGeometry(2.12, 2.26, 36));
  haloOuterGeo.rotateX(-Math.PI / 2);

  const hoverHaloMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xc8e972,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const selectHaloMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x2d6a4f,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const multiHaloMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x3fa374,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );

  const createHaloGroup = (mat: THREE.MeshBasicMaterial) => {
    const g = new THREE.Group();
    const m1 = new THREE.Mesh(haloInnerGeo, mat);
    const m2 = new THREE.Mesh(haloOuterGeo, mat);
    g.add(m1, m2);
    g.visible = false;
    scene.add(g);
    return g;
  };

  const hoverHalo = createHaloGroup(hoverHaloMat);
  const selectHalo = createHaloGroup(selectHaloMat);
  const multiHalos = Array.from({ length: 6 }, () => createHaloGroup(multiHaloMat));

  const placeHaloAtElement = (halo: THREE.Group, id: string, pulse: number) => {
    const grp = groups[id]?.[0];
    if (!grp) {
      halo.visible = false;
      return;
    }
    const p = grp.position;
    halo.position.set(p.x, terrainHeight(p.z) + 0.14, p.z);
    const baseRadius = id === 'rumah' || id === 'kompos' || id === 'kolam' ? 1.45 : id === 'bedeng' ? 1.65 : 1.0;
    halo.scale.setScalar(baseRadius * pulse);
    halo.visible = true;
  };

  // =========================================================================
  // 9. PER-FRAME ANIMATION UPDATE (Zero allocations!)
  // =========================================================================
  const growthIds = new Set(['kanopi', 'buah', 'pohon', 'bambu', 'alami']);
  const yearScales = [0.35, 0.6, 0.85, 1.1];

  const update = (elapsed: number, dt: number, state: LingkarSceneState) => {
    const s = state.calmMotion ? 0 : elapsed;
    const k = state.calmMotion ? 1 : Math.min(1, dt * 4.5);
    grassWindUniform.value = s;

    // 1) Tree & plant growth scale for Sustainability slider
    const targetScale =
      state.growthYearIdx === null ? 1 : (yearScales[state.growthYearIdx] ?? 1);
    growthIds.forEach((id) => {
      const list = groups[id];
      if (!list) return;
      for (let i = 0; i < list.length; i++) {
        const g = list[i];
        const nextScale = g.scale.x + (targetScale - g.scale.x) * k;
        g.scale.setScalar(nextScale);
      }
    });

    // 2) Foliage gentle wind sway tailored per vegetation type (crown-only, zero tree uprooting)
    for (let i = 0; i < sway.length; i++) {
      const node = sway[i];
      if (node.kind === 'canopy') {
        node.obj.rotation.z = Math.sin(s * 0.85 + node.phase) * 0.024;
        node.obj.rotation.x = Math.cos(s * 0.65 + node.phase) * 0.014;
      } else if (node.kind === 'palm') {
        node.obj.rotation.z = Math.sin(s * 1.35 + node.phase) * 0.048;
        node.obj.rotation.x = Math.sin(s * 1.05 + node.phase) * 0.028;
      } else {
        node.obj.rotation.z = Math.sin(s * 1.65 + node.phase) * 0.068;
        node.obj.rotation.x = Math.cos(s * 1.2 + node.phase) * 0.032;
      }
    }

    // 3) Pond ripples & subtle water surface shimmer
    for (let i = 0; i < ripples.length; i++) {
      const { mesh, offset } = ripples[i];
      const q = (s * 0.35 + offset) % 1;
      mesh.scale.setScalar(0.2 + q);
      (mesh.material as THREE.MeshBasicMaterial).opacity = (1 - q) * 0.68;
    }
    if (pondWaterMesh) {
      pondWaterMesh.position.y = 0.16 + Math.sin(s * 1.55) * 0.012;
    }
    if (!state.calmMotion) {
      textures.water.offset.set((s * 0.016) % 1, (s * 0.011) % 1);
    }

    // 4) Pond catfish swimming gently
    for (let i = 0; i < pondFish.length; i++) {
      const pf = pondFish[i];
      const a = s * 0.65 + pf.offset;
      const nx = Math.cos(a) * pf.rx;
      const nz = Math.sin(a) * pf.rz;
      pf.group.position.set(nx, 0.04, nz);
      pf.group.rotation.y = -a + Math.PI / 2;
    }

    // 5) Free-range chickens circling outside coop footprint (fixed wall clipping!)
    for (let i = 0; i < hens.length; i++) {
      const c = hens[i];
      const a = c.angle + s * c.speed;
      const hx = 1.15 + Math.cos(a) * c.radius;
      const hz = 0.95 + Math.sin(a) * c.radius * 0.72;
      c.group.position.set(hx, Math.abs(Math.sin(s * 6 + c.angle)) * 0.08, hz);
      c.group.rotation.y = -a - 1.571;
    }

    // 6) Drifting clouds
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      c.position.x = ((c.position.x + 45 + (state.calmMotion ? 0 : dt * 0.4 * ((i % 3) + 1))) % 90) - 45;
    }

    // 7) Fluttering butterflies
    for (let i = 0; i < flies.length; i++) {
      const f = flies[i];
      f.g.position.set(
        f.x + Math.sin(s * 0.5 + f.o) * 3,
        terrainHeight(f.z) + 2.4 + Math.sin(s * 2 + f.o) * 0.6,
        f.z + Math.cos(s * 0.4 + f.o) * 3
      );
      f.w[0].rotation.z = Math.sin(s * 14) * 0.8;
      f.w[1].rotation.z = -f.w[0].rotation.z;
    }

    // 8) Curved 3D flows & directional streaming dots
    const hasHighlightFilter = (state.highlightedIds?.length ?? 0) > 0;
    for (let i = 0; i < flows.length; i++) {
      const f = flows[i];
      const nearSelected =
        !state.selectedId || f.from === state.selectedId || f.to === state.selectedId;
      const nearHighlight =
        !hasHighlightFilter ||
        state.highlightedIds!.includes(f.from) ||
        state.highlightedIds!.includes(f.to);
      const near = state.selectedId ? nearSelected : nearHighlight;
      const want =
        (state.activeFlows[f.kind] ? (near ? 1 : 0.1) : 0) * (state.drawerOpen ? 0.28 : 1);
      f.opacity += (want - f.opacity) * Math.min(1, dt * 8);
      f.group.visible = f.opacity > 0.02;
      if (!f.group.visible) continue;
      f.dotMat.opacity = f.opacity;
      f.lineMat.opacity =
        f.opacity * (0.36 + (state.calmMotion ? 0 : 0.14 * Math.sin(s * 2.4 + i * 0.35)));

      const speed = Math.max(0.22, Math.min(0.46, 3.6 / Math.max(4, f.length)));
      for (let j = 0; j < f.dots.length; j++) {
        const t = (j / f.dots.length + s * speed) % 1;
        f.curve.getPoint(t, f.dots[j].position);
        f.dots[j].scale.setScalar(0.62 + 0.58 * Math.sin(t * Math.PI));
      }
    }

    // 8b) Update ground highlight halos for hover, selection & scrollytelling
    const hoverPulse = state.calmMotion ? 1 : 1 + Math.sin(s * 4.2) * 0.045;
    if (state.hoveredId && state.hoveredId !== state.selectedId) {
      placeHaloAtElement(hoverHalo, state.hoveredId, hoverPulse);
    } else {
      hoverHalo.visible = false;
    }

    if (state.selectedId) {
      const selPulse = state.calmMotion ? 1 : 1 + Math.sin(s * 2.8) * 0.035;
      placeHaloAtElement(selectHalo, state.selectedId, selPulse);
    } else {
      selectHalo.visible = false;
    }

    const hl = state.highlightedIds ?? [];
    for (let i = 0; i < multiHalos.length; i++) {
      const targetId = hl[i];
      if (targetId && targetId !== state.selectedId && targetId !== state.hoveredId) {
        const mPulse = state.calmMotion ? 1 : 1 + Math.sin(s * 2.4 + i) * 0.04;
        placeHaloAtElement(multiHalos[i], targetId, mPulse);
      } else {
        multiHalos[i].visible = false;
      }
    }

    // 9) Interactive Misting Irrigation & Water Features
    const wantMist = state.mistActive ? 1 : 0;
    mistPower += (wantMist - mistPower) * Math.min(1, dt * 4.2);
    const mistVisible = mistPower > 0.02;

    activeRingMat.emissiveIntensity = 0.15 + mistPower * 0.95;
    sprayConeMat.opacity = mistPower * 0.24;
    mistDropMat.opacity = mistPower * 0.78;
    mistMesh.visible = mistVisible;

    for (let i = 0; i < mistCones.length; i++) {
      const cone = mistCones[i];
      cone.visible = mistVisible;
      if (mistVisible) {
        const pulse = 0.92 + Math.sin(s * 3.5 + i * 1.4) * 0.08;
        cone.scale.set(mistPower * pulse, mistPower, mistPower * pulse);
      }
    }

    if (mistVisible && !state.calmMotion) {
      for (let i = 0; i < mistSpinners.length; i++) {
        mistSpinners[i].rotation.y = s * (3.6 + i * 0.45);
      }
    }

    if (mistVisible && mistOrigins.length > 0) {
      for (let i = 0; i < MIST_COUNT; i++) {
        const ms = mistSeeds[i];
        const orig = mistOrigins[ms.originIdx];
        const p = (s * ms.speed + ms.phase) % 1;
        const rad = p * orig.spread * ms.radialBias;
        const angle = ms.angle + p * 0.7;
        const arcY = orig.y + Math.sin(p * Math.PI) * 0.48 - p * p * 1.35;
        dummy.position.set(
          orig.x + Math.cos(angle) * rad,
          arcY,
          orig.z + Math.sin(angle) * rad
        );
        const dropScale = mistPower * Math.sin(p * Math.PI) * 1.25;
        dummy.scale.setScalar(Math.max(0.01, dropScale));
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        mistMesh.setMatrixAt(i, dummy.matrix);
      }
      mistMesh.instanceMatrix.needsUpdate = true;
    }
  };

  const setFruitColor = (hex: number) => {
    fruitMaterial.color.setHex(hex);
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    dynamicTextures.forEach((t) => t.dispose());
  };

  return {
    groups,
    anchors,
    edgePosts,
    waterFeatures,
    update,
    setFruitColor,
    dispose,
  };
}

const FRUIT_PACKAGE_DEFAULT_COLOR = 0xff9f1c;
