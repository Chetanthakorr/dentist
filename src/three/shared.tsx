/**
 * Shared 3D collection: one geometry kit, one glass material, one lighting rig, one backdrop,
 * one shadow treatment — so every tooth / arch / implant renders as part of the same set.
 */
import { forwardRef, useEffect, useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const BRAND = { mauve: "#99506D", charcoal: "#2A2A28", mauveLight: "#D9B4C5" };

// R3F v9 internally constructs THREE.Clock, which three now flags as deprecated. Silence only that known message.
if (typeof console !== "undefined" && !(console.warn as { __patched?: boolean }).__patched) {
  const original = console.warn.bind(console);
  const patched = (...args: unknown[]) => {
    if (typeof args[0] === "string" && args[0].includes("THREE.Clock")) return;
    original(...args);
  };
  (patched as unknown as { __patched: boolean }).__patched = true;
  console.warn = patched;
}

/** Mutable stores read inside useFrame (no React re-renders). */
export const stage = {
  hero: { intro: 0, scroll: 0 },
  pointer: { x: 0, y: 0 },
};

export type Quality = "high" | "lite";

/* ------------------------------- geometry -------------------------------- */
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function smooth(geo: THREE.BufferGeometry) {
  geo.deleteAttribute("uv");
  geo.deleteAttribute("normal");
  const merged = mergeVertices(geo, 1e-4);
  merged.computeVertexNormals();
  return merged;
}

/** Star-shaped radial tooth: superellipsoid crown + central fissure + optional twin roots. */
export function buildToothGeometry({ roots = true, a = 1, b = 0.86, c = 0.8, p = 3.1, detail = [120, 90] as [number, number] } = {}) {
  const geo = new THREE.SphereGeometry(1, detail[0], detail[1]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const r1 = new THREE.Vector3(-0.46, -1, 0.04).normalize();
  const r2 = new THREE.Vector3(0.46, -1, -0.04).normalize();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const k = Math.pow(Math.abs(v.x / a), p) + Math.pow(Math.abs(v.y / b), p) + Math.pow(Math.abs(v.z / c), p);
    let rho = Math.pow(k, -1 / p);
    rho -= 0.2 * Math.exp(-(v.x * v.x) / 0.05) * smoothstep(0.25, 0.95, v.y);
    if (roots) {
      const g1 = Math.acos(Math.min(1, v.dot(r1)));
      const g2 = Math.acos(Math.min(1, v.dot(r2)));
      rho += 1.2 * (Math.exp(-((g1 / 0.34) ** 2)) + Math.exp(-((g2 / 0.34) ** 2)));
    }
    pos.setXYZ(i, v.x * rho, v.y * rho, v.z * rho);
  }
  return smooth(geo);
}

type Row = { y: number; r: (th: number) => number };

function buildRowsGeometry(rows: Row[], nu = 72) {
  const positions: number[] = [];
  const indices: number[] = [];
  rows.forEach((row) => {
    for (let i = 0; i <= nu; i++) {
      const th = (i / nu) * Math.PI * 2;
      const r = row.r(th);
      positions.push(Math.cos(th) * r, row.y, Math.sin(th) * r);
    }
  });
  for (let j = 0; j < rows.length - 1; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  return smooth(geo);
}

/** Helical-thread implant fixture with tapered tip and platform shoulder. */
export function buildImplantScrew() {
  const L = 2.5;
  const turns = 6.5;
  const tipR = 0.17;
  const rows: Row[] = [];
  for (let s = 0; s <= 10; s++) {
    const phi = (Math.PI / 2) * (1 - s / 10);
    rows.push({ y: -L / 2 - tipR * Math.sin(phi), r: () => Math.max(0.0001, tipR * Math.cos(phi)) });
  }
  const nv = 240;
  for (let j = 1; j <= nv; j++) {
    const t = j / nv;
    const baseR = tipR + 0.2 * smoothstep(0, 0.24, t);
    const depth = 0.09 * smoothstep(0.03, 0.22, t);
    rows.push({
      y: -L / 2 + t * L,
      r: (th) => {
        const f = (((t * turns - th / (Math.PI * 2)) % 1) + 1) % 1;
        const ridge = Math.pow(0.5 + 0.5 * Math.cos(f * Math.PI * 2), 2.2);
        return baseR + ridge * depth;
      },
    });
  }
  const top = L / 2;
  [
    [0.4, 0.0],
    [0.46, 0.04],
    [0.46, 0.1],
    [0.34, 0.15],
    [0.0001, 0.15],
  ].forEach(([r, dy]) => rows.push({ y: top + dy, r: () => r }));
  return buildRowsGeometry(rows, 80);
}

export const IMPLANT_HEIGHT = 2.5 + 0.17 + 0.15;

/** Dental arch: frosted gum band + instanced crowns placed along a horseshoe curve. */
export function buildArch() {
  const A = 2.5;
  const B = 2.0;
  const dense = 700;
  const phiMax = Math.PI * 0.66;
  const pts: THREE.Vector3[] = [];
  const lens: number[] = [0];
  for (let i = 0; i <= dense; i++) {
    const phi = (i / dense) * phiMax;
    pts.push(new THREE.Vector3(A * Math.sin(phi), 0, B * Math.cos(phi)));
    if (i) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
  }
  const at = (s: number) => {
    let lo = 0;
    let hi = dense;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (lens[mid] < s) lo = mid;
      else hi = mid;
    }
    const f = (s - lens[lo]) / Math.max(1e-6, lens[hi] - lens[lo]);
    const p = pts[lo].clone().lerp(pts[hi], f);
    const t = pts[hi].clone().sub(pts[lo]).normalize();
    const n = new THREE.Vector3(-t.z, 0, t.x);
    return { p, n };
  };
  const w = [0.46, 0.38, 0.42, 0.38, 0.38, 0.62, 0.62];
  const h = [0.78, 0.68, 0.76, 0.6, 0.58, 0.54, 0.5];
  const th = [0.34, 0.32, 0.42, 0.48, 0.5, 0.64, 0.64];
  const matrices: THREE.Matrix4[] = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const m = new THREE.Matrix4();
  let reach = 0;
  for (const side of [1, -1]) {
    let s = 0.01;
    for (let i = 0; i < w.length; i++) {
      const centre = s + w[i] / 2;
      const { p, n } = at(centre);
      const x = p.x * side;
      const nx = n.x * side;
      e.set(0, Math.atan2(nx, n.z), 0);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(x, 0.06 + (h[i] / 2) * 0.82, p.z), q, new THREE.Vector3(w[i] / 2, h[i] / 2, th[i] / 2));
      matrices.push(m.clone());
      s += w[i] + 0.02;
    }
    reach = s;
  }
  const curvePts: THREE.Vector3[] = [];
  const steps = 90;
  for (let i = -steps; i <= steps; i++) {
    const s = (Math.abs(i) / steps) * (reach + 0.1);
    const { p, n } = at(s);
    const side = i < 0 ? -1 : 1;
    curvePts.push(new THREE.Vector3(p.x * side - n.x * side * 0.14, -0.05, p.z - n.z * 0.14));
  }
  const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 260, 0.27, 28, false);
  return { matrices, tube };
}

/* -------------------------------- material -------------------------------- */
export function makeGlassMaterial(quality: Quality, variant: "clear" | "frost" = "clear") {
  if (quality === "lite") {
    return new THREE.MeshPhysicalMaterial({
      color: variant === "frost" ? "#d9bccb" : "#f1e4ea",
      roughness: variant === "frost" ? 0.35 : 0.1,
      metalness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
      sheen: 1,
      sheenColor: new THREE.Color(BRAND.mauveLight),
      sheenRoughness: 0.35,
    });
  }
  return new THREE.MeshPhysicalMaterial({
    color: "#fbf6f8",
    metalness: 0,
    roughness: variant === "frost" ? 0.34 : 0.04,
    transmission: 1,
    thickness: variant === "frost" ? 1.1 : 1.3,
    ior: 1.35,
    attenuationColor: new THREE.Color("#c27d9c"),
    attenuationDistance: variant === "frost" ? 3.2 : 7,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    specularIntensity: 1,
    envMapIntensity: 1.6,
  });
}

/* --------------------------- environment & lights ------------------------- */
function buildEnvScene() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(22, 14, 22), new THREE.MeshBasicMaterial({ color: "#1a1918", side: THREE.BackSide })));
  const panel = (w: number, h: number, pos: [number, number, number], rot: [number, number, number], col: string, k: number) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })
    );
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    s.add(mesh);
  };
  panel(11, 6, [0, 6.8, 0], [Math.PI / 2, 0, 0], "#ffffff", 5);
  panel(2.4, 10, [-10.8, 0, 2], [0, Math.PI / 2, 0], BRAND.mauve, 7);
  panel(1.4, 10, [10.8, 0, 0], [0, -Math.PI / 2, 0], "#ffffff", 9);
  panel(14, 3, [0, -1, -10.8], [0, 0, 0], BRAND.mauve, 3);
  panel(9, 4, [0, 1, 10.8], [0, Math.PI, 0], "#ffffff", 2.2);
  panel(12, 12, [0, -6.8, 0], [Math.PI / 2, 0, 0], BRAND.mauve, 0.9);
  return s;
}

export function Rig() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const envScene = buildEnvScene();
    const rt = pm.fromScene(envScene, 0.02);
    scene.environment = rt.texture;
    pm.dispose();
    return () => {
      scene.environment = null;
      rt.dispose();
      envScene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          (mesh.material as THREE.Material).dispose();
        }
      });
    };
  }, [gl, scene]);
  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} color="#ffffff" />
      <pointLight position={[-5, -1, 3]} intensity={55} distance={16} decay={2} color={BRAND.mauve} />
      <pointLight position={[5, -3, -2]} intensity={40} distance={16} decay={2} color={BRAND.mauve} />
    </>
  );
}

/* --------------------------------- backdrop ------------------------------- */
/**
 * Opaque charcoal plane with mauve light + fine rings. Because it is opaque it is
 * seen *through* the glass, producing real refraction and matching mauve reflections.
 */
export function Backdrop({ focus = [0.5, 0.5], depth = -5 }: { focus?: [number, number]; depth?: number }) {
  const camera = useThree((s) => s.camera);
  const viewport = useThree((s) => s.viewport);
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1600;
    c.height = 900;
    return c;
  }, []);
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [canvas]);
  useEffect(() => () => tex.dispose(), [tex]);

  const vp = viewport.getCurrentViewport(camera, [0, 0, depth]);
  let W = vp.width * 1.25;
  let H = W / (16 / 9);
  if (H < vp.height * 1.25) {
    H = vp.height * 1.25;
    W = H * (16 / 9);
  }
  const key = `${W.toFixed(2)}-${H.toFixed(2)}-${vp.width.toFixed(2)}-${vp.height.toFixed(2)}-${focus[0].toFixed(3)}-${focus[1].toFixed(3)}`;
  useEffect(() => {
    const ctx = canvas.getContext("2d")!;
    const ppw = 1600 / W;
    const cx = 800 + (focus[0] - 0.5) * vp.width * ppw;
    const cy = 450 + (focus[1] - 0.5) * vp.height * ppw;
    const R = 0.5 * vp.height * ppw;
    ctx.fillStyle = "#F6F1F3";
    ctx.fillRect(0, 0, 1600, 900);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
    g.addColorStop(0, "rgba(153,80,109,0.22)");
    g.addColorStop(0.55, "rgba(217,180,197,0.18)");
    g.addColorStop(1, "rgba(246,241,243,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1600, 900);
    // luminous mauve disc: the glass refracts this, giving the crystal its matching mauve body light
    const dr = R * 0.64;
    const dg = ctx.createRadialGradient(cx - dr * 0.25, cy - dr * 0.3, 0, cx, cy, dr);
    dg.addColorStop(0, "#EBDCE3");
    dg.addColorStop(1, "#D9B4C5");
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(cx, cy, dr, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    [
      [0.86, 0.24],
      [1.18, 0.14],
      [1.55, 0.08],
    ].forEach(([k, a]) => {
      ctx.strokeStyle = `rgba(153,80,109,${a})`;
      ctx.beginPath();
      ctx.arc(cx, cy, R * k, 0, Math.PI * 2);
      ctx.stroke();
    });
    tex.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <mesh position={[0, 0, depth]} scale={[W, H, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

/* --------------------------------- shadow -------------------------------- */
export const Shadow = forwardRef<THREE.Group>(function Shadow(_, ref) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.5, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <group ref={ref} rotation={[-1.15, 0, 0]}>
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[4.2, 4.2]} />
        <meshBasicMaterial map={tex} color="#000000" transparent opacity={0.6} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh>
        <planeGeometry args={[5.6, 5.6]} />
        <meshBasicMaterial map={tex} color={BRAND.mauve} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
});

export function setShadow(group: THREE.Group | null, scale: number, opacity: number) {
  if (!group) return;
  group.scale.setScalar(Math.max(0.01, scale));
  const base = [0.6, 0.4];
  group.children.forEach((child, i) => {
    const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
    mat.opacity = base[i] * Math.max(0, opacity);
  });
}
