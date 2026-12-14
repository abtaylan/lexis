// Karakterim 3D modeli (14 Aralık 2026) — yuvarlak (kapsül/küre) kodla üretilmiş karakter + masa. Harici model/doku yok.
// Görünüm CharacterConfig'ten gelir (lib/character.ts); yoksa takma adından türer. Hem Birlikte Çalış odası hem Karakterim önizlemesi kullanır.
import * as THREE from 'three';
import { HAIR, SKIN, TOP, resolveConfig, type CharacterConfig } from '@/lib/character';

export type Scene3DSeat = { public_id: string; nickname: string; state: 'focus' | 'break'; is_me: boolean; outfit?: unknown };

export function hashOf(name: string) {
  let h = 7;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return h;
}

export const std = (color: THREE.ColorRepresentation, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.8, ...extra });

export function shadowed<T extends THREE.Mesh>(m: T, cast = true, receive = true) {
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}
export function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat));
  m.position.set(x, y, z);
  return m;
}
export function ball(r: number, mat: THREE.Material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mat));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
}
export function capsule(r: number, len: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), mat));
  m.position.set(x, y, z);
  return m;
}
export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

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

export type Rig = { head: THREE.Object3D; eyes: THREE.Object3D[]; armL: THREE.Object3D; armR: THREE.Object3D; torso: THREE.Object3D; phase: number; asleep: boolean };

/** label null → isim etiketi çizilmez (Karakterim önizlemesi). laptop false → masasız önizleme için ekran gizlenir. */
export function makeCharacter(s: Scene3DSeat, label: string | null) {
  const cfg: CharacterConfig = resolveConfig(s.nickname, s.outfit);
  const h = hashOf(s.nickname);
  const g = new THREE.Group();
  const topCol = new THREE.Color(TOP[+cfg.topColor % TOP.length]);
  const clothMat = std(topCol, { roughness: 0.65 });
  const darkCloth = std(topCol.clone().multiplyScalar(0.7), { roughness: 0.7 });
  const skinMat = std(SKIN[+cfg.skin % SKIN.length], { roughness: 0.55 });
  const hairMat = std(HAIR[+cfg.hairColor % HAIR.length], { roughness: 0.9 });

  // gövde + üst giysi stili
  const torso = new THREE.Group();
  const body = capsule(0.3, 0.32, clothMat, 0, 1.0, 0);
  body.scale.set(1, 1, 0.78);
  torso.add(body);
  if (cfg.topStyle === 'hoodie') { torso.add(ball(0.2, darkCloth, 0, 1.3, -0.17, 1.3, 0.9, 0.8)); torso.add(box(0.36, 0.14, 0.04, darkCloth, 0, 0.82, 0.24)); }
  if (cfg.topStyle === 'sweater') { const c = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 18), darkCloth); c.position.set(0, 1.3, 0.02); c.rotation.x = Math.PI / 2; torso.add(c); torso.add(box(0.62, 0.07, 0.4, darkCloth, 0, 0.72, 0)); }
  if (cfg.topStyle === 'jacket') { torso.add(box(0.05, 0.62, 0.04, std(0xf1f5f9), 0, 1.0, 0.25)); torso.add(box(0.2, 0.08, 0.05, std(0xf1f5f9), -0.12, 1.28, 0.24), box(0.2, 0.08, 0.05, std(0xf1f5f9), 0.12, 1.28, 0.24)); }
  if (cfg.topStyle === 'vest') { torso.add(box(0.5, 0.5, 0.02, std(0xf8fafc), 0, 1.0, 0.24)); }
  g.add(torso);
  for (const x of [-0.16, 0.16]) { // oturan bacaklar
    const leg = capsule(0.11, 0.38, std(0x334155), x, 0.58, 0.28);
    leg.rotation.x = Math.PI / 2;
    g.add(leg, capsule(0.09, 0.3, std(0x334155), x, 0.28, 0.5));
  }
  const sleeve = cfg.topStyle === 'vest' ? skinMat : clothMat;
  const mkArm = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.22, 0.02);
    const arm = capsule(0.08, 0.34, sleeve, 0, -0.05, 0.2);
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
  head.add(ball(0.045, skinMat, 0, -0.02, 0.3, 1, 1, 0.7));
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const eyes: THREE.Object3D[] = [];
  for (const x of [-0.11, 0.11]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), eyeMat);
    e.position.set(x, 0.05, 0.27);
    e.scale.set(1, s.state === 'break' ? 0.18 : 1.25, 0.6);
    head.add(e); eyes.push(e);
    if (s.state !== 'break') {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      sp.position.set(x + 0.01, 0.065, 0.298); head.add(sp);
    }
  }
  for (const x of [-0.18, 0.18]) {
    const ch = new THREE.Mesh(new THREE.CircleGeometry(0.045, 12), new THREE.MeshBasicMaterial({ color: 0xff9aa8, transparent: true, opacity: 0.55 }));
    ch.position.set(x, -0.04, 0.268); ch.rotation.y = x < 0 ? -0.35 : 0.35; head.add(ch);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), new THREE.MeshBasicMaterial({ color: 0x7c2d12 }));
  smile.position.set(0, -0.09, 0.285); smile.rotation.z = Math.PI; head.add(smile);

  // saç (şapka varsa üst kısmı gizlenir)
  const cap = (r = 0.325) => {
    const m = shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat));
    m.position.set(0, 0.02, -0.02); m.rotation.x = -0.12; return m;
  };
  const hatOn = cfg.hat !== 'none';
  switch (cfg.hairStyle) {
    case 'short': if (!hatOn) head.add(cap()); break;
    case 'long': if (!hatOn) head.add(cap()); head.add(capsule(0.2, 0.3, hairMat, 0, -0.12, -0.2)); break;
    case 'bun': if (!hatOn) head.add(cap()); head.add(ball(0.12, hairMat, 0, hatOn ? 0.3 : 0.36, -0.12)); break;
    case 'twin': if (!hatOn) head.add(cap(0.33)); head.add(ball(0.1, hairMat, -0.3, 0.12, -0.02), ball(0.1, hairMat, 0.3, 0.12, -0.02)); break;
    case 'curly': for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; head.add(ball(0.11, hairMat, Math.sin(a) * 0.26, 0.17 + (i % 2) * 0.08, Math.cos(a) * 0.2 - 0.04)); } if (!hatOn) head.add(ball(0.16, hairMat, 0, 0.3, -0.02)); break;
    default: break; // bald
  }

  // şapka
  const hatCol = std(topCol.clone().offsetHSL(0.5, 0, 0));
  if (cfg.hat === 'cap') {
    const dome = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.335, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), hatCol)); dome.position.set(0, 0.06, -0.01);
    const brim = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), hatCol)); brim.position.set(0, 0.07, 0.3); brim.rotation.y = Math.PI;
    head.add(dome, brim);
  } else if (cfg.hat === 'beanie') {
    const dome = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), std(0xef4444))); dome.position.set(0, 0.05, -0.01);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 8, 24), std(0xfecaca)); band.rotation.x = Math.PI / 2; band.position.set(0, 0.1, -0.01);
    head.add(dome, band, ball(0.07, std(0xfecaca), 0, 0.4, -0.01));
  } else if (cfg.hat === 'sunhat') {
    const brim = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 28), std(0xf5d38a))); brim.position.set(0, 0.17, 0);
    const dome = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.2, 24), std(0xf5d38a))); dome.position.set(0, 0.28, 0);
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.025, 6, 24), std(0xe11d48)); rib.rotation.x = Math.PI / 2; rib.position.set(0, 0.2, 0);
    head.add(brim, dome, rib);
  } else if (cfg.hat === 'crown') {
    const gold = std(0xfacc15, { metalness: 0.7, roughness: 0.3, emissive: 0x7a5a00, emissiveIntensity: 0.3 });
    const ring = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.12, 20), gold)); ring.position.set(0, 0.33, 0); head.add(ring);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const sp = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 8), gold)); sp.position.set(Math.sin(a) * 0.2, 0.46, Math.cos(a) * 0.2); head.add(sp); }
  }

  // gözlük
  if (cfg.glasses !== 'none') {
    const fr = new THREE.MeshBasicMaterial({ color: 0x111827 });
    for (const x of [-0.11, 0.11]) {
      if (cfg.glasses === 'round') { const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.01, 8, 18), fr); r.position.set(x, 0.05, 0.285); head.add(r); }
      else if (cfg.glasses === 'square') { head.add(box(0.15, 0.1, 0.012, fr, x, 0.05, 0.288).scale.set(1, 1, 1) as unknown as THREE.Object3D); const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.07), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.55 })); gl.position.set(x, 0.05, 0.296); head.add(gl); }
      else { head.add(box(0.16, 0.09, 0.02, fr, x, 0.05, 0.288)); }
    }
    head.add(box(0.06, 0.012, 0.012, fr, 0, 0.06, 0.29));
  }
  // kulaklık / kedi kulağı
  if (cfg.ears === 'headphones') {
    const hp = std(0x1f2937);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 8, 24, Math.PI), hp); band.rotation.z = 0; band.position.set(0, 0.03, 0); head.add(band);
    for (const x of [-0.33, 0.33]) { const cup = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 16), std(0xef4444))); cup.rotation.z = Math.PI / 2; cup.position.set(x, 0.03, 0); head.add(cup); }
  } else if (cfg.ears === 'catears') {
    for (const x of [-0.18, 0.18]) { const e = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 4), hairMat)); e.position.set(x, 0.33, -0.02); e.rotation.z = x < 0 ? 0.25 : -0.25; head.add(e); }
  }
  g.add(head);

  // laptop
  const lap = new THREE.Group();
  lap.name = 'laptop';
  lap.position.set(0, 0.8, 0.82);
  lap.add(box(0.62, 0.03, 0.42, std(0xcbd5e1, { metalness: 0.4, roughness: 0.4 }), 0, 0.015, 0));
  const scr = new THREE.Group();
  scr.position.set(0, 0.03, 0.2); scr.rotation.x = -0.35;
  scr.add(box(0.62, 0.4, 0.025, std(0x94a3b8, { metalness: 0.4, roughness: 0.4 }), 0, 0.2, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshBasicMaterial({ color: s.state === 'break' ? 0x1e293b : 0xdbeafe }));
  face.position.set(0, 0.2, -0.014); face.rotation.y = Math.PI; scr.add(face);
  lap.add(scr);
  g.add(lap);

  if (s.state === 'break') {
    const cup = new THREE.Group();
    cup.position.set(0.5, 0.83, 0.72);
    cup.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.12, 14), std(0xffffff))));
    const steam = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }));
    steam.position.y = 0.14; steam.name = 'steam'; cup.add(steam);
    g.add(cup);
  }
  if (s.is_me) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.035, 8, 40), new THREE.MeshBasicMaterial({ color: 0x4c6fff }));
    ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.03, 0.25); g.add(ring);
  }
  if (label) { const tag = nameTag(label, s.is_me); tag.position.set(0, 2.38, 0.1); g.add(tag); }

  const rig: Rig = { head, eyes, armL, armR, torso, phase: (h % 100) / 10, asleep: s.state === 'break' };
  g.userData.rig = rig;
  return g;
}

export function makeDesk(s: Scene3DSeat) {
  const cfg = resolveConfig(s.nickname, s.outfit);
  const g = new THREE.Group();
  const wood = std(0xb88a5e, { roughness: 0.55 });
  const dark = std(0x6f5139, { roughness: 0.6 });
  g.add(box(1.45, 0.07, 0.85, wood, 0, 0.76, 0.8));
  for (const [x, z] of [[-0.66, 0.45], [0.66, 0.45], [-0.66, 1.15], [0.66, 1.15]]) g.add(box(0.07, 0.72, 0.07, dark, x, 0.38, z));
  g.add(box(0.66, 0.08, 0.6, std(0x475569), 0, 0.5, -0.02), box(0.66, 0.55, 0.07, std(0x475569), 0, 0.82, -0.32));
  for (const [x, z] of [[-0.26, -0.24], [0.26, -0.24], [-0.26, 0.2], [0.26, 0.2]]) g.add(box(0.05, 0.5, 0.05, dark, x, 0.25, z));
  const bc = new THREE.Color().setHSL((hashOf(s.public_id) % 360) / 360, 0.5, 0.45);
  g.add(box(0.34, 0.05, 0.26, std(bc), -0.55, 0.825, 0.82), box(0.3, 0.04, 0.24, std(0xf59e0b), -0.55, 0.87, 0.82));
  g.add(box(0.13, 0.025, 0.13, std(0x374151), 0.58, 0.81, 0.98), box(0.025, 0.36, 0.025, std(0x374151), 0.58, 0.99, 0.98));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.14, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.9, side: THREE.DoubleSide }));
  shade.position.set(0.58, 1.2, 0.98);
  g.add(shade);
  // masa eşyası (Karakterim: deskItem)
  const pot = std(0xb45309);
  const item = new THREE.Group(); item.position.set(0.3, 0.8, 1.05);
  if (cfg.deskItem === 'plant') { item.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.1, 12), pot)).translateY(0.05)); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const l = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 6), std(0x22a05a))); l.position.set(Math.sin(a) * 0.04, 0.2, Math.cos(a) * 0.04); l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); item.add(l); } }
  else if (cfg.deskItem === 'mug') { item.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 14), std(0xef4444))).translateY(0.05)); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 12), std(0xef4444)); hd.position.set(0.065, 0.05, 0); item.add(hd); }
  else if (cfg.deskItem === 'cactus') { item.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.08, 12), pot)).translateY(0.04)); item.add(capsule(0.045, 0.14, std(0x3f9b5c), 0, 0.17, 0), capsule(0.025, 0.06, std(0x3f9b5c), 0.07, 0.19, 0)); }
  else if (cfg.deskItem === 'globe') { item.add(box(0.1, 0.02, 0.1, std(0x6f5139), 0, 0.01, 0), ball(0.1, std(0x3b82f6, { roughness: 0.4 }), 0, 0.16, 0), ball(0.102, std(0x22c55e, { roughness: 0.6 }), 0.02, 0.17, 0.02, 0.6, 0.5, 0.6)); }
  g.add(item);
  return g;
}
