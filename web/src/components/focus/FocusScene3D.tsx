'use client';

// Birlikte Çalış 3D sahnesi (14 Aralık 2026) — "sessiz kütüphane" teması. three.js (r3f YOK).
// Oda: ahşap zemin, arka + yan duvarlar (pencereli), kitaplıklar, ortada halı ve sarkıt lamba.
// Her koltuk: ayrı masa + sandalye + masa lambası + kitap. Karakterler kutu (voxel); saç/şapka/gözlük takma adından türer.
// Kamera odanın içinde, yalnızca ön yarıda sağa-sola süzülür (duvarlar görüşü kapatmasın). Sürükleyerek de çevrilir.
// Yeni özgün karakter modelleri sonraki aşamada makeCharacter() yerine girecek.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type Scene3DSeat = { public_id: string; nickname: string; state: 'focus' | 'break'; is_me: boolean };

function hashOf(name: string) {
  let h = 7;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return h;
}

const std = (color: THREE.ColorRepresentation, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.85, ...extra });

function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

const HAIR = [0x2b1d14, 0x5a3825, 0xc79a5b, 0x1a1a1a, 0x8a3b2b, 0xe8d6a3];
const SKIN = [0xffd9b8, 0xf1c27d, 0xd9a066, 0xb97a4b, 0x8d5a3b];
const HAT = [0x4c6fff, 0x16a34a, 0xe11d48, 0xf59e0b];

function makeCharacter(s: Scene3DSeat) {
  const h = hashOf(s.nickname);
  const g = new THREE.Group();
  const cloth = new THREE.Color(`hsl(${h % 360}, 62%, 52%)`);
  g.add(box(0.7, 0.8, 0.42, std(cloth), 0, 0.98, 0));
  // kollar masaya uzanır
  for (const x of [-0.42, 0.42]) g.add(box(0.14, 0.14, 0.55, std(cloth), x, 1.1, 0.3));
  const head = new THREE.Group();
  head.name = 'head';
  head.position.y = 1.72;
  head.add(box(0.56, 0.56, 0.56, std(SKIN[(h >> 3) % SKIN.length])));
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1f2937 });
  for (const x of [-0.13, 0.13]) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.07, s.state === 'break' ? 0.02 : 0.08, 0.02), eyeMat);
    e.position.set(x, 0.03, 0.285);
    head.add(e);
  }
  const hair = std(HAIR[(h >> 5) % HAIR.length]);
  const style = (h >> 8) % 5;
  if (style === 0) { head.add(box(0.6, 0.16, 0.6, hair, 0, 0.3, 0)); }                       // kısa
  else if (style === 1) { head.add(box(0.6, 0.16, 0.6, hair, 0, 0.3, 0), box(0.6, 0.45, 0.14, hair, 0, 0.06, -0.3)); } // uzun
  else if (style === 2) { head.add(box(0.6, 0.14, 0.6, hair, 0, 0.3, 0), box(0.14, 0.14, 0.14, hair, 0, 0.3, -0.38)); } // topuz
  else if (style === 3) {                                                                         // şapka
    const hat = std(HAT[(h >> 11) % HAT.length]);
    head.add(box(0.62, 0.18, 0.62, hat, 0, 0.32, 0), box(0.62, 0.04, 0.3, hat, 0, 0.24, 0.42));
  }
  if (((h >> 14) & 3) === 0) { // gözlük
    const fr = new THREE.MeshBasicMaterial({ color: 0x111827 });
    for (const x of [-0.13, 0.13]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.02), fr);
      f.position.set(x, 0.03, 0.29);
      head.add(f);
    }
  }
  g.add(head);
  if (s.state === 'break') {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 12), std(0xffffff));
    cup.position.set(0.42, 1.0 + 0.0, 0.62);
    g.add(cup);
  }
  if (s.is_me) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: 0x4c6fff }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.03, 0.15);
    g.add(ring);
  }
  return g;
}

function makeDesk(s: Scene3DSeat) {
  const g = new THREE.Group();
  const wood = std(0xb08968);
  const dark = std(0x7a5a43);
  g.add(box(1.3, 0.08, 0.75, wood, 0, 0.74, 0.62));
  for (const [x, z] of [[-0.58, 0.32], [0.58, 0.32], [-0.58, 0.92], [0.58, 0.92]]) g.add(box(0.07, 0.7, 0.07, dark, x, 0.37, z));
  // sandalye
  g.add(box(0.62, 0.07, 0.6, dark, 0, 0.5, -0.1), box(0.62, 0.6, 0.07, dark, 0, 0.82, -0.4));
  for (const [x, z] of [[-0.25, -0.3], [0.25, -0.3], [-0.25, 0.1], [0.25, 0.1]]) g.add(box(0.06, 0.5, 0.06, dark, x, 0.25, z));
  // kitap + lamba
  const book = new THREE.Color(`hsl(${(hashOf(s.public_id) % 360)}, 55%, 45%)`);
  g.add(box(0.36, 0.05, 0.28, std(book), -0.2, 0.805, 0.7), box(0.34, 0.03, 0.26, std(0xfff7e0), -0.2, 0.845, 0.7));
  g.add(box(0.14, 0.03, 0.14, std(0x374151), 0.5, 0.795, 0.9));
  const stem = box(0.03, 0.34, 0.03, std(0x374151), 0.5, 0.97, 0.9);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.14, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.7, side: THREE.DoubleSide }));
  shade.position.set(0.5, 1.18, 0.9);
  g.add(stem, shade);
  return g;
}

function makeShelf(x: number, z: number, rotY: number, rnd: () => number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const wood = std(0x6b4a34);
  g.add(box(3.2, 3.2, 0.5, wood, 0, 1.6, 0));
  for (let r = 0; r < 4; r++) {
    let px = -1.45;
    while (px < 1.35) {
      const w = 0.1 + rnd() * 0.12;
      const hh = 0.45 + rnd() * 0.25;
      g.add(box(w, hh, 0.36, std(new THREE.Color().setHSL(rnd(), 0.5, 0.45)), px + w / 2, 0.45 + r * 0.72 + hh / 2, 0.08));
      px += w + 0.02;
    }
    g.add(box(3.1, 0.05, 0.46, wood, 0, 0.4 + r * 0.72, 0.02));
  }
  return g;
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
    const H = 380;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(dark ? 0x0b1020 : 0xcfd8ff);
    const camera = new THREE.PerspectiveCamera(48, w / H, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(dark ? 0x8899cc : 0xffffff, 0x6b4a34, dark ? 0.55 : 0.85));
    const sun = new THREE.DirectionalLight(dark ? 0x9fb4ff : 0xfff1d0, dark ? 0.6 : 1.1);
    sun.position.set(-6, 10, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
    scene.add(sun);

    // ── Oda kabuğu ──
    const S = 8;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(S * 2, S * 2), std(dark ? 0x4a3526 : 0xc9a074));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    for (let i = -S; i < S; i += 1) { // tahta çizgileri
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.02, S * 2), new THREE.MeshBasicMaterial({ color: 0x8b6a47, transparent: true, opacity: 0.35 }));
      line.rotation.x = -Math.PI / 2;
      line.position.set(i, 0.002, 0);
      scene.add(line);
    }
    const wallMat = std(dark ? 0x27304f : 0xf4ead8);
    // Tek yüzlü (içe bakan) duvarlar: kamera dışarı kaysa bile duvar görüşü kapatmaz.
    const wall = (rotY: number, x: number, z: number, len: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 5), wallMat);
      m.rotation.y = rotY;
      m.position.set(x, 2.5, z);
      m.receiveShadow = true;
      return m;
    };
    scene.add(wall(0, 0, -S, S * 2), wall(Math.PI / 2, -S, 0, S * 2), wall(-Math.PI / 2, S, 0, S * 2));
    // pencereler (arka duvar)
    const glass = new THREE.MeshBasicMaterial({ color: dark ? 0x1d2b5a : 0xbfe3ff });
    for (const x of [-4.5, 0, 4.5]) {
      scene.add(box(2.4, 2.4, 0.1, std(0x5b3d2a), x, 3, -S + 0.2));
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), glass);
      gl.position.set(x, 3, -S + 0.27);
      scene.add(gl);
    }
    // kitaplıklar yan duvarlarda
    let seed = 42;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (const z of [-3.5, 3.5]) {
      scene.add(makeShelf(-S + 0.45, z, Math.PI / 2, rnd));
      scene.add(makeShelf(S - 0.45, z, -Math.PI / 2, rnd));
    }
    // halı + sarkıt lamba
    const rug = new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), std(dark ? 0x3b2f6b : 0x7c6cf0));
    rug.rotation.x = -Math.PI / 2;
    rug.position.y = 0.01;
    rug.receiveShadow = true;
    scene.add(rug);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.5, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xfbbf24, emissiveIntensity: 0.6, side: THREE.DoubleSide }));
    lampShade.position.set(0, 4.3, 0);
    scene.add(lampShade, box(0.03, 0.9, 0.03, std(0x374151), 0, 4.95, 0));
    const pl = new THREE.PointLight(0xffe6a8, dark ? 40 : 14, 14);
    pl.position.set(0, 4, 0);
    scene.add(pl);

    const people = new THREE.Group();
    scene.add(people);
    const build = () => {
      people.clear();
      const list = seatsRef.current;
      const n = Math.max(list.length, 1);
      list.forEach((s, i) => {
        const a = (i / n) * Math.PI * 2 + Math.PI / 2;
        const r = n === 1 ? 2.6 : 3.4;
        const holder = new THREE.Group();
        holder.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
        holder.rotation.y = a + Math.PI;
        holder.add(makeDesk(s), makeCharacter(s));
        people.add(holder);
      });
    };
    rebuild.current = build;
    build();

    // Kamera: ön yarıda süzülür, sürükleyerek ±1 rad çevrilir
    let yaw = 0;
    let dragging = false;
    let lastX = 0;
    const dom = renderer.domElement;
    dom.style.touchAction = 'pan-y';
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; };
    const move = (e: PointerEvent) => { if (dragging) { yaw = Math.max(-1, Math.min(1, yaw - (e.clientX - lastX) * 0.008)); lastX = e.clientX; } };
    const up = () => { dragging = false; };
    dom.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);

    let camR = 11;
    let camH = 7.2;
    let raf = 0;
    const t0 = performance.now();
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      const sway = dragging ? 0 : Math.sin(t * 0.15) * 0.2;
      const ang = Math.max(-1, Math.min(1, yaw + sway));
      // Az kişi varken kamera yaklaşır, kalabalıkta açılır (yumuşak geçiş)
      const few = seatsRef.current.length <= 3;
      camR += ((few ? 9.5 : 11) - camR) * 0.05;
      camH += ((few ? 6 : 7.2) - camH) * 0.05;
      camera.position.set(Math.sin(ang) * camR, camH, Math.cos(ang) * camR);
      camera.lookAt(0, 1.0, 0);
      people.children.forEach((hld, i) => {
        const head = hld.getObjectByName('head');
        if (head) head.position.y = 1.72 + Math.sin(t * 1.4 + i) * 0.012;
      });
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
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
      });
      renderer.dispose();
      if (dom.parentNode === mount) mount.removeChild(dom);
    };
  }, [dark]);

  return <div ref={mountRef} className="w-full overflow-hidden rounded-xl" style={{ height: 380 }} aria-label="3D" role="img" />;
}
