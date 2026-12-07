import * as THREE from 'three';
import { SpecimenType } from '../data/lingkarHidupData';
import { GardenTextures } from './proceduralTextures';

export interface BuiltPlantSpecimen {
  group: THREE.Group;
  swayParts: THREE.Object3D[];
  dispose: () => void;
}

function makeBotanicalLeafShape(
  width = 0.24,
  length = 0.72,
  ruffled = false
): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  if (ruffled) {
    s.bezierCurveTo(
      width * 0.7,
      length * 0.18,
      width * 1.15,
      length * 0.35,
      width * 0.85,
      length * 0.55
    );
    s.bezierCurveTo(
      width * 1.1,
      length * 0.72,
      width * 0.55,
      length * 0.88,
      0,
      length
    );
    s.bezierCurveTo(
      -width * 0.55,
      length * 0.88,
      -width * 1.1,
      length * 0.72,
      -width * 0.85,
      length * 0.55
    );
    s.bezierCurveTo(
      -width * 1.15,
      length * 0.35,
      -width * 0.7,
      length * 0.18,
      0,
      0
    );
  } else {
    s.quadraticCurveTo(width, length * 0.35, width * 0.55, length * 0.78);
    s.quadraticCurveTo(0, length * 1.04, 0, length);
    s.quadraticCurveTo(0, length * 1.04, -width * 0.55, length * 0.78);
    s.quadraticCurveTo(-width, length * 0.35, 0, 0);
  }
  return s;
}

/**
 * Generates an arched, midrib-cupped 3D botanical leaf blade with proper UVs
 * pivoting cleanly at the petiole base (0, 0, 0) and extending outward along +Z.
 */
function makeArchedLeafGeo(
  width: number,
  length: number,
  archDrop = 0.18,
  cupDepth = 0.045,
  serrated = false
): THREE.BufferGeometry {
  const segX = 6;
  const segY = 10;
  const geo = new THREE.PlaneGeometry(width, length, segX, segY);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const rawX = pos.getX(i); // [-width/2, width/2]
    const rawY = pos.getY(i); // [-length/2, length/2]
    const v = THREE.MathUtils.clamp((rawY + length / 2) / length, 0, 1); // 0 (base) -> 1 (tip)
    const uNorm = rawX / (width / 2); // -1 -> 1

    // Taper silhouette into natural lance/ovate leaf profile
    const profile =
      Math.sin(Math.pow(v, 0.72) * Math.PI) * (0.35 + 0.65 * (1 - v * 0.45));
    const serration =
      serrated && v > 0.15 && v < 0.92
        ? 1 + Math.sin(v * Math.PI * 12) * 0.08
        : 1;
    const x = rawX * profile * serration;

    // Gentle arch downward along length + V-shaped midrib fold across width
    const archY = Math.sin(v * Math.PI * 0.85) * archDrop * 0.45 - v * v * archDrop;
    const midribCup = Math.abs(uNorm) * cupDepth * (1 - v * 0.35);

    const z = v * length;
    const y = archY + midribCup;

    pos.setXYZ(i, x, y, z);
    uv.setXY(i, (uNorm + 1) * 0.5, v);
  }

  geo.computeVertexNormals();
  return geo;
}

function createLeafVeinTexture(
  baseHex: string,
  veinHex: string,
  tipHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 512, 0, 0);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(0.75, baseHex);
  grad.addColorStop(1, tipHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Fine organic cellular mottling
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(10,30,12,0.05)';
    ctx.beginPath();
    ctx.arc(
      Math.random() * 256,
      Math.random() * 512,
      1.5 + Math.random() * 4,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Central midrib
  const ribGrad = ctx.createLinearGradient(0, 512, 0, 12);
  ribGrad.addColorStop(0, veinHex);
  ribGrad.addColorStop(1, 'rgba(220,245,180,0.35)');
  ctx.strokeStyle = ribGrad;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 512);
  ctx.lineTo(128, 12);
  ctx.stroke();

  // Lateral pinnate veins
  ctx.lineWidth = 2.2;
  for (let y = 460; y > 48; y -= 34) {
    const spread = 95 * Math.sin(((512 - y) / 512) * Math.PI);
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(
        128 + dir * spread * 0.55,
        y - 12,
        128 + dir * spread,
        y - 32
      );
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildPlantSpecimen(
  modelId: SpecimenType,
  textures: GardenTextures
): BuiltPlantSpecimen {
  const group = new THREE.Group();
  const swayParts: THREE.Object3D[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const localTextures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    localTextures.push(t);
    return t;
  };

  // Contact shadow plane on floor
  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.6, 3.6)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.6,
      })
    )
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.01;
  group.add(shadowPlane);

  const isAquatic = modelId === 'lotus-aquatic';
  const isCompost = modelId === 'comfrey-compost';
  const isNursery = modelId === 'cacao-seedling';

  // Sculpted studio pot / planter with chamfered lip & saucer base
  const potPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.92, 0),
    new THREE.Vector2(0.98, 0.06),
    new THREE.Vector2(0.92, 0.09),
    new THREE.Vector2(0.86, 0.1),
    new THREE.Vector2(0.95, 0.42),
    new THREE.Vector2(1.04, 0.47),
    new THREE.Vector2(1.04, 0.56),
    new THREE.Vector2(0.92, 0.56),
    new THREE.Vector2(0.87, 0.47),
    new THREE.Vector2(0, 0.47),
  ];
  const potMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isAquatic
        ? 0x475569
        : isCompost
          ? 0x6b462b
          : isNursery
            ? 0x3b493f
            : 0x9b5735,
      map: isCompost ? textures.wood : textures.stone,
      roughness: isAquatic ? 0.45 : 0.72,
      metalness: isAquatic ? 0.14 : 0.04,
    })
  );
  const pot = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(potPts, 40)), potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  // Decorative terracotta/stone rim ring
  const rimRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.97, 0.025, 8, 36)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: isAquatic ? 0x94a3b8 : 0xb8764b,
        roughness: 0.58,
      })
    )
  );
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 0.49;
  group.add(rimRing);

  // Growing medium (water for aquatic, rich humus mound for soil plants)
  const mediumMat = trackMat(
    isAquatic
      ? new THREE.MeshPhysicalMaterial({
          map: textures.water,
          color: 0x38bdf8,
          roughness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.12,
        })
      : new THREE.MeshStandardMaterial({
          map: textures.soil,
          color: 0x876242,
          roughness: 0.95,
        })
  );
  const mediumDisc = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.89, 0.89, 0.1, 32)),
    mediumMat
  );
  mediumDisc.position.y = 0.48;
  mediumDisc.receiveShadow = true;
  group.add(mediumDisc);

  if (!isAquatic) {
    // Organic mulch chips & rounded soil pebbles on top of humus
    const pebbleGeo = trackGeo(new THREE.DodecahedronGeometry(0.055, 1));
    const pebbleMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9c8c74,
        map: textures.stone,
        roughness: 0.86,
      })
    );
    const mulchGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.016, 0.032));
    const mulchMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.92 })
    );
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.4;
      const r = 0.28 + ((i * 37) % 50) * 0.01;
      if (i % 2 === 0) {
        const pb = new THREE.Mesh(pebbleGeo, pebbleMat);
        pb.position.set(Math.cos(a) * r, 0.535, Math.sin(a) * r);
        pb.scale.set(1.2, 0.55, 0.9);
        pb.rotation.y = a;
        group.add(pb);
      } else {
        const mc = new THREE.Mesh(mulchGeo, mulchMat);
        mc.position.set(Math.cos(a) * r, 0.535, Math.sin(a) * r);
        mc.rotation.set(0.1, a * 1.7, 0.08);
        group.add(mc);
      }
    }

    // Small wooden botanical nameplate stake
    const stakeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xdfc496,
        map: textures.wood,
        roughness: 0.8,
      })
    );
    const stakePost = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.025, 0.26, 0.014)),
      stakeMat
    );
    stakePost.position.set(0.56, 0.62, 0.42);
    stakePost.rotation.set(-0.18, -0.5, 0);
    group.add(stakePost);
    const stakeHead = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.075, 0.018)),
      stakeMat
    );
    stakeHead.position.set(0.56, 0.75, 0.39);
    stakeHead.rotation.set(-0.22, -0.5, 0);
    group.add(stakeHead);
  }

  if (isCompost) {
    const wormMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xc2493d,
        roughness: 0.26,
        clearcoat: 0.7,
      })
    );
    [
      [-0.36, 0.54, 0.25, -0.08, 0.54, 0.39],
      [0.24, 0.54, -0.32, 0.46, 0.55, -0.18],
    ].forEach(([x1, y1, z1, x2, y2, z2]) => {
      const wormCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x1, y1, z1),
        new THREE.Vector3((x1 + x2) * 0.5, y1 + 0.035, (z1 + z2) * 0.5 + 0.06),
        new THREE.Vector3(x2, y2, z2),
      ]);
      group.add(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(wormCurve, 18, 0.022, 8, false)),
          wormMat
        )
      );
    });
  }

  // Rich botanical PBR materials with procedural leaf-vein maps
  const darkLeafTex = trackTex(
    createLeafVeinTexture('#256438', '#98cb6b', '#418f4c')
  );
  const brightLeafTex = trackTex(
    createLeafVeinTexture('#4a9638', '#bfe687', '#7ac74f')
  );
  const limeLeafTex = trackTex(
    createLeafVeinTexture('#74b736', '#e0f5a3', '#a6d94f')
  );
  const bronzeLeafTex = trackTex(
    createLeafVeinTexture('#9c5646', '#d49e7a', '#638c3e')
  );

  const stemMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4d7c2b, roughness: 0.62 })
  );
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6b4b30,
      map: textures.wood,
      roughness: 0.9,
    })
  );
  const leafDarkMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: darkLeafTex,
      roughness: 0.42,
      clearcoat: 0.25,
      clearcoatRoughness: 0.45,
      side: THREE.DoubleSide,
    })
  );
  const leafBrightMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: brightLeafTex,
      roughness: 0.38,
      clearcoat: 0.32,
      clearcoatRoughness: 0.38,
      side: THREE.DoubleSide,
    })
  );
  const leafLimeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: limeLeafTex,
      roughness: 0.36,
      clearcoat: 0.34,
      clearcoatRoughness: 0.35,
      side: THREE.DoubleSide,
    })
  );
  const leafBronzeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: bronzeLeafTex,
      roughness: 0.34,
      clearcoat: 0.4,
      side: THREE.DoubleSide,
    })
  );

  const plantRoot = new THREE.Group();
  plantRoot.position.y = 0.52;
  group.add(plantRoot);

  switch (modelId) {
    case 'mango-tree': {
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.06, 0.45, 0.03),
        new THREE.Vector3(-0.02, 0.95, -0.02),
        new THREE.Vector3(0.02, 1.38, 0),
      ]);
      const trunk = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(trunkCurve, 22, 0.115, 12, false)),
        barkMat
      );
      trunk.castShadow = true;
      plantRoot.add(trunk);

      // Root flare buttresses
      for (let r = 0; r < 4; r++) {
        const ra = (r / 4) * Math.PI * 2 + 0.3;
        const rCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.22, 0),
          new THREE.Vector3(Math.cos(ra) * 0.18, 0.08, Math.sin(ra) * 0.18),
          new THREE.Vector3(Math.cos(ra) * 0.32, 0.01, Math.sin(ra) * 0.32),
        ]);
        plantRoot.add(
          new THREE.Mesh(
            trackGeo(new THREE.TubeGeometry(rCurve, 10, 0.036, 6, false)),
            barkMat
          )
        );
      }

      const branchDirs: [number, number, number][] = [
        [0.52, 1.56, 0.28],
        [-0.48, 1.48, 0.34],
        [0.14, 1.66, -0.5],
        [-0.3, 1.76, -0.26],
      ];
      const mangoGeo = trackGeo(new THREE.SphereGeometry(0.115, 18, 16));
      const mangoMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xf59e0b,
          roughness: 0.28,
          clearcoat: 0.45,
        })
      );
      const mangoBlushMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xea580c,
          roughness: 0.3,
          clearcoat: 0.45,
        })
      );
      const leafGeo = trackGeo(makeArchedLeafGeo(0.18, 0.56, 0.16, 0.035));

      branchDirs.forEach(([bx, by, bz], idx) => {
        const bCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 1.05, 0),
          new THREE.Vector3(bx * 0.55, by - 0.14, bz * 0.55),
          new THREE.Vector3(bx, by, bz),
        ]);
        const br = new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(bCurve, 14, 0.045, 8, false)),
          barkMat
        );
        br.castShadow = true;
        plantRoot.add(br);

        const cluster = new THREE.Group();
        cluster.position.set(bx, by, bz);
        for (let l = 0; l < 9; l++) {
          const a = (l / 9) * Math.PI * 2;
          const lf = new THREE.Mesh(
            leafGeo,
            l % 3 === 0 ? leafBronzeMat : l % 2 === 0 ? leafDarkMat : leafBrightMat
          );
          lf.rotation.order = 'YXZ';
          lf.rotation.y = a;
          lf.rotation.x = 0.28 + (l % 3) * 0.18;
          lf.castShadow = true;
          cluster.add(lf);
        }

        // Hanging mango stem + kidney-shaped fruit
        const fStem = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.008, 0.01, 0.24, 6)),
          stemMat
        );
        fStem.position.set(0.08, -0.1, 0.06);
        cluster.add(fStem);

        const mango = new THREE.Mesh(
          mangoGeo,
          idx % 2 === 0 ? mangoMat : mangoBlushMat
        );
        mango.scale.set(0.82, 1.32, 0.88);
        mango.position.set(0.08, -0.25, 0.06);
        mango.rotation.z = 0.18;
        mango.castShadow = true;
        cluster.add(mango);

        plantRoot.add(cluster);
        swayParts.push(cluster);
      });
      break;
    }

    case 'papaya-tree': {
      // Ringed hollow-scarred papaya trunk + palmate umbrella crown + clustered fruit
      const trunkPts = [
        new THREE.Vector2(0.16, 0),
        new THREE.Vector2(0.135, 0.4),
        new THREE.Vector2(0.115, 0.9),
        new THREE.Vector2(0.095, 1.4),
        new THREE.Vector2(0.075, 1.68),
      ];
      const trunkMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x7e8762, roughness: 0.85 })
      );
      const trunk = new THREE.Mesh(
        trackGeo(new THREE.LatheGeometry(trunkPts, 14)),
        trunkMat
      );
      trunk.castShadow = true;
      plantRoot.add(trunk);

      // Trunk leaf-scar rings
      for (let ry = 0.2; ry < 1.35; ry += 0.16) {
        const ring = new THREE.Mesh(
          trackGeo(
            new THREE.TorusGeometry(0.135 - ry * 0.04, 0.01, 6, 16)
          ),
          barkMat
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = ry;
        plantRoot.add(ring);
      }

      // Clustered oblong green & ripening orange papayas hugging upper trunk
      const papGeo = trackGeo(new THREE.SphereGeometry(0.125, 16, 14));
      const papGreen = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x568f31,
          roughness: 0.35,
          clearcoat: 0.35,
        })
      );
      const papRipe = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xf97316,
          roughness: 0.32,
          clearcoat: 0.4,
        })
      );
      for (let p = 0; p < 7; p++) {
        const a = (p / 7) * Math.PI * 2;
        const y = 1.05 + (p % 3) * 0.14;
        const pap = new THREE.Mesh(papGeo, p < 3 ? papRipe : papGreen);
        pap.scale.set(0.75, 1.38, 0.75);
        pap.position.set(Math.cos(a) * 0.17, y, Math.sin(a) * 0.17);
        pap.rotation.set(Math.sin(a) * 0.25, a, -Math.cos(a) * 0.25);
        pap.castShadow = true;
        plantRoot.add(pap);
      }

      // 8 long hollow petioles + 5-finger palmate umbrella leaves
      const lobeGeo = trackGeo(makeArchedLeafGeo(0.14, 0.44, 0.12, 0.025, true));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const arm = new THREE.Group();
        arm.position.set(0, 1.56 + (i % 2) * 0.1, 0);
        arm.rotation.y = a;

        const petioleCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, 0.18, 0.34),
          new THREE.Vector3(0, 0.14, 0.64),
        ]);
        arm.add(
          new THREE.Mesh(
            trackGeo(new THREE.TubeGeometry(petioleCurve, 12, 0.018, 6, false)),
            stemMat
          )
        );

        const palmHead = new THREE.Group();
        palmHead.position.set(0, 0.14, 0.64);
        for (let f = -2; f <= 2; f++) {
          const lobe = new THREE.Mesh(
            lobeGeo,
            i % 2 === 0 ? leafBrightMat : leafDarkMat
          );
          lobe.rotation.y = f * 0.52;
          lobe.rotation.x = 0.25;
          lobe.scale.setScalar(1 - Math.abs(f) * 0.14);
          lobe.castShadow = true;
          palmHead.add(lobe);
        }
        arm.add(palmHead);
        plantRoot.add(arm);
        swayParts.push(arm);
      }
      break;
    }

    case 'tomato-chili': {
      // Bamboo trellis stake + branching stems + tomatoes + red chili peppers
      const stake = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.024, 0.03, 1.75, 8)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xb79b5c, roughness: 0.72 }))
      );
      stake.position.set(-0.08, 0.87, -0.05);
      stake.castShadow = true;
      plantRoot.add(stake);

      const mainCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.02, 0, 0.02),
        new THREE.Vector3(-0.02, 0.55, 0.05),
        new THREE.Vector3(0.05, 1.15, -0.02),
        new THREE.Vector3(-0.03, 1.62, 0.04),
      ]);
      plantRoot.add(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(mainCurve, 22, 0.032, 8, false)),
          stemMat
        )
      );

      const leafGeo = trackGeo(makeArchedLeafGeo(0.15, 0.36, 0.1, 0.02, true));
      const tomatoMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xe03e2d,
          roughness: 0.2,
          clearcoat: 0.75,
        })
      );
      const tomatoAmberMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xf59e0b,
          roughness: 0.24,
          clearcoat: 0.65,
        })
      );
      const chiliMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xdc2626,
          roughness: 0.22,
          clearcoat: 0.7,
        })
      );
      const flowerMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
      );

      for (let b = 0; b < 6; b++) {
        const a = (b / 6) * Math.PI * 2 + 0.4;
        const y = 0.36 + b * 0.21;
        const branch = new THREE.Group();
        branch.position.set(0, y, 0);
        branch.rotation.y = a;

        const twig = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.012, 0.018, 0.52, 6)),
          stemMat
        );
        twig.rotation.x = 1.08;
        twig.position.set(0, 0.12, 0.22);
        branch.add(twig);

        for (let l = 0; l < 4; l++) {
          const lf = new THREE.Mesh(
            leafGeo,
            l % 2 === 0 ? leafBrightMat : leafDarkMat
          );
          lf.position.set((l % 2 ? 1 : -1) * 0.06, 0.1 + l * 0.03, 0.14 + l * 0.1);
          lf.rotation.y = l % 2 ? 0.6 : -0.6;
          lf.rotation.x = 0.25;
          branch.add(lf);
        }

        if (b % 2 === 0) {
          // Tomato truss cluster
          const tom = new THREE.Mesh(
            trackGeo(new THREE.SphereGeometry(0.11, 14, 14)),
            b === 4 ? tomatoAmberMat : tomatoMat
          );
          tom.scale.set(1.08, 0.88, 1.08);
          tom.position.set(0.04, 0.02, 0.38);
          tom.castShadow = true;
          branch.add(tom);
          const calyx = new THREE.Mesh(
            trackGeo(new THREE.ConeGeometry(0.04, 0.05, 5)),
            leafDarkMat
          );
          calyx.position.set(0.04, 0.11, 0.38);
          branch.add(calyx);
        } else {
          // Curved glossy red chili pod + yellow star blossom
          const chiliCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.08, 0.36),
            new THREE.Vector3(0.02, -0.04, 0.39),
            new THREE.Vector3(0.05, -0.15, 0.35),
          ]);
          const chili = new THREE.Mesh(
            trackGeo(new THREE.TubeGeometry(chiliCurve, 10, 0.024, 8, false)),
            chiliMat
          );
          branch.add(chili);
          const fl = new THREE.Mesh(
            trackGeo(new THREE.DodecahedronGeometry(0.036, 0)),
            flowerMat
          );
          fl.position.set(-0.05, 0.18, 0.44);
          branch.add(fl);
        }
        plantRoot.add(branch);
        swayParts.push(branch);
      }
      break;
    }

    case 'eggplant-bush': {
      // Fuzzy purple-tinted stem + broad lobed leaves + glossy violet eggplants
      const purpleStemMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x5c475f, roughness: 0.72 })
      );
      const stalk = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.04, 0.06, 1.15, 10)),
        purpleStemMat
      );
      stalk.position.y = 0.58;
      stalk.castShadow = true;
      plantRoot.add(stalk);

      const broadLeaf = trackGeo(makeArchedLeafGeo(0.32, 0.62, 0.16, 0.04, true));
      const aubergineMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x4c1d95,
          roughness: 0.16,
          clearcoat: 0.85,
          clearcoatRoughness: 0.15,
        })
      );
      const starFlowerMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.45 })
      );

      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const br = new THREE.Group();
        br.position.set(0, 0.45 + (i % 3) * 0.24, 0);
        br.rotation.y = a;

        const lf = new THREE.Mesh(
          broadLeaf,
          i % 2 === 0 ? leafDarkMat : leafBrightMat
        );
        lf.position.set(0, 0.04, 0.06);
        lf.rotation.x = 0.22;
        lf.castShadow = true;
        br.add(lf);

        if (i % 2 === 0) {
          // Glossy teardrop eggplant with green calyx cap
          const bodyPts = [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.095, 0.08),
            new THREE.Vector2(0.11, 0.22),
            new THREE.Vector2(0.065, 0.36),
            new THREE.Vector2(0.025, 0.42),
            new THREE.Vector2(0, 0.42),
          ];
          const fruit = new THREE.Mesh(
            trackGeo(new THREE.LatheGeometry(bodyPts, 16)),
            aubergineMat
          );
          fruit.position.set(0, -0.44, 0.32);
          fruit.castShadow = true;
          br.add(fruit);

          const cap = new THREE.Mesh(
            trackGeo(new THREE.ConeGeometry(0.065, 0.08, 6)),
            leafDarkMat
          );
          cap.position.set(0, -0.02, 0.32);
          br.add(cap);
        } else {
          const fl = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.07, 0.02, 0.04, 5)),
            starFlowerMat
          );
          fl.position.set(0, 0.05, 0.38);
          fl.rotation.x = 0.9;
          br.add(fl);
        }

        plantRoot.add(br);
        swayParts.push(br);
      }
      break;
    }

    case 'lemongrass-clump': {
      // Bulbous magenta-cream culm bases + 28 arched ribbon blades + red ginger rhizome
      const sheathMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xd9e8b5, roughness: 0.55 })
      );
      const rhizomeMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xb9383c, roughness: 0.72 })
      );
      const ribbonGeo = trackGeo(makeArchedLeafGeo(0.065, 1.38, 0.34, 0.025));

      // Visible red ginger rhizome edge at soil surface
      const rhizome = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.065, 0.22, 6, 10)),
        rhizomeMat
      );
      rhizome.position.set(-0.34, 0.05, 0.22);
      rhizome.rotation.set(Math.PI / 2.2, 0.4, 0.3);
      plantRoot.add(rhizome);

      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = i < 5 ? 0.08 : 0.22;
        const stalk = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.032, 0.048, 0.36, 8)),
          sheathMat
        );
        stalk.position.set(Math.cos(a) * r, 0.16, Math.sin(a) * r);
        stalk.rotation.z = -Math.cos(a) * 0.14;
        stalk.rotation.x = Math.sin(a) * 0.14;
        plantRoot.add(stalk);
      }

      for (let b = 0; b < 26; b++) {
        const a = (b / 26) * Math.PI * 2 * 2.2;
        const r = b < 10 ? 0.1 : 0.23;
        const blade = new THREE.Mesh(
          ribbonGeo,
          b % 3 === 0 ? leafLimeMat : b % 2 === 0 ? leafBrightMat : leafDarkMat
        );
        blade.position.set(Math.cos(a) * r, 0.24, Math.sin(a) * r);
        blade.rotation.order = 'YXZ';
        blade.rotation.y = a;
        blade.rotation.x = -0.78 + (b % 5) * 0.12;
        blade.scale.setScalar(0.82 + (b % 4) * 0.1);
        blade.castShadow = true;
        plantRoot.add(blade);
        swayParts.push(blade);
      }
      break;
    }

    case 'lotus-aquatic': {
      // Floating lily pads + velvety Azolla cluster pads + multi-petal lotus + seed pod
      const padGeo = trackGeo(
        new THREE.CylinderGeometry(0.4, 0.4, 0.022, 28, 1, false, 0.28, Math.PI * 1.85)
      );
      [
        [-0.38, 0.02, 0.2, 0.4],
        [0.4, 0.025, 0.18, 2.2],
        [0.05, 0.02, -0.44, 4.1],
      ].forEach(([x, y, z, rot]) => {
        const pad = new THREE.Mesh(padGeo, leafBrightMat);
        pad.position.set(x, y, z);
        pad.rotation.y = rot;
        pad.receiveShadow = true;
        plantRoot.add(pad);
        swayParts.push(pad);
      });

      // Azolla floating fern clusters on water surface
      const azollaGeo = trackGeo(new THREE.IcosahedronGeometry(0.055, 0));
      for (let az = 0; az < 18; az++) {
        const a = az * 0.72;
        const r = 0.22 + (az % 5) * 0.11;
        const fr = new THREE.Mesh(
          azollaGeo,
          az % 2 === 0 ? leafLimeMat : leafBrightMat
        );
        fr.scale.set(1.2, 0.32, 1.1);
        fr.position.set(Math.cos(a) * r, 0.015, Math.sin(a) * r);
        plantRoot.add(fr);
      }

      const stalkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.05, 0.52, 0.04),
        new THREE.Vector3(0, 1.12, 0),
      ]);
      plantRoot.add(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(stalkCurve, 20, 0.032, 8, false)),
          stemMat
        )
      );

      const bloom = new THREE.Group();
      bloom.position.set(0, 1.14, 0);
      const petalGeo = trackGeo(makeArchedLeafGeo(0.2, 0.46, 0.12, 0.05));
      const petalMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xf472b6,
          roughness: 0.34,
          clearcoat: 0.2,
          side: THREE.DoubleSide,
        })
      );
      const innerMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xfdf2f8,
          roughness: 0.3,
          side: THREE.DoubleSide,
        })
      );
      for (let ring = 0; ring < 3; ring++) {
        const count = ring === 0 ? 10 : ring === 1 ? 8 : 6;
        for (let p = 0; p < count; p++) {
          const pet = new THREE.Mesh(
            petalGeo,
            ring === 0 ? petalMat : innerMat
          );
          pet.rotation.order = 'YXZ';
          pet.rotation.y = (p / count) * Math.PI * 2 + ring * 0.35;
          pet.rotation.x = ring === 0 ? 0.18 : ring === 1 ? -0.18 : -0.58;
          pet.scale.setScalar(1 - ring * 0.16);
          bloom.add(pet);
        }
      }
      bloom.add(
        new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.11, 0.06, 0.13, 14)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48 }))
        )
      );
      plantRoot.add(bloom);
      swayParts.push(bloom);
      break;
    }

    case 'passionfruit-vine': {
      const archCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.56, 0, 0),
        new THREE.Vector3(-0.52, 1.18, 0),
        new THREE.Vector3(0, 1.68, 0),
        new THREE.Vector3(0.52, 1.18, 0),
        new THREE.Vector3(0.56, 0, 0),
      ]);
      plantRoot.add(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(archCurve, 34, 0.045, 8, false)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0xa3be5f, roughness: 0.52 }))
        )
      );
      const vinePts: THREE.Vector3[] = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const base = archCurve.getPoint(t);
        const angle = t * Math.PI * 8;
        vinePts.push(
          new THREE.Vector3(
            base.x + Math.cos(angle) * 0.08,
            base.y,
            base.z + Math.sin(angle) * 0.08
          )
        );
      }
      plantRoot.add(
        new THREE.Mesh(
          trackGeo(
            new THREE.TubeGeometry(
              new THREE.CatmullRomCurve3(vinePts),
              60,
              0.025,
              6,
              false
            )
          ),
          stemMat
        )
      );

      const leafGeo = trackGeo(makeArchedLeafGeo(0.26, 0.42, 0.12, 0.03, true));
      const fruitGeo = trackGeo(new THREE.SphereGeometry(0.125, 16, 16));
      const fruitMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x6d28d9,
          roughness: 0.22,
          clearcoat: 0.65,
        })
      );
      const coronaMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xe9d5ff, roughness: 0.4 })
      );

      for (let i = 4; i < 36; i += 3) {
        const p = archCurve.getPoint(i / 40);
        const lf = new THREE.Mesh(
          leafGeo,
          i % 2 === 0 ? leafBrightMat : leafDarkMat
        );
        lf.position.copy(p);
        lf.rotation.set(0.25 + (i % 3) * 0.18, i * 0.9, 0);
        lf.castShadow = true;
        plantRoot.add(lf);
        swayParts.push(lf);

        if (i % 9 === 0) {
          const fr = new THREE.Mesh(fruitGeo, fruitMat);
          fr.position.set(p.x, p.y - 0.18, p.z + 0.08);
          fr.castShadow = true;
          plantRoot.add(fr);
        } else if (i % 6 === 0) {
          const fl = new THREE.Mesh(
            trackGeo(new THREE.TorusGeometry(0.065, 0.02, 6, 14)),
            coronaMat
          );
          fl.position.set(p.x, p.y + 0.06, p.z + 0.12);
          plantRoot.add(fl);
        }
      }
      break;
    }

    case 'kale-rosette': {
      const leafGeo = trackGeo(makeArchedLeafGeo(0.36, 0.86, 0.2, 0.06, true));
      const dewMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xe0f7ff,
          roughness: 0.05,
          clearcoat: 1,
          transparent: true,
          opacity: 0.85,
        })
      );
      [
        { count: 8, tilt: 0.2, scale: 1.14, y: 0.06, mat: leafDarkMat },
        { count: 7, tilt: -0.15, scale: 0.94, y: 0.13, mat: leafBrightMat },
        { count: 5, tilt: -0.52, scale: 0.66, y: 0.2, mat: leafLimeMat },
      ].forEach((tier, tIdx) => {
        for (let i = 0; i < tier.count; i++) {
          const lf = new THREE.Mesh(leafGeo, tier.mat);
          lf.position.set(0, tier.y, 0);
          lf.rotation.order = 'YXZ';
          lf.rotation.y = (i / tier.count) * Math.PI * 2 + tIdx * 0.45;
          lf.rotation.x = tier.tilt;
          lf.scale.setScalar(tier.scale);
          lf.castShadow = true;
          plantRoot.add(lf);
          swayParts.push(lf);

          if (tIdx === 1 && i % 2 === 0) {
            const dew = new THREE.Mesh(
              trackGeo(new THREE.SphereGeometry(0.024, 10, 10)),
              dewMat
            );
            const a = lf.rotation.y;
            dew.position.set(Math.sin(a) * 0.42, 0.24, Math.cos(a) * 0.42);
            plantRoot.add(dew);
          }
        }
      });
      break;
    }

    case 'basil-rosemary': {
      const leafGeo = trackGeo(makeArchedLeafGeo(0.22, 0.4, 0.09, 0.045));
      const blossomMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.5 })
      );
      [
        [0, 0, 1.2],
        [-0.3, 0.16, 0.95],
        [0.28, 0.18, 0.98],
        [0.14, -0.28, 0.9],
      ].forEach(([sx, sz, h], sIdx) => {
        const stem = new THREE.Group();
        stem.position.set(sx, 0, sz);
        const stalk = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.022, 0.036, 1.08 * h, 6)),
          stemMat
        );
        stalk.position.y = 0.54 * h;
        stalk.castShadow = true;
        stem.add(stalk);
        for (let lv = 0; lv < 5; lv++) {
          const yPos = (0.24 + lv * 0.18) * h;
          for (let side = 0; side < 2; side++) {
            const lf = new THREE.Mesh(
              leafGeo,
              sIdx % 2 === 0 ? leafBrightMat : leafDarkMat
            );
            lf.position.set(0, yPos, 0);
            lf.rotation.order = 'YXZ';
            lf.rotation.y = lv * (Math.PI / 2) + side * Math.PI;
            lf.rotation.x = 0.15;
            lf.scale.setScalar(0.95 - lv * 0.12);
            stem.add(lf);
          }
        }
        // Top basil flower spike
        const spike = new THREE.Mesh(
          trackGeo(new THREE.ConeGeometry(0.04, 0.18, 6)),
          blossomMat
        );
        spike.position.y = 1.12 * h;
        stem.add(spike);

        plantRoot.add(stem);
        swayParts.push(stem);
      });
      break;
    }

    case 'comfrey-compost': {
      const broadLeaf = trackGeo(makeArchedLeafGeo(0.34, 0.98, 0.3, 0.05));
      for (let i = 0; i < 10; i++) {
        const lf = new THREE.Mesh(
          broadLeaf,
          i % 2 === 0 ? leafDarkMat : leafBrightMat
        );
        lf.position.set(0, 0.05 + (i % 2) * 0.07, 0);
        lf.rotation.order = 'YXZ';
        lf.rotation.y = (i / 10) * Math.PI * 2;
        lf.rotation.x = -0.1 + (i % 3) * 0.12;
        lf.castShadow = true;
        plantRoot.add(lf);
        swayParts.push(lf);
      }
      const flCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.06, 0.78, 0.04),
        new THREE.Vector3(0.2, 1.36, 0.06),
        new THREE.Vector3(0.36, 1.24, 0.08),
      ]);
      plantRoot.add(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(flCurve, 22, 0.026, 8, false)),
          stemMat
        )
      );
      const bellMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.36 })
      );
      for (let b = 0; b < 6; b++) {
        const bell = new THREE.Mesh(
          trackGeo(new THREE.ConeGeometry(0.058, 0.13, 10)),
          bellMat
        );
        bell.position.set(
          0.18 + b * 0.042,
          1.26 - b * 0.032,
          0.06 + (b % 2) * 0.05
        );
        plantRoot.add(bell);
      }
      break;
    }

    case 'cacao-seedling': {
      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-0.04, 0.46, 0.02),
        new THREE.Vector3(0.03, 0.94, -0.02),
        new THREE.Vector3(0, 1.32, 0),
      ]);
      plantRoot.add(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(stemCurve, 20, 0.036, 8, false)),
          barkMat
        )
      );
      const cotGeo = trackGeo(new THREE.SphereGeometry(0.14, 12, 10));
      [-1, 1].forEach((dir) => {
        const cot = new THREE.Mesh(cotGeo, leafLimeMat);
        cot.position.set(dir * 0.16, 0.56, 0);
        cot.scale.set(1.3, 0.3, 0.8);
        cot.rotation.z = -dir * 0.25;
        plantRoot.add(cot);
      });
      const trueLeafGeo = trackGeo(makeArchedLeafGeo(0.24, 0.7, 0.2, 0.035));
      for (let i = 0; i < 6; i++) {
        const lf = new THREE.Mesh(
          trueLeafGeo,
          i < 3 ? leafBrightMat : leafBronzeMat
        );
        lf.position.set(0, 1.05 + (i % 2) * 0.18, 0);
        lf.rotation.order = 'YXZ';
        lf.rotation.y = (i / 6) * Math.PI * 2;
        lf.rotation.x = 0.15;
        lf.castShadow = true;
        plantRoot.add(lf);
        swayParts.push(lf);
      }
      break;
    }

    case 'vetiver-grass': {
      // Exposed deep fibrous roots at soil rim + arching dense grass fountain
      const rootMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xa67c4e, roughness: 0.9 })
      );
      for (let rt = 0; rt < 10; rt++) {
        const ra = (rt / 10) * Math.PI * 2;
        const rCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(ra) * 0.12, 0.04, Math.sin(ra) * 0.12),
          new THREE.Vector3(Math.cos(ra) * 0.28, -0.02, Math.sin(ra) * 0.28),
          new THREE.Vector3(Math.cos(ra) * 0.36, -0.14, Math.sin(ra) * 0.36),
        ]);
        plantRoot.add(
          new THREE.Mesh(
            trackGeo(new THREE.TubeGeometry(rCurve, 10, 0.014, 5, false)),
            rootMat
          )
        );
      }

      const bladeGeo = trackGeo(makeArchedLeafGeo(0.06, 1.52, 0.35, 0.02));
      for (let i = 0; i < 28; i++) {
        const ring = i < 12 ? 0.12 : 0.28;
        const a = (i / 28) * Math.PI * 2 * 2.1;
        const blade = new THREE.Mesh(
          bladeGeo,
          i % 3 === 0 ? leafLimeMat : i % 2 === 0 ? leafBrightMat : leafDarkMat
        );
        blade.position.set(Math.cos(a) * ring, 0.02, Math.sin(a) * ring);
        blade.rotation.order = 'YXZ';
        blade.rotation.y = a;
        blade.rotation.x = -0.82 + (i % 5) * 0.12;
        blade.scale.set(1, 0.8 + (i % 4) * 0.12, 1);
        blade.castShadow = true;
        plantRoot.add(blade);
        swayParts.push(blade);
      }
      break;
    }

    case 'marigold-refugia': {
      const leafGeo = trackGeo(makeArchedLeafGeo(0.14, 0.4, 0.1, 0.02, true));
      const petalMat1 = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
      );
      const petalMat2 = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.42 })
      );
      [
        [0, 1.12, 0],
        [-0.36, 0.9, 0.22],
        [0.34, 0.94, -0.18],
        [0.12, 0.84, 0.36],
      ].forEach(([fx, fy, fz], idx) => {
        const sCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(fx * 0.5, fy * 0.55, fz * 0.5),
          new THREE.Vector3(fx, fy, fz),
        ]);
        plantRoot.add(
          new THREE.Mesh(
            trackGeo(new THREE.TubeGeometry(sCurve, 12, 0.024, 6, false)),
            stemMat
          )
        );
        const head = new THREE.Group();
        head.position.set(fx, fy, fz);
        for (let p = 0; p < 14; p++) {
          const puff = new THREE.Mesh(
            trackGeo(new THREE.DodecahedronGeometry(0.1, 0)),
            (p + idx) % 2 === 0 ? petalMat1 : petalMat2
          );
          const a = (p / 14) * Math.PI * 2;
          puff.position.set(
            Math.cos(a) * 0.095,
            (p % 3) * 0.038,
            Math.sin(a) * 0.095
          );
          head.add(puff);
        }
        head.add(
          new THREE.Mesh(
            trackGeo(new THREE.SphereGeometry(0.1, 10, 10)),
            petalMat2
          )
        );
        plantRoot.add(head);
        swayParts.push(head);
        for (let l = 0; l < 4; l++) {
          const lf = new THREE.Mesh(leafGeo, leafBrightMat);
          lf.position.set(fx * 0.55, fy * 0.48, fz * 0.55);
          lf.rotation.set(0.15, l * 1.6 + idx, 0);
          plantRoot.add(lf);
        }
      });
      break;
    }

    case 'sweet-potato-cover': {
      const tuberMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x9d174d,
          roughness: 0.62,
          clearcoat: 0.15,
        })
      );
      const tuberGeo = trackGeo(new THREE.CapsuleGeometry(0.12, 0.25, 6, 14));
      [-0.25, 0.24].forEach((tx, idx) => {
        const tuber = new THREE.Mesh(tuberGeo, tuberMat);
        tuber.position.set(tx, 0.05, idx === 0 ? 0.16 : -0.18);
        tuber.rotation.set(Math.PI / 2.3, idx * 0.8, 0.4);
        plantRoot.add(tuber);
      });
      const heartLeaf = trackGeo(makeArchedLeafGeo(0.28, 0.46, 0.11, 0.035));
      for (let v = 0; v < 5; v++) {
        const a = (v / 5) * Math.PI * 2;
        const vCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.06, 0),
          new THREE.Vector3(Math.cos(a) * 0.5, 0.16, Math.sin(a) * 0.5),
          new THREE.Vector3(Math.cos(a) * 1.05, 0.04, Math.sin(a) * 1.05),
          new THREE.Vector3(Math.cos(a) * 1.18, -0.24, Math.sin(a) * 1.18),
        ]);
        plantRoot.add(
          new THREE.Mesh(
            trackGeo(new THREE.TubeGeometry(vCurve, 18, 0.02, 6, false)),
            stemMat
          )
        );
        for (let k = 1; k <= 4; k++) {
          const lf = new THREE.Mesh(
            heartLeaf,
            k % 2 === 0 ? leafBrightMat : leafLimeMat
          );
          lf.position.copy(vCurve.getPoint(k / 4));
          lf.rotation.set(0.2, a + (k % 2 ? 0.5 : -0.5), 0);
          lf.scale.setScalar(0.86);
          plantRoot.add(lf);
          swayParts.push(lf);
        }
      }
      break;
    }

    case 'banana-circle': {
      const pseudoMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.62 })
      );
      const bananaMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xfacc15,
          roughness: 0.34,
          clearcoat: 0.3,
        })
      );
      const heartMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.45 })
      );
      const paddleGeo = trackGeo(makeArchedLeafGeo(0.38, 1.24, 0.34, 0.06));
      [
        [0, 0, 1.0],
        [-0.32, 0.25, 0.72],
        [0.3, -0.22, 0.65],
      ].forEach(([bx, bz, sc], idx) => {
        const st = new THREE.Mesh(
          trackGeo(
            new THREE.CylinderGeometry(0.08 * sc, 0.145 * sc, 1.25 * sc, 14)
          ),
          pseudoMat
        );
        st.position.set(bx, 0.62 * sc, bz);
        st.castShadow = true;
        plantRoot.add(st);

        const crown = new THREE.Group();
        crown.position.set(bx, 1.2 * sc, bz);
        for (let l = 0; l < 7; l++) {
          const lf = new THREE.Mesh(
            paddleGeo,
            l % 2 === 0 ? leafBrightMat : leafDarkMat
          );
          lf.rotation.order = 'YXZ';
          lf.rotation.y = (l / 7) * Math.PI * 2 + idx;
          lf.rotation.x = -0.35 + (l % 2) * 0.25;
          lf.scale.setScalar(sc * 0.9);
          lf.castShadow = true;
          crown.add(lf);
        }
        if (idx === 0) {
          for (let f = 0; f < 6; f++) {
            const b = new THREE.Mesh(
              trackGeo(new THREE.CapsuleGeometry(0.038, 0.15, 4, 8)),
              bananaMat
            );
            b.position.set(0.18, -0.15 - f * 0.045, (f - 2.5) * 0.055);
            b.rotation.z = 0.45;
            crown.add(b);
          }
          // Purple banana heart (jantung pisang) below bunch
          const heart = new THREE.Mesh(
            trackGeo(new THREE.ConeGeometry(0.075, 0.22, 10)),
            heartMat
          );
          heart.position.set(0.18, -0.52, 0);
          heart.rotation.x = Math.PI;
          crown.add(heart);
        }
        plantRoot.add(crown);
        swayParts.push(crown);
      });
      break;
    }

    case 'cassava-plant': {
      const tuberMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x8c5a3c, roughness: 0.85 })
      );
      for (let t = 0; t < 5; t++) {
        const ta = (t / 5) * Math.PI * 2;
        const tuber = new THREE.Mesh(
          trackGeo(new THREE.CapsuleGeometry(0.08, 0.3, 5, 10)),
          tuberMat
        );
        tuber.position.set(Math.cos(ta) * 0.25, 0.045, Math.sin(ta) * 0.25);
        tuber.rotation.set(Math.PI / 2.2, ta, 0);
        plantRoot.add(tuber);
      }
      const fingerGeo = trackGeo(makeArchedLeafGeo(0.095, 0.48, 0.12, 0.015));
      [
        [0, 0, 1.32],
        [-0.22, 0.18, 1.06],
        [0.24, -0.12, 1.14],
      ].forEach(([sx, sz, h]) => {
        const stalk = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.032, 0.046, h, 8)),
          barkMat
        );
        stalk.position.set(sx, h / 2, sz);
        stalk.castShadow = true;
        plantRoot.add(stalk);
        const top = new THREE.Group();
        top.position.set(sx, h, sz);
        for (let f = 0; f < 6; f++) {
          const fin = new THREE.Mesh(
            fingerGeo,
            f % 2 === 0 ? leafBrightMat : leafDarkMat
          );
          fin.rotation.order = 'YXZ';
          fin.rotation.y = (f / 6) * Math.PI * 2;
          fin.rotation.x = 0.15;
          top.add(fin);
        }
        plantRoot.add(top);
        swayParts.push(top);
      });
      break;
    }

    case 'peanut-legume': {
      const podMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xd9b98a, roughness: 0.82 })
      );
      for (let p = 0; p < 6; p++) {
        const pa = (p / 6) * Math.PI * 2;
        const pod = new THREE.Mesh(
          trackGeo(new THREE.CapsuleGeometry(0.045, 0.13, 4, 8)),
          podMat
        );
        pod.position.set(Math.cos(pa) * 0.26, 0.035, Math.sin(pa) * 0.26);
        pod.rotation.x = Math.PI / 2;
        plantRoot.add(pod);
      }
      const leafGeo = trackGeo(makeArchedLeafGeo(0.16, 0.3, 0.08, 0.02));
      const flMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38 })
      );
      for (let b = 0; b < 7; b++) {
        const a = (b / 7) * Math.PI * 2;
        const branch = new THREE.Group();
        branch.position.set(Math.cos(a) * 0.14, 0.04, Math.sin(a) * 0.14);
        for (let k = 0; k < 4; k++) {
          const lf = new THREE.Mesh(
            leafGeo,
            k % 2 === 0 ? leafBrightMat : leafLimeMat
          );
          lf.position.set(
            Math.cos(a) * k * 0.09,
            0.14 + k * 0.08,
            Math.sin(a) * k * 0.09
          );
          lf.rotation.set(0.12, a + k * 0.8, 0);
          branch.add(lf);
        }
        const fl = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(0.052, 8, 8)),
          flMat
        );
        fl.position.set(Math.cos(a) * 0.25, 0.38, Math.sin(a) * 0.25);
        branch.add(fl);
        plantRoot.add(branch);
        swayParts.push(branch);
      }
      break;
    }

    case 'bamboo-clump': {
      const culmMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x9ab85d,
          roughness: 0.38,
          clearcoat: 0.25,
        })
      );
      const nodeMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x6f873a, roughness: 0.62 })
      );
      const bladeGeo = trackGeo(makeArchedLeafGeo(0.065, 0.46, 0.12, 0.015));
      [
        [0, 0, 1.78],
        [-0.24, 0.16, 1.52],
        [0.24, 0.12, 1.62],
        [-0.14, -0.24, 1.38],
        [0.18, -0.22, 1.48],
      ].forEach(([cx, cz, h], idx) => {
        const culm = new THREE.Group();
        culm.position.set(cx, 0, cz);
        const pole = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.042, 0.056, h, 12)),
          culmMat
        );
        pole.position.y = h / 2;
        pole.castShadow = true;
        culm.add(pole);
        for (let ny = 0.35; ny < h; ny += 0.36) {
          const ring = new THREE.Mesh(
            trackGeo(new THREE.TorusGeometry(0.05, 0.012, 6, 12)),
            nodeMat
          );
          ring.rotation.x = Math.PI / 2;
          ring.position.y = ny;
          culm.add(ring);
        }
        for (let l = 0; l < 6; l++) {
          const lf = new THREE.Mesh(
            bladeGeo,
            l % 2 === 0 ? leafBrightMat : leafLimeMat
          );
          lf.position.y = h - 0.14 - (l % 2) * 0.16;
          lf.rotation.set(0.18, (l / 6) * Math.PI * 2 + idx, 0);
          culm.add(lf);
        }
        plantRoot.add(culm);
        swayParts.push(culm);
      });
      break;
    }

    case 'mulch-tree': {
      // Moringa / Gliricidia tree with bi-pinnate sprays & hanging green moringa pods
      const trunk = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.06, 0.105, 1.38, 12)),
        barkMat
      );
      trunk.position.y = 0.69;
      trunk.castShadow = true;
      plantRoot.add(trunk);

      const leafletGeo = trackGeo(makeArchedLeafGeo(0.1, 0.25, 0.05, 0.015));
      const podGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.012, 0.44, 6));
      for (let b = 0; b < 6; b++) {
        const a = (b / 6) * Math.PI * 2;
        const spray = new THREE.Group();
        spray.position.set(0, 1.15 + (b % 2) * 0.18, 0);
        spray.rotation.y = a;
        const twig = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.014, 0.024, 0.68, 6)),
          stemMat
        );
        twig.rotation.z = -1.1;
        twig.position.set(0.28, 0.14, 0);
        spray.add(twig);
        for (let k = 0; k < 6; k++) {
          const lf = new THREE.Mesh(
            leafletGeo,
            k % 2 === 0 ? leafBrightMat : leafLimeMat
          );
          lf.position.set(
            0.15 + k * 0.08,
            0.08 + k * 0.035,
            (k % 2 ? 1 : -1) * 0.07
          );
          lf.rotation.set(0.2, k % 2 ? 0.8 : -0.8, 0);
          spray.add(lf);
        }
        if (b % 2 === 0) {
          const pod = new THREE.Mesh(podGeo, leafDarkMat);
          pod.position.set(0.38, -0.1, 0.02);
          spray.add(pod);
        }
        plantRoot.add(spray);
        swayParts.push(spray);
      }
      break;
    }

    case 'solar-house-garden': {
      // Porch planter with variegated pothos & thick Cuban oregano leaves
      const leafGeo = trackGeo(makeArchedLeafGeo(0.24, 0.42, 0.14, 0.04));
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const lf = new THREE.Mesh(
          leafGeo,
          i % 2 === 0 ? leafBrightMat : leafLimeMat
        );
        lf.position.set(
          Math.cos(a) * 0.16,
          0.14 + (i % 3) * 0.12,
          Math.sin(a) * 0.16
        );
        lf.rotation.order = 'YXZ';
        lf.rotation.y = a;
        lf.rotation.x = 0.22 + (i % 3) * 0.12;
        lf.castShadow = true;
        plantRoot.add(lf);
        swayParts.push(lf);
      }
      // Upright Cuban oregano stem center
      const centerStem = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.024, 0.032, 0.46, 8)),
        stemMat
      );
      centerStem.position.y = 0.23;
      plantRoot.add(centerStem);
      break;
    }
  }

  // Fallback check so unused helper is never dead code if tree-shaken
  void makeBotanicalLeafShape;

  return {
    group,
    swayParts,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      localTextures.forEach((t) => t.dispose());
    },
  };
}
