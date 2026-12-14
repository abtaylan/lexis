'use client';
// Karakterim önizlemesi — seçilen yapılandırmayla tek karakter + masa; sürükleyerek döner. Yapılandırma değişince model yeniden kurulur.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { makeCharacter, makeDesk, type Rig } from './characterModel';
import type { CharacterConfig } from '@/lib/character';

export default function CharacterPreview3D({ config, dark }: { config: CharacterConfig; dark: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const cfgRef = useRef(config);
  const rebuild = useRef<(() => void) | null>(null);
  useEffect(() => { cfgRef.current = config; rebuild.current?.(); }, [config]);

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 1.9, 4.6);
    camera.lookAt(0, 1.15, 0.4);
    scene.add(new THREE.HemisphereLight(0xffffff, dark ? 0x334155 : 0xcbd5e1, 1.1));
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
    sun.position.set(3, 5, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -1, near: 1, far: 14 });
    scene.add(sun);
    const stage = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 0.12, 40), new THREE.MeshStandardMaterial({ color: dark ? 0x1e293b : 0xe2e8f0, roughness: 0.8 }));
    stage.position.y = -0.06; stage.receiveShadow = true; scene.add(stage);
    const pivot = new THREE.Group(); scene.add(pivot);
    let rig: Rig | null = null;
    const build = () => {
      pivot.clear();
      const seat = { public_id: 'me', nickname: 'preview', state: 'focus' as const, is_me: false, outfit: cfgRef.current };
      const ch = makeCharacter(seat, null);
      pivot.add(makeDesk(seat), ch);
      rig = ch.userData.rig as Rig;
    };
    build(); rebuild.current = build;

    let yaw = -0.35, drag = false, lastX = 0;
    const down = (e: PointerEvent) => { drag = true; lastX = e.clientX; (e.target as Element).setPointerCapture?.(e.pointerId); };
    const move = (e: PointerEvent) => { if (drag) { yaw += (e.clientX - lastX) * 0.01; lastX = e.clientX; } };
    const up = () => { drag = false; };
    renderer.domElement.addEventListener('pointerdown', down);
    renderer.domElement.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.style.cursor = 'grab';

    const resize = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(el);
    const clock = new THREE.Clock();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const t = clock.getElapsedTime();
      if (!drag) yaw += 0.003;
      pivot.rotation.y = yaw;
      if (rig) {
        rig.torso.scale.y = 1 + Math.sin(t * 1.8) * 0.012;
        rig.head.rotation.y = Math.sin(t * 0.7) * 0.15;
        rig.armL.rotation.x = Math.sin(t * 9) * 0.05; rig.armR.rotation.x = Math.sin(t * 9 + 1.7) * 0.05;
        const blink = (t % 3.4) > 3.28 ? 0.1 : 1;
        rig.eyes.forEach((e) => (e.scale.y = 1.25 * blink));
      }
      renderer.render(scene, camera);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); rebuild.current = null;
      window.removeEventListener('pointerup', up);
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [dark]);

  return <div ref={host} className="h-60 w-full overflow-hidden rounded-2xl bg-gradient-to-b from-sky-100 to-indigo-100 dark:from-slate-800 dark:to-slate-900 sm:h-72" />;
}
