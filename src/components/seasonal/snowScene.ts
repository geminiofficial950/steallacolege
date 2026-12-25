// The Christmas snow + mist scene (three.js), without any page access, so it can run in a Web Worker
// (snow.worker.ts) and the page's own thread stays free for scrolling and clicks. Browsers without
// worker canvases run the same scene on the page (ChristmasAtmosphere.tsx). What it draws is described
// in ChristmasAtmosphere.tsx.
import * as THREE from "three";

const SNOW_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScale;      // pixels per world unit at distance 1
  uniform vec3 uBox;         // spawn volume size (x, y, z), wrapped around the camera's view
  attribute float aSize;
  attribute float aSpeed;
  attribute float aPhase;
  attribute vec3 aColor;     // flake colour: white, green, gold or red
  attribute float aIcon;     // -1 = snowflake, 0..11 = Christmas icon (atlas cell, christmasIcons.ts)
  varying float vAlpha;
  varying float vSoft;
  varying vec3 vColor;
  varying float vRot;        // rotation (radians): flakes turn slowly, icons only sway
  varying float vPx;         // point size in pixels, for anti-aliasing the arms
  varying float vIcon;

  void main() {
    vColor = aColor;
    vIcon = aIcon;
    vRot = aIcon < 0.0
      ? aPhase + uTime * (aSpeed - 0.8) * 0.6
      : sin(uTime * 0.7 * aSpeed + aPhase) * 0.35;
    vec3 p = position;
    // fall + wrap vertically
    p.y = mod(p.y - uTime * aSpeed, uBox.y) - uBox.y * 0.5;
    // air currents: a slow common breeze plus each flake's own sway
    float breeze = sin(uTime * 0.11) * 0.6 + sin(uTime * 0.043 + 1.3) * 0.35;
    p.x += sin(uTime * 0.6 * aSpeed + aPhase) * 0.35 + breeze * aSpeed * 0.9;
    p.x = mod(p.x + uBox.x * 0.5 + uTime * 0.08, uBox.x) - uBox.x * 0.5;
    p.z += cos(uTime * 0.4 * aSpeed + aPhase * 1.7) * 0.25;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float dist = -mv.z;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uScale / dist;
    // far snowflakes never shrink below ~12 device px, or their arms vanish
    if (aIcon < 0.0) gl_PointSize = max(gl_PointSize, 12.0);
    vPx = gl_PointSize;

    float depth = smoothstep(3.5, 22.0, dist);  // 0 = near, 1 = far
    vAlpha = mix(0.9, 0.75, depth);
    vSoft = 1.0 - depth;                         // near flakes are out of focus
  }
`;

const SNOW_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying float vSoft;
  varying vec3 vColor;
  varying float vRot;
  varying float vPx;
  varying float vIcon;
  uniform sampler2D uIcons;   // 4x4 atlas of the Christmas icons (christmasIcons.ts)
  uniform float uIconsReady;  // 0 until the atlas is drawn: icons stay invisible meanwhile

  float seg(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
  }

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float c = cos(vRot), s = sin(vRot);
    uv = mat2(c, -s, s, c) * uv;

    // Christmas icon: look up its cell in the atlas (point y runs down, texture v runs up)
    if (vIcon >= 0.0) {
      vec2 p = uv + 0.5;
      if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) discard;
      float col = mod(vIcon, 4.0), row = floor(vIcon / 4.0);
      vec4 tex = texture2D(uIcons, vec2((col + p.x) / 4.0, 1.0 - (row + p.y) / 4.0));
      float alpha = tex.a * vAlpha * uIconsReady;
      if (alpha < 0.01) discard;
      gl_FragColor = vec4(tex.rgb, alpha);
      return;
    }

    float r = length(uv);
    if (r > 0.5) discard;

    // six-armed snowflake: fold the angle into one 60° sector, mirrored, then draw one arm with
    // two pairs of side branches (the mirror gives both sides)
    const float SECTOR = 1.0471976; // PI / 3
    float ang = atan(uv.y, uv.x);
    ang = abs(mod(ang + SECTOR * 0.5, SECTOR) - SECTOR * 0.5);
    vec2 q = vec2(cos(ang), sin(ang)) * r;
    float d = seg(q, vec2(0.0), vec2(0.44, 0.0));                       // main arm
    d = min(d, seg(q, vec2(0.20, 0.0), vec2(0.27, 0.115)));            // inner branch
    d = min(d, seg(q, vec2(0.31, 0.0), vec2(0.36, 0.08)));             // outer branch
    d = min(d, r - 0.07);                                               // small centre

    // line width and edge softness: crisp far away, softer (out of focus) up close
    // (at least ~1 device px thick, so small flakes stay visible)
    float w = max(mix(0.04, 0.055, vSoft), 0.6 / max(vPx, 1.0));
    float aa = 1.2 / max(vPx, 1.0) + vSoft * 0.03;
    float a = 1.0 - smoothstep(w - aa, w + aa, d);
    a += exp(-r * r * 30.0) * 0.18;                                     // faint glow round the flake

    // the flake's Christmas colour with a whiter centre; the coloured flakes keep the snowfall
    // visible on the white sections too
    vec3 col = mix(vColor, vec3(1.0), exp(-r * r * 40.0) * 0.35);
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0) * vAlpha);
  }
`;

const MIST_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = vec2(uv.x, uv.y * 0.5); // screen position: the texture covers the lower half
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// the small mist texture stretched over the lower half of the screen
const MIST_SHOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.x, position.y * 0.5 - 0.5, 0.0, 1.0); // ignores the camera
  }
`;
const MIST_SHOW_FRAGMENT = /* glsl */ `
  uniform sampler2D uMist;
  varying vec2 vUv;
  void main() { gl_FragColor = texture2D(uMist, vUv); }
`;

const MIST_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uAspect;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 p = vec2(vUv.x * uAspect, vUv.y) * 1.6;
    float t = uTime * 0.035;
    // domain warping: noise displaced by noise -> curling, smoke-like wisps
    vec2 warp = vec2(fbm(p + vec2(t, 0.0)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.7, t * 0.3)));
    float smoke = fbm(p + 1.6 * warp + vec2(t * 1.4, -t * 0.2));
    smoke = smoothstep(0.32, 0.8, smoke);

    // lives in the lower part of the screen, thinning out upwards
    float band = 1.0 - smoothstep(0.0, 0.5, vUv.y);
    float alpha = smoke * band * 0.45; // light enough that text under it stays crisp

    // soft white with a brand-violet (#5751E1) tint in the thinner wisps
    vec3 violet = vec3(0.341, 0.318, 0.882);
    // lavender in the body of the smoke (so it shows on white), whiter in the densest wisps
    vec3 col = mix(mix(vec3(1.0), violet, 0.42), mix(vec3(1.0), violet, 0.12), smoke);
    gl_FragColor = vec4(col, alpha);
  }
`;

export type SnowSize = { width: number; height: number; dpr: number };
export type SnowScene = {
  resize: (size: SnowSize) => void;
  setIcons: (pixels: Uint8ClampedArray, side: number) => void;
  rest: (rest: boolean) => void;
  dispose: () => void;
};

// The mist is soft and drifts slowly, so it is drawn at a quarter of the resolution and only every
// other one; it looks the same and costs a small fraction of the graphics work.
const MIST_SCALE = 0.25;
const MIST_EVERY = 2;

// The snow falls slowly, so 30 pictures a second look the same as 60-120 and leave the graphics card
// free for scrolling. (A little under 1/30s, so 60Hz screens draw every 2nd frame, not every 3rd.)
const FRAME_MS = 1000 / 30 - 4;

export function createSnowScene(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  size: SnowSize,
  iconDesigns: number,
): SnowScene {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 60);
  camera.position.set(0, 0, 10);

  // ---------- snow ----------
  const small = size.width < 768;
  const flakeCount = small ? 48 : 105; // 15% of the original 700 / 320, which felt too busy
  // plus a few Christmas icons (Santa, gift, tree, …) falling among the flakes
  const iconCount = small ? 40 : 90;
  const count = flakeCount + iconCount;
  const box = new THREE.Vector3(44, 26, 20); // x, y, z extent of the snow volume
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const icons = new Float32Array(count).fill(-1);
  // grid for spreading the icons (cells about square in the volume's x/y), cells handed out in
  // shuffled order so neighbouring cells don't get the same design in sequence
  const iconCols = Math.max(1, Math.round(Math.sqrt((iconCount * box.x) / box.y)));
  const iconRows = Math.ceil(iconCount / iconCols);
  const iconCellOrder = Array.from({ length: iconCols * iconRows }, (_, n) => n);
  for (let n = iconCellOrder.length - 1; n > 0; n--) {
    const m = Math.floor(Math.random() * (n + 1));
    [iconCellOrder[n], iconCellOrder[m]] = [iconCellOrder[m], iconCellOrder[n]];
  }
  // Christmas mix: white, green, gold and red in equal shares
  const PALETTE: [number, number, number][] = [
    [0.84, 0.87, 0.96], // cool white
    [0.13, 0.62, 0.36], // green
    [0.96, 0.74, 0.17], // gold
    [0.89, 0.22, 0.24], // red
  ];
  for (let i = 0; i < count; i++) {
    // bias towards the back so most flakes are distant and only a few pass close by
    const depth = Math.pow(Math.random(), 0.55);
    positions[i * 3] = (Math.random() - 0.5) * box.x;
    positions[i * 3 + 1] = (Math.random() - 0.5) * box.y;
    positions[i * 3 + 2] = 6 - depth * box.z; // z from +6 (3.5 units from the camera) to -14
    sizes[i] = 0.17 + Math.random() * 0.13; // smallish flakes; the icons are the main show
    speeds[i] = 0.55 + Math.random() * 0.55;
    phases[i] = Math.random() * Math.PI * 2;
    const c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    colors.set(c, i * 3);
    if (i >= flakeCount) {
      // icons: every design in turn, a little bigger than the flakes so their details read
      const k = i - flakeCount;
      icons[i] = k % iconDesigns;
      sizes[i] = 0.55 + Math.random() * 0.25;
      // Spread evenly, never in clumps: each icon gets its own cell of a grid over the snow
      // volume (jittered inside it), a narrow depth band, and the same on-screen fall speed —
      // so they keep their spacing instead of faster ones catching up with slower ones.
      const col = iconCellOrder[k] % iconCols;
      const row = Math.floor(iconCellOrder[k] / iconCols);
      positions[i * 3] = ((col + 0.2 + Math.random() * 0.6) / iconCols - 0.5) * box.x;
      positions[i * 3 + 1] = ((row + 0.2 + Math.random() * 0.6) / iconRows - 0.5) * box.y;
      const dist = 10 + Math.random() * 2; // 10–12 units from the camera
      positions[i * 3 + 2] = 10 - dist;
      speeds[i] = 0.7 * (dist / 11); // further → faster in 3D → same speed on screen
    }
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  snowGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  snowGeo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  snowGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  snowGeo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  snowGeo.setAttribute("aIcon", new THREE.BufferAttribute(icons, 1));

  const snowMat = new THREE.ShaderMaterial({
    vertexShader: SNOW_VERTEX,
    fragmentShader: SNOW_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uScale: { value: 1 },
      uBox: { value: box },
      uIcons: { value: null as THREE.Texture | null },
      uIconsReady: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
  });
  const snow = new THREE.Points(snowGeo, snowMat);
  snow.frustumCulled = false; // positions move in the shader
  snow.renderOrder = 1;
  scene.add(snow);

  // ---------- smoke / mist ----------
  const quad = new THREE.PlaneGeometry(2, 2);
  const mistTarget = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const mistMat = new THREE.ShaderMaterial({
    vertexShader: MIST_VERTEX,
    fragmentShader: MIST_FRAGMENT,
    uniforms: { uTime: { value: 0 }, uAspect: { value: 1 } },
    blending: THREE.NoBlending,
    depthWrite: false,
    depthTest: false,
  });
  const mistScene = new THREE.Scene();
  const mistSource = new THREE.Mesh(quad, mistMat);
  mistSource.frustumCulled = false;
  mistScene.add(mistSource);

  const mistShowMat = new THREE.ShaderMaterial({
    vertexShader: MIST_SHOW_VERTEX,
    fragmentShader: MIST_SHOW_FRAGMENT,
    uniforms: { uMist: { value: mistTarget.texture } },
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const mist = new THREE.Mesh(quad, mistShowMat);
  mist.frustumCulled = false;
  mist.renderOrder = 0; // behind the snow
  scene.add(mist);

  const resize = ({ width: w, height: h, dpr }: SnowSize) => {
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // pixels per world unit at distance 1, in device pixels (gl_PointSize is in device pixels)
    snowMat.uniforms.uScale.value = (h * dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    mistMat.uniforms.uAspect.value = w / h;
    mistTarget.setSize(
      Math.max(1, Math.round(w * dpr * MIST_SCALE)),
      Math.max(1, Math.round((h / 2) * dpr * MIST_SCALE)),
    );
  };
  resize(size);

  let iconTexture: THREE.DataTexture | null = null;
  const setIcons = (pixels: Uint8ClampedArray, side: number) => {
    // left in the default (no) colour space: the shader writes colours as-is, like the flake colours
    iconTexture = new THREE.DataTexture(new Uint8Array(pixels.buffer as ArrayBuffer), side, side);
    iconTexture.flipY = true;
    iconTexture.magFilter = THREE.LinearFilter;
    iconTexture.minFilter = THREE.LinearMipmapLinearFilter;
    iconTexture.generateMipmaps = true;
    iconTexture.needsUpdate = true;
    snowMat.uniforms.uIcons.value = iconTexture;
    snowMat.uniforms.uIconsReady.value = 1;
  };

  let elapsed = 0;
  let last = 0;
  let frame = 0;
  const draw = (now: number) => {
    if (now - last < FRAME_MS) return;
    // at most 0.1s per frame: keeps the snow calm after the tab was hidden
    if (last) elapsed += Math.min((now - last) / 1000, 0.1);
    last = now;
    snowMat.uniforms.uTime.value = elapsed;
    if (frame++ % MIST_EVERY === 0) {
      mistMat.uniforms.uTime.value = elapsed;
      renderer.setRenderTarget(mistTarget);
      renderer.render(mistScene, camera);
      renderer.setRenderTarget(null);
    }
    renderer.render(scene, camera);
  };
  renderer.setAnimationLoop(draw);

  return {
    resize,
    setIcons,
    rest: (rest) => renderer.setAnimationLoop(rest ? null : draw),
    dispose: () => {
      renderer.setAnimationLoop(null);
      iconTexture?.dispose();
      snowGeo.dispose();
      snowMat.dispose();
      quad.dispose();
      mistMat.dispose();
      mistShowMat.dispose();
      mistTarget.dispose();
      renderer.dispose();
    },
  };
}
