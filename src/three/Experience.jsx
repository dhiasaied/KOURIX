import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../store/useStore';
import { QUALITY, resolutionScale, stepDown } from '../lib/quality';
import { CameraRig } from './CameraRig';
import { Lighting } from './Lighting';
import { SkyDome } from './SkyDome';
import { Stadium } from './Stadium';
import { Effects } from './Effects';

/** Flags the scene as ready once real frames have been drawn, so the loader can lift. */
function Ready() {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 3) useStore.setState({ ready: true });
  });
  return null;
}

function DevHandle() {
  const state = useThree();
  useEffect(() => { if (import.meta.env.DEV) window.__r3f = state; }, [state]);
  return null;
}

export function Experience() {
  const quality = useStore((s) => s.quality);
  const setQuality = useStore((s) => s.setQuality);
  const q = QUALITY[quality];

  return (
    <Canvas
      className="stage"
      dpr={Math.min(devicePixelRatio, q.dpr) * resolutionScale()}
      shadows={{ type: THREE.PCFShadowMap }}
      gl={{ antialias: !q.effects, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 34, near: 0.5, far: 4000, position: [300, 200, 300] }}
      onCreated={({ scene }) => { scene.fog = new THREE.Fog('#d8e3ea', 420, 1500); }}
    >
      <PerformanceMonitor
        bounds={() => [28, 55]} flipflops={2}
        onDecline={() => { if (!QUALITY[quality].locked) setQuality(stepDown(quality)); }}
      />
      <SkyDome />
      <Lighting shadowSize={q.shadows} />
      <Stadium segments={q.segments} />
      <CameraRig />
      {q.effects && <Effects samples={q.samples} />}
      <Ready />
      <DevHandle />
    </Canvas>
  );
}
