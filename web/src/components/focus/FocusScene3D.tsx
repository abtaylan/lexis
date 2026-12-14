'use client';

// Birlikte Çalış 3D sahnesi (14 Aralık 2026) — "sessiz kütüphane" teması. three.js (r3f YOK), harici model/doku YOK:
// tüm dokular canvas ile üretilir. Yuvarlak (kapsül/küre) karakterler: saç/şapka/gözlük takma adından türer;
// göz kırpma, nefes, yazma animasyonu, laptop, isim etiketi. Oda: tahta zemin dokusu, desenli halı, lambri + süpürgelik,
// pencereler + ışık huzmeleri, kitaplıklar, bitkiler, duvar saati (gerçek saat), tablolar, süzülen toz zerrecikleri.
// Kamera odanın ön yarısında süzülür; sürükleyerek çevrilir. Yeni özgün karakter modelleri makeCharacter() yerine girer.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type Scene3DSeat = { public_id: string; nickname: string; state: 'focus' | 'break'; is_me: boolean };

function hashOf(name: string) {
  let h = 7;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return h;
}

const std = (color: THREE.ColorRepresentation, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.8, ...extra });

function shadowed<T extends THREE.Mesh>(m: T, cast = true, receive = true) {
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}
function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat));
  m.position.set(x, y, z);
  return m;
}
function ball(r: number, mat: THREE.Material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mat));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
}
function capsule(r: number, len: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), mat));
  m.position.set(x, y, z);
  return m;
}
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

const HAIR = [0x2b1d14, 0x5a3825, 0xc79a5b, 0x1a1a1a, 0x8a3b2b, 0xe8d6a3, 0x6b4a9a];
const SKIN = [0xffd9b8, 0xf1c27d, 0xd9a066, 0xb97a4b, 0x8d5a3b];
const HAT = [0x4c6fff, 0x16a34a, 0xe11d48, 0xf59e0b];

function nameTag(name: string, me: boolean) {
  const t = canvasTex(256, 64, (g) => {
    g.fillStyle = me ? 'rgba(76,111,255,0.95)' : 'rgba(15,23,42,0.78)';
    g.beginPath(); g.roundRect(4, 8, 248, 48, 24); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(name.length > 14 ? name.slice(0, 13) + '…' : name, 128, 33);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
  sp.scale.set(1.3, 0.325, 1);
  sp.renderOrder = 10;
  return sp;
}

type Rig = { head: THREE.Object3D; eyes: THREE.Object3D[]; armL: THREE.Object3D; armR: THREE.Object3D; torso: THREE.Object3D; phase: number; asleep: boolean };

function makeCharacter(s: Scene3DSeat, label: string) {
  const h = hashOf(s.nickname);
  const g = new THREE.Group();
  const cloth = new THREE.Color().setHSL((h % 360) / 360, 0.55, 0.52);
  const clothMat = std(cloth, { roughness: 0.65 });
  const skinMat = std(SKIN[(h >> 3) % SKIN.length], { roughness: 0.55 });

  const torso = new THREE.Group();
  torso.add(capsule(0.3, 0.32, clothMat, 0, 1.0, 0));
  torso.children[0].scale.set(1, 1, 0.78);
  g.add(torso);
  // oturan bacaklar
  for (const x of [-0.16, 0.16]) {
    const leg = capsule(0.11, 0.38, std(0x334155), x, 0.58, 0.28);
    leg.rotation.x = Math.PI / 2;
    g.add(leg);
    g.add(capsule(0.09, 0.3, std(0x334155), x, 0.28, 0.5));
  }
  // kollar (omuz pivotu)
  const mkArm = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.22, 0.02);
    const arm = capsule(0.08, 0.34, clothMat, 0, -0.05, 0.2);
    arm.rotation.x = Math.PI / 2.3;
    pivot.add(arm, ball(0.085, skinMat, 0, -0.13, 0.46));
    g.add(pivot);
    return pivot;
  };
  const armL = mkArm(-0.34), armR = mkArm(0.34);

  // baş
  const head = new THREE.Group();
  head.position.set(0, 1.72, 0.02);
  head.add(ball(0.3, skinMat, 0, 0, 0, 1, 1.04, 1));
  head.add(ball(0.045, skinMat, 0, -0.02, 0.3, 1, 1, 0.7)); // burun
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const eyes: THREE.Object3D[] = [];
  for (const x of [-0.11, 0.11]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), eyeMat);
    e.position.set(x, 0.05, 0.27);
    e.scale.set(1, s.state === 'break' ? 0.18 : 1.25, 0.6);
    head.add(e); eyes.push(e);
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    sparkle.position.set(x + 0.01, 0.065, 0.298);
    if (s.state !== 'break') head.add(sparkle);
  }
  for (const x of [-0.18, 0.18]) { // yanaklar
    const ch = new THREE.Mesh(new THREE.CircleGeometry(0.045, 12), new THREE.MeshBasicMaterial({ color: 0xff9aa8, transparent: true, opacity: 0.55 }));
    ch.position.set(x, -0.04, 0.268); ch.rotation.y = x < 0 ? -0.35 : 0.35;
    head.add(ch);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), new THREE.MeshBasicMaterial({ color: 0x7c2d12 }));
  smile.position.set(0, -0.09, 0.285); smile.rotation.z = Math.PI;
  head.add(smile);

  const hairMat = std(HAIR[(h >> 5) % HAIR.length], { roughness: 0.9 });
  const style = (h >> 8) % 6;
  const cap = (r = 0.325) => {
    const m = shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat));
    m.position.set(0, 0.02, -0.02); m.rotation.x = -0.12; return m;
  };
  if (style === 0) head.add(cap());
  else if (style === 1) { head.add(cap()); head.add(capsule(0.2, 0.3, hairMat, 0, -0.12, -0.2)); }          // uzun
  else if (style === 2) { head.add(cap()); head.add(ball(0.12, hairMat, 0, 0.36, -0.05)); }                  // topuz
  else if (style === 3) {                                                                                   // şapka
    const hat = std(HAT[(h >> 11) % HAT.length]);
    const dome = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.335, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), hat));
    dome.position.set(0, 0.06, -0.01);
    const brim = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), hat));
    brim.position.set(0, 0.07, 0.3); brim.rotation.x = 0.05; brim.rotation.y = Math.PI;
    head.add(dome, brim);
  } else if (style === 4) { head.add(cap(0.33)); head.add(ball(0.1, hairMat, -0.2, 0.28, 0.0)); head.add(ball(0.1, hairMat, 0.2, 0.28, 0.0)); } // iki top
  // style 5: saçsız
  if (((h >> 14) & 3) === 0) { // gözlük
    const fr = new THREE.MeshBasicMaterial({ color: 0x111827 });
    for (const x of [-0.11, 0.11]) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.01, 8, 18), fr);
      r.position.set(x, 0.05, 0.285); head.add(r);
    }
  }
  g.add(head);

  // laptop (ekran karaktere dönük değil, masa üstünde ekran karakter tarafına bakar)
  const lap = new THREE.Group();
  lap.position.set(0, 0.8, 0.82);
  lap.add(box(0.62, 0.03, 0.42, std(0xcbd5e1, { metalness: 0.4, roughness: 0.4 }), 0, 0.015, 0));
  const scr = new THREE.Group();
  scr.position.set(0, 0.03, 0.2); scr.rotation.x = -0.35;
  scr.add(box(0.62, 0.4, 0.025, std(0x94a3b8, { metalness: 0.4, roughness: 0.4 }), 0, 0.2, 0));
  scr.add(new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshBasicMaterial({ color: s.state === 'break' ? 0x1e293b : 0xdbeafe })));
  scr.children[1].position.set(0, 0.2, -0.014); scr.children[1].rotation.y = Math.PI;
  lap.add(scr);
  g.add(lap);

  if (s.state === 'break') {
    const cup = new THREE.Group();
    cup.position.set(0.5, 0.83, 0.72);
    cup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.12, 14), std(0xffffff))));
    const steam = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }));
    steam.position.y = 0.14; steam.name = 'steam';
    cup.add(steam);
    g.add(cup);
  }
  if (s.is_me) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.035, 8, 40), new THREE.MeshBasicMaterial({ color: 0x4c6fff }));
    ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.03, 0.25);
    g.add(ring);
  }
  const tag = nameTag(label, s.is_me);
  tag.position.set(0, 2.38, 0.1);
  g.add(tag);

  const rig: Rig = { head, eyes, armL, armR, torso, phase: (h % 100) / 10, asleep: s.state === 'break' };
  g.userData.rig = rig;
  return g;
}

function makeDesk(s: Scene3DSeat) {
  const g = new THREE.Group();
  const wood = std(0xb88a5e, { roughness: 0.55 });
  const dark = std(0x6f5139, { roughness: 0.6 });
  g.add(box(1.45, 0.07, 0.85, wood, 0, 0.76, 0.8));
  for (const [x, z] of [[-0.66, 0.45], [0.66, 0.45], [-0.66, 1.15], [0.66, 1.15]]) g.add(box(0.07, 0.72, 0.07, dark, x, 0.38, z));
  // sandalye
  g.add(box(0.66, 0.08, 0.6, std(0x475569), 0, 0.5, -0.02), box(0.66, 0.55, 0.07, std(0x475569), 0, 0.82, -0.32));
  for (const [x, z] of [[-0.26, -0.24], [0.26, -0.24], [-0.26, 0.2], [0.26, 0.2]]) g.add(box(0.05, 0.5, 0.05, dark, x, 0.25, z));
  // kitap yığını + lamba
  const bc = new THREE.Color().setHSL((hashOf(s.public_id) % 360) / 360, 0.5, 0.45);
  g.add(box(0.34, 0.05, 0.26, std(bc), -0.55, 0.825, 0.82), box(0.3, 0.04, 0.24, std(0xf59e0b), -0.55, 0.87, 0.82));
  g.add(box(0.13, 0.025, 0.13, std(0x374151), 0.58, 0.81, 0.98), box(0.025, 0.36, 0.025, std(0x374151), 0.58, 0.99, 0.98));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.14, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.9, side: THREE.DoubleSide }));
  shade.position.set(0.58, 1.2, 0.98);
  g.add(shade);
  return g;
}

function makeShelf(rnd: () => number) {
  const g = new THREE.Group();
  const wood = std(0x6b4a34, { roughness: 0.6 });
  g.add(box(3.2, 3.4, 0.5, wood, 0, 1.7, 0));
  for (let r = 0; r < 4; r++) {
    let px = -1.45;
    while (px < 1.35) {
      const w = 0.1 + rnd() * 0.12;
      const hh = 0.45 + rnd() * 0.28;
      g.add(box(w, hh, 0.36, std(new THREE.Color().setHSL(rnd(), 0.5, 0.45)), px + w / 2, 0.45 + r * 0.76 + hh / 2, 0.08));
      px += w + 0.02;
    }
    g.add(box(3.1, 0.05, 0.46, wood, 0, 0.4 + r * 0.76, 0.02));
  }
  return g;
}

function makePlant(rnd: () => number) {
  const g = new THREE.Group();
  g.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.6, 16), std(0xb45309))).translateY(0.3));
  for (let i = 0; i < 9; i++) {
    const leaf = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.1 + rnd() * 0.7, 8), std(new THREE.Color().setHSL(0.3 + rnd() * 0.06, 0.55, 0.32 + rnd() * 0.12))));
    const a = (i / 9) * Math.PI * 2;
    leaf.position.set(Math.sin(a) * 0.18, 1.1, Math.cos(a) * 0.18);
    leaf.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5);
    g.add(leaf);
  }
  return g;
}

function disposeTree(o: THREE.Object3D) {
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    const mat = m.material as THREE.Material | THREE.Material[] | undefined;
    const kill = (x: THREE.Material) => { (x as THREE.MeshBasicMaterial).map?.dispose(); x.dispose(); };
    if (Array.isArray(mat)) mat.forEach(kill); else if (mat) kill(mat);
  });
}

export default function FocusScene3D({ seats, dark }: { seats: Scene3DSeat[]; dark: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const seatsRef = useRef(seats);
  const rebuild = useRef<(() => void) | null>(null);

  useEffect(() => { seatsRef.current = seats; rebuild.current?.(); }, [seats]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const w = mount.clientWidth || 320;
    const H = 420;
    const scene = new THREE.Scene();
    const bg = dark ? 0x0b1020 : 0xd7e0ff;
    scene.background = new THREE.Color(bg);
    scene.fog = new THREE.Fog(bg, 22, 46);
    const camera = new THREE.PerspectiveCamera(46, w / H, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = dark ? 1.05 : 1.15;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(dark ? 0x8899cc : 0xfff6e6, 0x7a5a43, dark ? 0.5 : 0.8));
    const sun = new THREE.DirectionalLight(dark ? 0x9fb4ff : 0xffefc9, dark ? 0.6 : 1.5);
    sun.position.set(-5, 11, -3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.radius = 4;
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 30 });
    scene.add(sun);

    const S = 8;
    // ── zemin: tahta dokusu ──
    const floorTex = canvasTex(512, 512, (g) => {
      for (let i = 0; i < 8; i++) {
        const tone = 150 + ((i * 37) % 40);
        g.fillStyle = `rgb(${tone + 40},${tone - 10},${tone - 60})`;
        g.fillRect(0, i * 64, 512, 62);
        g.fillStyle = 'rgba(60,35,15,0.35)'; g.fillRect(0, i * 64 + 62, 512, 2);
        for (let k = 0; k < 18; k++) { g.fillStyle = 'rgba(80,50,25,0.07)'; g.fillRect((k * 83 + i * 31) % 512, i * 64 + 6 + (k % 5) * 10, 90, 2); }
        g.fillStyle = 'rgba(60,35,15,0.35)'; g.fillRect(((i * 211) % 512), i * 64, 2, 62);
      }
    }, [4, 4]);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(S * 2, S * 2), std(0xffffff, { map: floorTex, roughness: 0.5 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // ── duvarlar (tek yüzlü, içe bakan): üst boya + lambri + süpürgelik ──
    const wallTex = canvasTex(256, 256, (g) => {
      g.fillStyle = dark ? '#2a3354' : '#f3e9d6'; g.fillRect(0, 0, 256, 256);
      g.fillStyle = 'rgba(0,0,0,0.035)'; for (let i = 0; i < 400; i++) g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }, [4, 1]);
    const wallMat = std(0xffffff, { map: wallTex, roughness: 0.95 });
    const wainMat = std(dark ? 0x3c3f66 : 0x5d6f9e, { roughness: 0.7 });
    const trimMat = std(dark ? 0x9aa3c7 : 0xffffff, { roughness: 0.5 });
    const wallPlane = (rotY: number, x: number, z: number, len: number) => {
      const grp = new THREE.Group();
      const up = new THREE.Mesh(new THREE.PlaneGeometry(len, 3.4), wallMat); up.position.y = 3.3; up.receiveShadow = true;
      const low = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.6), wainMat); low.position.y = 0.8; low.receiveShadow = true;
      const rail = box(len, 0.12, 0.1, trimMat, 0, 1.64, 0.05);
      const base = box(len, 0.2, 0.08, trimMat, 0, 0.1, 0.04);
      const crown = box(len, 0.16, 0.14, trimMat, 0, 4.92, 0.07);
      grp.add(up, low, rail, base, crown);
      grp.rotation.y = rotY; grp.position.set(x, 0, z);
      return grp;
    };
    scene.add(wallPlane(0, 0, -S, S * 2), wallPlane(Math.PI / 2, -S, 0, S * 2), wallPlane(-Math.PI / 2, S, 0, S * 2));

    // ── pencereler + ışık huzmeleri + perdeler ──
    const glass = new THREE.MeshBasicMaterial({ color: dark ? 0x1d2b5a : 0xcfeaff });
    const beamMat = new THREE.MeshBasicMaterial({ color: dark ? 0x6b7fd6 : 0xfff2c4, transparent: true, opacity: dark ? 0.06 : 0.13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (const x of [-4.8, 0, 4.8]) {
      const frame = std(0xf8fafc, { roughness: 0.5 });
      scene.add(box(2.5, 2.5, 0.12, frame, x, 3.1, -S + 0.07));
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), glass); gl.position.set(x, 3.1, -S + 0.14); scene.add(gl);
      scene.add(box(0.06, 2.2, 0.05, frame, x, 3.1, -S + 0.16), box(2.2, 0.06, 0.05, frame, x, 3.1, -S + 0.16));
      for (const sx of [-1.45, 1.45]) scene.add(box(0.5, 2.9, 0.12, std(dark ? 0x5b4a8a : 0xe8b4b8, { roughness: 0.95 }), x + sx, 3.1, -S + 0.22));
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 11), beamMat);
      beam.position.set(x + 1.2, 1.6, -S + 4.5); beam.rotation.set(-Math.PI / 2 + 0.55, 0, 0.0);
      beam.rotation.order = 'YXZ';
      scene.add(beam);
    }

    // ── kitaplıklar, bitkiler, tablolar, saat ──
    let seed = 42;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (const z of [-3.6, 3.6]) {
      const l = makeShelf(rnd); l.position.set(-S + 0.3, 0, z); l.rotation.y = Math.PI / 2; scene.add(l);
      const r = makeShelf(rnd); r.position.set(S - 0.3, 0, z); r.rotation.y = -Math.PI / 2; scene.add(r);
    }
    for (const [x, z] of [[-7, -7], [7, -7], [-6.9, 0.2], [6.9, 0.2]]) { const p = makePlant(rnd); p.position.set(x, 0, z); scene.add(p); }
    const art = (hue: number) => canvasTex(128, 160, (g) => {
      const gr = g.createLinearGradient(0, 0, 128, 160);
      gr.addColorStop(0, `hsl(${hue},70%,70%)`); gr.addColorStop(1, `hsl(${hue + 50},65%,45%)`);
      g.fillStyle = gr; g.fillRect(0, 0, 128, 160);
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(64, 62, 26, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.moveTo(0, 160); g.lineTo(50, 100); g.lineTo(90, 140); g.lineTo(128, 90); g.lineTo(128, 160); g.fill();
    });
    for (const [x, hue] of [[-2.6, 210], [2.6, 330]] as const) {
      scene.add(box(1.0, 1.25, 0.06, std(0x4a3426), x, 3.0, -S + 0.12));
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.1), new THREE.MeshBasicMaterial({ map: art(hue) })); p.position.set(x, 3.0, -S + 0.16); scene.add(p);
    }
    // gerçek saat
    const clockCanvas = document.createElement('canvas'); clockCanvas.width = clockCanvas.height = 256;
    const clockTex = new THREE.CanvasTexture(clockCanvas); clockTex.colorSpace = THREE.SRGBColorSpace;
    const drawClock = () => {
      const g = clockCanvas.getContext('2d')!, d = new Date();
      g.clearRect(0, 0, 256, 256);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#334155'; g.lineWidth = 10; g.stroke();
      g.fillStyle = '#334155';
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 100 - 3, 128 - Math.cos(a) * 100 - 3, 6, 6); }
      const hand = (ang: number, len: number, wd: number, col: string) => { g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ang) * len, 128 - Math.cos(ang) * len); g.stroke(); };
      hand(((d.getHours() % 12) + d.getMinutes() / 60) / 12 * Math.PI * 2, 55, 9, '#1e293b');
      hand((d.getMinutes() + d.getSeconds() / 60) / 60 * Math.PI * 2, 85, 6, '#1e293b');
      clockTex.needsUpdate = true;
    };
    drawClock();
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), new THREE.MeshBasicMaterial({ map: clockTex, transparent: true }));
    clock.position.set(0, 4.2, -S + 0.12); scene.add(clock);

    // ── halı + sarkıt lamba ──
    const rugTex = canvasTex(512, 512, (g) => {
      const cx = 256, rings = [['#6d5bd0', 256], ['#8f80ec', 232], ['#f3e9d6', 214], ['#6d5bd0', 200], ['#a595f5', 150], ['#6d5bd0', 100], ['#f3e9d6', 60], ['#8f80ec', 48]] as const;
      g.clearRect(0, 0, 512, 512);
      for (const [col, r] of rings) { g.fillStyle = col; g.beginPath(); g.arc(cx, cx, r, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; g.beginPath(); g.arc(cx + Math.sin(a) * 175, cx - Math.cos(a) * 175, 7, 0, Math.PI * 2); g.fill(); }
    });
    const rug = new THREE.Mesh(new THREE.CircleGeometry(4.9, 64), std(0xffffff, { map: rugTex, transparent: true, roughness: 1 }));
    rug.rotation.x = -Math.PI / 2; rug.position.y = 0.012; rug.receiveShadow = true; scene.add(rug);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.55, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xfbbf24, emissiveIntensity: 0.7, side: THREE.DoubleSide }));
    lampShade.position.set(0, 4.3, 0);
    scene.add(lampShade, box(0.03, 0.9, 0.03, std(0x374151), 0, 4.95, 0));
    const pl = new THREE.PointLight(0xffe0a0, dark ? 45 : 16, 15);
    pl.position.set(0, 3.9, 0); scene.add(pl);

    // ── toz zerrecikleri ──
    const N = 70, pos = new Float32Array(N * 3), vel: number[] = [];
    for (let i = 0; i < N; i++) { pos[i * 3] = (rnd() - 0.5) * 12; pos[i * 3 + 1] = rnd() * 4.5; pos[i * 3 + 2] = (rnd() - 0.5) * 12; vel.push(0.1 + rnd() * 0.25); }
    const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, transparent: true, opacity: dark ? 0.25 : 0.55, depthWrite: false }));
    scene.add(dust);

    // ── koltuklar ──
    const people = new THREE.Group();
    scene.add(people);
    const rigs: Rig[] = [];
    const build = () => {
      [...people.children].forEach((c) => { people.remove(c); disposeTree(c); });
      rigs.length = 0;
      const list = seatsRef.current;
      const n = Math.max(list.length, 1);
      list.forEach((s, i) => {
        const a = (i / n) * Math.PI * 2 + Math.PI / 2;
        const r = n === 1 ? 2.6 : 3.5;
        const holder = new THREE.Group();
        holder.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
        holder.rotation.y = a + Math.PI;
        const ch = makeCharacter(s, s.is_me ? '★ ' + s.nickname : s.nickname);
        holder.add(makeDesk(s), ch);
        rigs.push(ch.userData.rig as Rig);
        people.add(holder);
      });
    };
    rebuild.current = build;
    build();

    // ── kamera ──
    let yaw = 0, dragging = false, lastX = 0, camR = 11.5, camH = 7.4;
    const dom = renderer.domElement;
    dom.style.touchAction = 'pan-y';
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; };
    const move = (e: PointerEvent) => { if (dragging) { yaw = Math.max(-1, Math.min(1, yaw - (e.clientX - lastX) * 0.008)); lastX = e.clientX; } };
    const up = () => { dragging = false; };
    dom.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);

    let raf = 0, lastClock = 0;
    const t0 = performance.now();
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      const sway = dragging ? 0 : Math.sin(t * 0.15) * 0.2;
      const ang = Math.max(-1, Math.min(1, yaw + sway));
      const few = seatsRef.current.length <= 3;
      camR += ((few ? 9.5 : 11.5) - camR) * 0.05;
      camH += ((few ? 6 : 7.4) - camH) * 0.05;
      camera.position.set(Math.sin(ang) * camR, camH, Math.cos(ang) * camR);
      camera.lookAt(0, 1.0, 0);

      for (const r of rigs) {
        const p = t + r.phase;
        r.torso.position.y = Math.sin(p * 1.6) * 0.008;
        r.head.position.y = 1.72 + Math.sin(p * 1.6) * 0.01;
        if (r.asleep) { r.head.rotation.x = 0.08 + Math.sin(p * 0.8) * 0.03; r.armL.rotation.x = 0; r.armR.rotation.x = 0; }
        else {
          r.head.rotation.x = 0.1 + Math.sin(p * 0.5) * 0.04; // ekrana bakar
          r.head.rotation.y = Math.sin(p * 0.3) * 0.08;
          const typing = Math.sin(p * 9) * 0.05 + Math.sin(p * 5.3) * 0.03;
          r.armL.rotation.x = typing; r.armR.rotation.x = -typing * 0.8 + 0.02;
          const blink = (p % 4.2) < 0.12 ? 0.1 : 1.25;
          r.eyes.forEach((e) => { e.scale.y += (blink - e.scale.y) * 0.5; });
        }
      }
      people.traverse((o) => { if (o.name === 'steam') { const k = (t * 0.6) % 1; o.position.y = 0.14 + k * 0.25; (o as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material.opacity = 0.5 * (1 - k); } });
      const arr = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < N; i++) { arr.setY(i, (arr.getY(i) + vel[i] * 0.004) % 4.5); arr.setX(i, arr.getX(i) + Math.sin(t * 0.3 + i) * 0.0015); }
      arr.needsUpdate = true;
      if (t - lastClock > 20) { lastClock = t; drawClock(); }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop();

    const onResize = () => {
      const nw = mount.clientWidth || 320;
      renderer.setSize(nw, H);
      camera.aspect = nw / H;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      rebuild.current = null;
      dom.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('resize', onResize);
      disposeTree(scene);
      clockTex.dispose();
      renderer.dispose();
      if (dom.parentNode === mount) mount.removeChild(dom);
    };
  }, [dark]);

  return <div ref={mountRef} className="w-full overflow-hidden rounded-xl" style={{ height: 420 }} aria-label="3D" role="img" />;
}
