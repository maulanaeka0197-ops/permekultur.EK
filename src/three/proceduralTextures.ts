import * as THREE from 'three';

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) ?? '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export function afterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerTimer: (id: number) => void
) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (!gl || typeof gl.fenceSync !== 'function') {
    registerTimer(window.setTimeout(cb, 80));
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      registerTimer(window.setTimeout(poll, 5));
    } else {
      if (sync) gl.deleteSync(sync);
      registerTimer(window.setTimeout(cb, 80));
    }
  };
  registerTimer(window.setTimeout(poll, 5));
}

function makeCanvas(size: number) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d')! };
}

/** Deterministic PRNG for consistent procedural surface generation */
function createSeededRng(initialSeed: number) {
  let s = initialSeed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Converts a grayscale height canvas into a tangent-space normal map */
function buildNormalFromHeightCanvas(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  repeat: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = heightCanvas.width;
  const hCtx = heightCanvas.getContext('2d')!;
  const src = hCtx.getImageData(0, 0, size, size).data;

  const { canvas: outCanvas, ctx: outCtx } = makeCanvas(size);
  const outImg = outCtx.createImageData(size, size);
  const dst = outImg.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return src[(wy * size + wx) * 4] / 255;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      let nx = -dx;
      let ny = -dy;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;

      const idx = (y * size + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);

  const tex = new THREE.CanvasTexture(outCanvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export interface GardenTextures {
  grass: THREE.CanvasTexture;
  grassNormal: THREE.CanvasTexture;
  soil: THREE.CanvasTexture;
  soilNormal: THREE.CanvasTexture;
  bark: THREE.CanvasTexture;
  barkNormal: THREE.CanvasTexture;
  canopySpray: THREE.CanvasTexture;
  bambooSpray: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createGardenTextures(maxAnisotropy: number): GardenTextures {
  const rng = createSeededRng(4217);

  // 1. High-detail tropical meadow grass diffuse + height-derived normal map
  const grassPair = (() => {
    const { canvas, ctx } = makeCanvas(512);
    const { canvas: hCan, ctx: hCtx } = makeCanvas(256);

    ctx.fillStyle = '#cfddb8';
    ctx.fillRect(0, 0, 512, 512);

    hCtx.fillStyle = '#787878';
    hCtx.fillRect(0, 0, 256, 256);

    // Organic humus/clover mottling under grass canopy
    for (let i = 0; i < 320; i++) {
      const mx = rng() * 512;
      const my = rng() * 512;
      const mr = 8 + rng() * 24;
      const patchGrad = ctx.createRadialGradient(mx, my, 1, mx, my, mr);
      if (rng() > 0.35) {
        patchGrad.addColorStop(0, 'rgba(176, 200, 134, 0.28)');
        patchGrad.addColorStop(1, 'rgba(176, 200, 134, 0)');
      } else {
        patchGrad.addColorStop(0, 'rgba(155, 132, 92, 0.16)');
        patchGrad.addColorStop(1, 'rgba(155, 132, 92, 0)');
      }
      ctx.fillStyle = patchGrad;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine directional grass blades with wrap-around tiling safety
    for (let i = 0; i < 12000; i++) {
      const x = rng() * 512;
      const y = rng() * 512;
      const h = 3 + rng() * 7;
      const tilt = (rng() - 0.5) * 3.2;
      const hue = 80 + rng() * 22;
      const sat = 26 + rng() * 18;
      const lit = 68 + rng() * 20;
      ctx.strokeStyle = `hsl(${hue}, ${sat}%, ${lit}%)`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + tilt, y - h);
      ctx.stroke();

      // Write matching micro-height stroke for normal derivation
      const hx = x * 0.5;
      const hy = y * 0.5;
      const hLit = Math.round(135 + rng() * 95);
      hCtx.strokeStyle = `rgb(${hLit},${hLit},${hLit})`;
      hCtx.lineWidth = 1;
      hCtx.beginPath();
      hCtx.moveTo(hx, hy);
      hCtx.lineTo(hx + tilt * 0.5, hy - h * 0.5);
      hCtx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 9);
    tex.anisotropy = maxAnisotropy;

    const normal = buildNormalFromHeightCanvas(hCan, 1.85, 9, maxAnisotropy);
    return { tex, normal };
  })();

  // 2. Warm organic humus soil diffuse + granular normal map
  const soilPair = (() => {
    const { canvas, ctx } = makeCanvas(512);
    const { canvas: hCan, ctx: hCtx } = makeCanvas(256);

    ctx.fillStyle = '#d7c6b3';
    ctx.fillRect(0, 0, 512, 512);
    hCtx.fillStyle = '#808080';
    hCtx.fillRect(0, 0, 256, 256);

    // Subtle organic moisture blotches
    for (let i = 0; i < 180; i++) {
      const sx = rng() * 512;
      const sy = rng() * 512;
      const sr = 10 + rng() * 26;
      const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
      sg.addColorStop(0, 'rgba(138, 108, 78, 0.16)');
      sg.addColorStop(1, 'rgba(138, 108, 78, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crumb aggregates & organic twig/mulch flecks
    for (let i = 0; i < 8200; i++) {
      const x = rng() * 512;
      const y = rng() * 512;
      const r = 0.9 + rng() * 3.4;
      const shade = rng();
      ctx.fillStyle =
        shade > 0.72
          ? '#e9dccd'
          : shade > 0.34
            ? '#c7b49e'
            : '#a89077';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      const hl = Math.round(shade > 0.5 ? 165 + rng() * 65 : 70 + rng() * 55);
      hCtx.fillStyle = `rgb(${hl},${hl},${hl})`;
      hCtx.beginPath();
      hCtx.arc(x * 0.5, y * 0.5, Math.max(0.8, r * 0.5), 0, Math.PI * 2);
      hCtx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.anisotropy = maxAnisotropy;

    const normal = buildNormalFromHeightCanvas(hCan, 2.2, 4, maxAnisotropy);
    return { tex, normal };
  })();

  // 3. Natural warm wood grain texture (for #A87C52)
  const wood = (() => {
    const { canvas, ctx } = makeCanvas(512);
    ctx.fillStyle = '#e7d8c5';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 2) {
      const v = Math.sin(y * 0.08) * 9 + (rng() - 0.5) * 14;
      ctx.fillStyle = `rgb(${228 + v}, ${212 + v * 0.8}, ${190 + v * 0.6})`;
      ctx.fillRect(0, y, 512, 2);
    }
    ctx.strokeStyle = 'rgba(110, 75, 42, 0.16)';
    ctx.lineWidth = 2;
    for (let p = 128; p < 512; p += 128) {
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(512, p);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.anisotropy = maxAnisotropy;
    return tex;
  })();

  // 4. Warm sandy flagstone texture (for #E8D3A0)
  const stone = (() => {
    const { canvas, ctx } = makeCanvas(256);
    ctx.fillStyle = '#f2ede0';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const x = rng() * 256;
      const y = rng() * 256;
      const s = 1 + rng() * 3;
      const l = 78 + rng() * 16;
      ctx.fillStyle = `hsl(42, 18%, ${l}%)`;
      ctx.fillRect(x, y, s, s);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = maxAnisotropy;
    return tex;
  })();

  // 5. Morning pond water texture (for #2FA6CC)
  const water = (() => {
    const { canvas, ctx } = makeCanvas(512);
    const grad = ctx.createRadialGradient(256, 256, 24, 256, 256, 256);
    grad.addColorStop(0, '#eefaff');
    grad.addColorStop(0.55, '#d6f2fc');
    grad.addColorStop(1, '#b6e4f6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 24; i++) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(
        256 + (rng() - 0.5) * 140,
        256 + (rng() - 0.5) * 140,
        24 + rng() * 55,
        14 + rng() * 32,
        rng() * Math.PI,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = maxAnisotropy;
    return tex;
  })();

  // 6. Soft radial contact shadow
  const contactShadow = (() => {
    const { canvas, ctx } = makeCanvas(256);
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    g.addColorStop(0, 'rgba(8, 16, 10, 0.58)');
    g.addColorStop(0.55, 'rgba(8, 16, 10, 0.24)');
    g.addColorStop(1, 'rgba(8, 16, 10, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  // 7. Fissured tropical tree bark diffuse + normal map
  const barkPair = (() => {
    const { canvas, ctx } = makeCanvas(512);
    const { canvas: hCan, ctx: hCtx } = makeCanvas(256);

    ctx.fillStyle = '#c8b6a3';
    ctx.fillRect(0, 0, 512, 512);
    hCtx.fillStyle = '#848484';
    hCtx.fillRect(0, 0, 256, 256);

    // Broad vertical bark plates & ridges
    for (let i = 0; i < 420; i++) {
      const bx = rng() * 512;
      const by = rng() * 512;
      const bw = 2 + rng() * 8;
      const bh = 28 + rng() * 90;
      const isFurrow = rng() < 0.36;

      ctx.fillStyle = isFurrow
        ? 'rgba(72, 52, 36, 0.34)'
        : rng() > 0.5
          ? 'rgba(222, 204, 182, 0.25)'
          : 'rgba(158, 134, 108, 0.22)';
      ctx.fillRect(bx, by, bw, bh);
      // Wrap vertically for seamless trunk tiling
      if (by + bh > 512) {
        ctx.fillRect(bx, by - 512, bw, bh);
      }

      const hl = isFurrow ? Math.round(45 + rng() * 45) : Math.round(145 + rng() * 85);
      hCtx.fillStyle = `rgb(${hl},${hl},${hl})`;
      hCtx.fillRect(bx * 0.5, by * 0.5, Math.max(1, bw * 0.5), bh * 0.5);
      if (by + bh > 512) {
        hCtx.fillRect(bx * 0.5, (by - 512) * 0.5, Math.max(1, bw * 0.5), bh * 0.5);
      }
    }

    // Subtle horizontal lenticel scars & mossy lichen flecks
    for (let i = 0; i < 240; i++) {
      const lx = rng() * 512;
      const ly = rng() * 512;
      const lw = 6 + rng() * 14;
      ctx.fillStyle =
        rng() > 0.72
          ? 'rgba(130, 146, 108, 0.22)'
          : 'rgba(84, 62, 44, 0.26)';
      ctx.fillRect(lx, ly, lw, 1.8);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 2.5);
    tex.anisotropy = maxAnisotropy;

    const normal = buildNormalFromHeightCanvas(hCan, 2.5, 1.5, maxAnisotropy);
    normal.repeat.set(1.5, 2.5);
    return { tex, normal };
  })();

  // 8. Alpha-cutout tropical canopy leaf-spray texture (multi-tone ovate/lanceolate sprays)
  const canopySpray = (() => {
    const { canvas, ctx } = makeCanvas(512);
    ctx.clearRect(0, 0, 512, 512);

    const drawLeaf = (
      cx: number,
      cy: number,
      len: number,
      wid: number,
      angle: number,
      toneIdx: number
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      const palettes: [string, string, string][] = [
        ['#99be7f', '#cfe3ad', '#e6f1c5'],
        ['#84ae6e', '#b9d697', '#d8e9b5'],
        ['#aed08a', '#dcf0b8', '#f2f7d4'],
      ];
      const [darkC, midC, tipC] = palettes[toneIdx % palettes.length];
      const grad = ctx.createLinearGradient(0, 0, 0, -len);
      grad.addColorStop(0, darkC);
      grad.addColorStop(0.65, midC);
      grad.addColorStop(1, tipC);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(wid * 0.95, -len * 0.25, wid * 0.85, -len * 0.72, 0, -len);
      ctx.bezierCurveTo(-wid * 0.85, -len * 0.72, -wid * 0.95, -len * 0.25, 0, 0);
      ctx.closePath();
      ctx.fill();

      // Subtle darker margin shadow + central midrib
      ctx.strokeStyle = 'rgba(42, 74, 34, 0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(244, 250, 218, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(0, -len * 0.9);
      ctx.stroke();

      // Lateral veins
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(235, 245, 206, 0.35)';
      for (let v = 0.22; v < 0.82; v += 0.16) {
        const yv = -len * v;
        const wv = wid * Math.sin(v * Math.PI) * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, yv);
        ctx.lineTo(wv, yv - len * 0.08);
        ctx.moveTo(0, yv);
        ctx.lineTo(-wv, yv - len * 0.08);
        ctx.stroke();
      }
      ctx.restore();
    };

    // Slender central woody twig
    ctx.strokeStyle = '#6f543b';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256, 476);
    ctx.quadraticCurveTo(246, 320, 258, 175);
    ctx.stroke();

    const leafSpecs: [number, number, number, number, number, number][] = [
      [256, 410, 128, 44, -1.05, 0],
      [256, 402, 132, 46, 1.02, 1],
      [252, 355, 138, 48, -0.78, 1],
      [255, 345, 136, 48, 0.76, 2],
      [252, 295, 142, 50, -0.58, 0],
      [256, 286, 144, 50, 0.58, 1],
      [254, 236, 134, 46, -0.42, 2],
      [257, 232, 134, 46, 0.44, 0],
      [256, 194, 124, 44, -0.22, 1],
      [258, 192, 126, 44, 0.24, 2],
      [258, 178, 136, 46, 0.01, 2],
      // Extra lateral fullness near mid-crown
      [196, 320, 118, 42, -1.22, 1],
      [318, 318, 118, 42, 1.24, 0],
      [204, 255, 112, 40, -0.96, 2],
      [312, 252, 112, 40, 0.94, 1],
    ];
    leafSpecs.forEach(([x, y, l, w, a, t]) => drawLeaf(x, y, l, w, a, t));

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  })();

  // 9. Feathery bamboo leaf-spray texture (slender lanceolate clusters)
  const bambooSpray = (() => {
    const { canvas, ctx } = makeCanvas(512);
    ctx.clearRect(0, 0, 512, 512);

    ctx.strokeStyle = '#758b45';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256, 482);
    ctx.quadraticCurveTo(264, 320, 250, 150);
    ctx.stroke();

    const drawBlade = (
      cx: number,
      cy: number,
      len: number,
      wid: number,
      ang: number,
      lit: number
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      const grad = ctx.createLinearGradient(0, 0, 0, -len);
      grad.addColorStop(0, `hsl(88, 36%, ${lit - 10}%)`);
      grad.addColorStop(0.6, `hsl(84, 42%, ${lit}%)`);
      grad.addColorStop(1, `hsl(78, 48%, ${lit + 10}%)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(wid, -len * 0.35, 0, -len);
      ctx.quadraticCurveTo(-wid, -len * 0.35, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const nodes = [405, 340, 275, 215, 165];
    nodes.forEach((ny, idx) => {
      const fanCount = idx === 4 ? 5 : 4;
      for (let k = 0; k < fanCount; k++) {
        const side = k % 2 === 0 ? -1 : 1;
        const spread = 0.25 + Math.floor(k / 2) * 0.42 + (rng() - 0.5) * 0.14;
        const len = 135 + rng() * 55;
        const wid = 13 + rng() * 5;
        drawBlade(255, ny, len, wid, side * spread, 62 + rng() * 14);
      }
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  })();

  return {
    grass: grassPair.tex,
    grassNormal: grassPair.normal,
    soil: soilPair.tex,
    soilNormal: soilPair.normal,
    bark: barkPair.tex,
    barkNormal: barkPair.normal,
    canopySpray,
    bambooSpray,
    wood,
    stone,
    water,
    contactShadow,
    dispose: () => {
      grassPair.tex.dispose();
      grassPair.normal.dispose();
      soilPair.tex.dispose();
      soilPair.normal.dispose();
      barkPair.tex.dispose();
      barkPair.normal.dispose();
      canopySpray.dispose();
      bambooSpray.dispose();
      wood.dispose();
      stone.dispose();
      water.dispose();
      contactShadow.dispose();
    },
  };
}
