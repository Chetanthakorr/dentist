import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  BRAND,
  Backdrop,
  IMPLANT_HEIGHT,
  Rig,
  Shadow,
  buildArch,
  buildImplantScrew,
  buildToothGeometry,
  makeGlassMaterial,
  setShadow,
  type Quality,
} from "./shared";

export type ModelKind = "tooth" | "arch" | "implant";
export type ViewerControl = { rotY: number; rotX: number; dragging: boolean };

const damp = THREE.MathUtils.damp;

function Models({ kind, ctl, quality, reduced }: { kind: ModelKind; ctl: ViewerControl; quality: Quality; reduced: boolean }) {
  const rig = useRef<THREE.Group>(null);
  const groups = { tooth: useRef<THREE.Group>(null), arch: useRef<THREE.Group>(null), implant: useRef<THREE.Group>(null) };
  const shadow = useRef<THREE.Group>(null);
  const instanced = useRef<THREE.InstancedMesh>(null);
  const cur = useRef({ ry: 0, rx: 0, tooth: 0, arch: 0, implant: 0 });

  const clear = useMemo(() => makeGlassMaterial(quality, "clear"), [quality]);
  const frost = useMemo(() => makeGlassMaterial(quality, "frost"), [quality]);
  const tooth = useMemo(() => buildToothGeometry(), []);
  const crown = useMemo(() => buildToothGeometry({ roots: false, p: 2.6 }), []);
  const screw = useMemo(() => buildImplantScrew(), []);
  const arch = useMemo(() => buildArch(), []);
  const abutment = useMemo(() => new THREE.CylinderGeometry(0.2, 0.28, 0.6, 48), []);

  useEffect(() => {
    const mesh = instanced.current;
    if (!mesh) return;
    arch.matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
  }, [arch]);

  useEffect(
    () => () => {
      [clear, frost, tooth, crown, screw, arch.tube, abutment].forEach((o) => o.dispose());
    },
    [clear, frost, tooth, crown, screw, arch, abutment]
  );

  const config = {
    tooth: { s: 1.2, y: 0.15, rx: 0 },
    arch: { s: 0.92, y: -0.15, rx: 0.78 },
    implant: { s: 0.98, y: 0.1, rx: 0 },
  } as const;

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const t = state.clock.elapsedTime;
    const c = cur.current;
    if (!ctl.dragging && !reduced) ctl.rotY += dt * 0.18;
    ctl.rotX = THREE.MathUtils.clamp(ctl.rotX, -0.6, 0.6);
    c.ry = damp(c.ry, ctl.rotY, 6, dt);
    c.rx = damp(c.rx, ctl.rotX, 6, dt);
    const float = reduced ? 0 : Math.sin(t * 0.8) * 0.08;
    if (rig.current) {
      rig.current.rotation.y = c.ry;
      rig.current.position.y = float;
    }
    (Object.keys(groups) as ModelKind[]).forEach((k) => {
      const g = groups[k].current;
      if (!g) return;
      c[k] = damp(c[k], kind === k ? 1 : 0, 5, dt);
      g.visible = c[k] > 0.015;
      const cf = config[k];
      g.scale.setScalar(cf.s * c[k]);
      g.position.y = cf.y;
      g.rotation.x = cf.rx + c.rx;
    });
    if (shadow.current) {
      shadow.current.position.set(0, -2.45, -0.2);
      setShadow(shadow.current, 1.2 - float * 0.8, 0.95);
    }
  });

  return (
    <>
      <group ref={rig}>
        <group ref={groups.tooth}>
          <mesh geometry={tooth} material={clear} />
        </group>
        <group ref={groups.arch}>
          <instancedMesh ref={instanced} args={[crown, clear, arch.matrices.length]} frustumCulled={false} />
          <mesh geometry={arch.tube} material={frost} />
        </group>
        <group ref={groups.implant} position={[0, 0, 0]}>
          <group position={[0, -IMPLANT_HEIGHT * 0.38, 0]}>
            <mesh geometry={screw} material={frost} />
            <mesh geometry={abutment} material={clear} position={[0, 1.25 + 0.15 + 0.3, 0]} />
            <mesh geometry={crown} material={clear} position={[0, 1.25 + 0.15 + 0.6 + 0.42, 0]} scale={[0.62, 0.52, 0.6]} />
          </group>
        </group>
      </group>
      <Shadow ref={shadow} />
    </>
  );
}

export default function ViewerCanvas({
  kind,
  ctl,
  active,
  quality,
  reduced,
  onReady,
}: {
  kind: ModelKind;
  ctl: ViewerControl;
  active: boolean;
  quality: Quality;
  reduced: boolean;
  onReady?: () => void;
}) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, quality === "high" ? 1.5 : 1.25]}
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
      <Backdrop focus={[0.5, 0.48]} />
      <Models kind={kind} ctl={ctl} quality={quality} reduced={reduced} />
    </Canvas>
  );
}
