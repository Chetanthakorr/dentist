import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BRAND, Backdrop, Rig, Shadow, buildToothGeometry, makeGlassMaterial, setShadow, stage, type Quality } from "./shared";

const damp = THREE.MathUtils.damp;

function HeroTooth({ quality, reduced }: { quality: Quality; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Group>(null);
  const geo = useMemo(() => buildToothGeometry(), []);
  const mat = useMemo(() => makeGlassMaterial(quality), [quality]);
  const cur = useRef({ x: 0, y: 0, rx: 0, ry: -1.6, rz: 0, px: 0, py: 0 });

  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat]
  );

  useFrame((state, dtRaw) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(dtRaw, 0.05);
    const t = state.clock.elapsedTime;
    const vw = state.viewport.width;
    const vh = state.viewport.height;
    const wide = vw / vh > 1.2;
    const { intro, scroll } = stage.hero;
    const m = reduced ? 0 : 1;
    const c = cur.current;

    c.px = damp(c.px, stage.pointer.x, 3, dt);
    c.py = damp(c.py, stage.pointer.y, 3, dt);

    const base = Math.min(1.12, vw / 5.8) * (wide ? 1 : 0.92);
    const targetX = wide ? vw * 0.21 : 0;
    const targetY = wide ? 0.05 : vh * 0.14;
    c.x = damp(c.x, targetX, 4, dt);
    c.y = damp(c.y, targetY, 4, dt);

    const floatY = Math.sin(t * 0.8) * 0.12 * m;
    const y = c.y + floatY + (1 - intro) * -2.4 + scroll * 0.9;
    const ry = c.px * 0.38 + (1 - intro) * -1.6 + scroll * 1.2 + Math.sin(t * 0.35) * 0.1 * m;
    const rx = -c.py * 0.22 + Math.sin(t * 0.5) * 0.05 * m + scroll * 0.15;
    const rz = Math.sin(t * 0.45) * 0.035 * m - c.px * 0.05;
    c.rx = damp(c.rx, rx, 5, dt);
    c.ry = damp(c.ry, ry, 5, dt);
    c.rz = damp(c.rz, rz, 5, dt);

    const s = base * (0.55 + 0.45 * intro) * (1 - scroll * 0.15);
    g.position.set(c.x + c.px * 0.12, y, Math.sin(t * 0.6) * 0.15 * m + c.py * 0.1);
    g.rotation.set(c.rx, c.ry, c.rz);
    g.scale.setScalar(s);

    const sh = shadow.current;
    if (sh) {
      sh.position.set(c.x, c.y - 2.35 * base, -0.4);
      const lift = (y - c.y) * 0.25;
      setShadow(sh, base * (1.45 - lift * 0.6 - scroll * 0.5) * (0.6 + 0.4 * intro), intro * (1 - scroll * 1.2) * (0.9 - lift * 0.4));
    }
  });

  return (
    <>
      <group ref={group}>
        <mesh geometry={geo} material={mat} />
      </group>
      <Shadow ref={shadow} />
    </>
  );
}

function FocusBackdrop() {
  // Tooth sits right-of-centre on wide screens; keep the mauve light centred behind it.
  return <BackdropFollower />;
}

function BackdropFollower() {
  const wideFocus: [number, number] = [0.71, 0.5];
  return <Backdrop focus={typeof window !== "undefined" && window.innerWidth / window.innerHeight > 1.2 ? wideFocus : [0.5, 0.42]} />;
}

export default function HeroCanvas({ active, quality = "high", reduced = false, onReady }: { active: boolean; quality?: Quality; reduced?: boolean; onReady?: () => void }) {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      stage.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      stage.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (!reduced) window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduced]);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.6]}
      camera={{ position: [0, 1.2, 11], fov: 30, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      onCreated={({ gl, camera }) => {
        gl.setClearColor(BRAND.charcoal);
        camera.lookAt(0, -0.05, 0);
        onReady?.();
      }}
    >
      <color attach="background" args={[BRAND.charcoal]} />
      <Rig />
      <FocusBackdrop />
      <HeroTooth quality={quality} reduced={reduced} />
    </Canvas>
  );
}
