'use client';

// Birlikte Çalış 3D sahnesi (14 Aralık 2026) — "sessiz kütüphane" teması. three.js (r3f YOK), harici model/doku YOK:
// tüm dokular canvas ile üretilir. Yuvarlak (kapsül/küre) karakterler: saç/şapka/gözlük takma adından türer;
// göz kırpma, nefes, yazma animasyonu, laptop, isim etiketi. Oda: tahta zemin dokusu, desenli halı, lambri + süpürgelik,
// pencereler + ışık huzmeleri, kitaplıklar, bitkiler, duvar saati (gerçek saat), tablolar, süzülen toz zerrecikleri.
// Kamera odanın ön yarısında süzülür; sürükleyerek çevrilir. Yeni özgün karakter modelleri makeCharacter() yerine girer.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { box, canvasTex, makeCharacter, makeDesk, shadowed, std, type Rig, type Scene3DSeat } from './characterModel';

export type { Scene3DSeat };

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

export default function FocusScene3D({ seats, dark, capacity = 12 }: { seats: Scene3DSeat[]; dark: boolean; capacity?: number }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const seatsRef = useRef(seats);
  const capRef = useRef(capacity);
  capRef.current = capacity;
  const rebuild = useRef<(() => void) | null>(null);

  useEffect(() => { seatsRef.current = seats; rebuild.current?.(); }, [seats, capacity]);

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
    for (const x of [-5.4, 5.4]) {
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
    // ── yazı tahtası + öğretmen masası (arka duvar) ──
    const boardTex = canvasTex(1024, 400, (g) => {
      g.fillStyle = dark ? '#1f3a2e' : '#2f5d46'; g.fillRect(0, 0, 1024, 400);
      g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 60; i++) g.fillRect(Math.random() * 1024, Math.random() * 400, 120, 3);
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = 'bold 74px sans-serif'; g.textAlign = 'center';
      g.fillText('Lexis', 512, 130);
      g.font = '38px sans-serif'; g.fillStyle = 'rgba(255,255,255,0.75)';
      g.fillText('a  b  c   ·   1 + 2 = 3   ·   ✓', 512, 215);
      g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 5; g.beginPath(); g.moveTo(300, 270); g.bezierCurveTo(420, 300, 600, 240, 724, 275); g.stroke();
    });
    scene.add(box(5.4, 2.3, 0.1, std(0x6b4a2f, { roughness: 0.6 }), 0, 3.0, -S + 0.07));
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 2.0), new THREE.MeshBasicMaterial({ map: boardTex })); bd.position.set(0, 3.0, -S + 0.14); scene.add(bd);
    scene.add(box(5.0, 0.07, 0.18, std(0x6b4a2f), 0, 1.92, -S + 0.2), box(0.22, 0.04, 0.07, std(0xf8fafc), -1.3, 1.97, -S + 0.2), box(0.16, 0.04, 0.06, std(0xfde68a), -0.9, 1.97, -S + 0.2));
    const tDesk = new THREE.Group();
    const tWood = std(0xa9774b, { roughness: 0.55 }), tDark = std(0x5b4030);
    tDesk.add(box(2.2, 0.09, 1.0, tWood, 0, 0.85, 0), box(2.2, 0.7, 0.06, tDark, 0, 0.45, -0.44));
    for (const sx of [-1, 1]) tDesk.add(box(0.08, 0.8, 0.9, tDark, sx * 1.05, 0.4, 0));
    tDesk.add(box(0.42, 0.06, 0.3, std(0x2563eb), -0.7, 0.92, 0.1), box(0.4, 0.05, 0.28, std(0xf59e0b), -0.7, 0.975, 0.1), box(0.4, 0.05, 0.28, std(0xe11d48), -0.68, 1.02, 0.1));
    const apple = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), std(0xdc2626)); apple.position.set(0.7, 0.97, 0.15); apple.castShadow = true; tDesk.add(apple);
    const globe = new THREE.Group(); globe.position.set(0.15, 0.9, -0.1);
    globe.add(box(0.2, 0.03, 0.2, tDark, 0, 0.015, 0), new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 14), std(0x3b82f6, { roughness: 0.4 })));
    (globe.children[1] as THREE.Mesh).position.y = 0.2; tDesk.add(globe);
    const tChair = new THREE.Group(); tChair.add(box(0.6, 0.07, 0.55, std(0x475569), 0, 0.5, 0), box(0.6, 0.6, 0.07, std(0x475569), 0, 0.85, -0.28));
    for (const [x, z] of [[-0.25, -0.22], [0.25, -0.22], [-0.25, 0.22], [0.25, 0.22]]) tChair.add(box(0.05, 0.5, 0.05, tDark, x, 0.25, z));
    tChair.position.set(0, 0, -0.95); tDesk.add(tChair);
    tDesk.position.set(0, 0, -S + 1.25);
    tDesk.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    scene.add(tDesk);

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
    clock.position.set(0, 4.55, -S + 0.12); scene.add(clock);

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
      const cap = Math.max(capRef.current, list.length, 1);
      const bySeat = new Map<number, Scene3DSeat>();
      list.forEach((s, i) => bySeat.set(s.seat ?? i, s));
      const r = cap <= 4 ? 2.8 : cap <= 8 ? 3.4 : 4.1;
      for (let i = 0; i < cap; i++) {
        const a = (i / cap) * Math.PI * 2 + Math.PI / 2;
        const holder = new THREE.Group();
        holder.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
        holder.rotation.y = a + Math.PI;
        const s = bySeat.get(i);
        if (s) {
          const ch = makeCharacter(s, s.is_me ? '★ ' + s.nickname : s.nickname);
          holder.add(makeDesk(s), ch);
          rigs.push(ch.userData.rig as Rig);
        } else {
          holder.add(makeDesk({ public_id: 'empty' + i, nickname: '', state: 'focus', is_me: false }, true));
        }
        people.add(holder);
      }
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
      const few = capRef.current <= 4;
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
