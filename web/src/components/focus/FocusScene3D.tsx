'use client';

// Odak Odası 3D sahnesi (14 Aralık 2026) — three.js (r3f YOK, bağımlılık az). İlk sürüm: kutu (voxel) karakterler
// + masalar + sürükleyerek döndürme. Yeni özgün karakterler (Lexo/Lexa dışı) sonraki aşamada bu bileşene girer.
// Yalnızca istemcide, dinamik import ile yüklenir (bkz. focus/page.tsx).
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type Scene3DSeat = { public_id: string; nickname: string; state: 'focus' | 'break'; is_me: boolean };

function hueOf(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return h;
}

function makeCharacter(s: Scene3DSeat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.8, 0.45),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(`hsl(${hueOf(s.nickname)}, 65%, 55%)`) }),
  );
  body.position.y = 0.95;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), new THREE.MeshStandardMaterial({ color: 0xffd9b8 }));
  head.position.y = 1.65;
  head.name = 'head';
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1f2937 });
  for (const x of [-0.13, 0.13]) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.02), eyeMat);
    e.position.set(x, 1.7, 0.28);
    g.add(e);
  }
  g.add(body, head);
  if (s.state === 'break') {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    cup.position.set(0.5, 1.0, 0.25);
    g.add(cup);
  }
  if (s.is_me) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: 0x4c6fff }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.02;
    g.add(ring);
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
    const h = 320;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(dark ? 0x0f172a : 0xeef2ff);
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const sun = new THREE.DirectionalLight(0xffffff, 1.1);
    sun.position.set(4, 8, 5);
    scene.add(sun);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshStandardMaterial({ color: dark ? 0x1e293b : 0xdbe4ff }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const people = new THREE.Group();
    scene.add(people);
    const build = () => {
      people.clear();
      const list = seatsRef.current;
      const n = Math.max(list.length, 1);
      list.forEach((s, i) => {
        const a = (i / n) * Math.PI * 2;
        const r = n === 1 ? 0 : 3.2;
        const holder = new THREE.Group();
        holder.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
        holder.rotation.y = a + Math.PI; // merkeze bak
        const desk = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.7), new THREE.MeshStandardMaterial({ color: 0xb08968 }));
        desk.position.set(0, 0.7, 0.55);
        holder.add(desk, makeCharacter(s));
        people.add(holder);
      });
    };
    rebuild.current = build;
    build();

    // Sürükleyerek yatay döndürme
    let yaw = 0.4;
    let dragging = false;
    let lastX = 0;
    const dom = renderer.domElement;
    dom.style.touchAction = 'pan-y';
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; };
    const move = (e: PointerEvent) => { if (dragging) { yaw += (e.clientX - lastX) * 0.01; lastX = e.clientX; } };
    const up = () => { dragging = false; };
    dom.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);

    let raf = 0;
    const t0 = performance.now();
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      if (!dragging) yaw += 0.002;
      camera.position.set(Math.sin(yaw) * 9, 6, Math.cos(yaw) * 9);
      camera.lookAt(0, 0.9, 0);
      people.children.forEach((hld, i) => {
        const head = hld.getObjectByName('head');
        if (head) head.position.y = 1.65 + Math.sin(t * 1.5 + i) * 0.015;
      });
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop();

    const onResize = () => {
      const nw = mount.clientWidth || 320;
      renderer.setSize(nw, h);
      camera.aspect = nw / h;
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

  return <div ref={mountRef} className="w-full overflow-hidden rounded-xl" style={{ height: 320 }} aria-label="3D" role="img" />;
}
