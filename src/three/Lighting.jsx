import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { rig } from '../lib/rig';

const SUN = new THREE.Color('#fff1dc'), MOON = new THREE.Color('#9fb6ff');

/** Afternoon sun with long roof shadows; at night a cool moon plus the floodlight wash. */
export function Lighting({ shadowSize }) {
  const sun = useRef(), flood = useRef(), hemi = useRef();
  const { gl, scene } = useThree();
  const frames = useRef(0);
  const target = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    frames.current = 0;
    sun.current.target = target;
  }, [gl, shadowSize, target]);

  useFrame(() => {
    const n = rig.night;
    // Shadows are static (the sun never moves), so redraw them only for the first frames.
    if (frames.current < 4) { gl.shadowMap.needsUpdate = true; frames.current++; }
    sun.current.intensity = THREE.MathUtils.lerp(3.4, 0.25, n);
    sun.current.color.copy(SUN).lerp(MOON, n);
    flood.current.intensity = n * 4.2;
    hemi.current.intensity = THREE.MathUtils.lerp(0.9, 0.22, n);
    hemi.current.color.set(n > 0.5 ? '#6f86c8' : '#cfe6ff');
    scene.environmentIntensity = THREE.MathUtils.lerp(0.8, 0.18, n);
  });

  return (
    <>
      <primitive object={target} />
      <directionalLight
        ref={sun} position={[-170, 230, 150]} castShadow={shadowSize > 0}
        shadow-mapSize={[shadowSize, shadowSize]} shadow-bias={-0.0004} shadow-normalBias={0.6}
        shadow-camera-left={-190} shadow-camera-right={190} shadow-camera-top={190} shadow-camera-bottom={-190}
        shadow-camera-near={10} shadow-camera-far={700}
      />
      <spotLight ref={flood} position={[0, 150, 0]} angle={0.46} penumbra={0.8} decay={0} color="#fff7ea" />
      <hemisphereLight ref={hemi} args={['#cfe6ff', '#b08a66', 0.9]} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.5} position={[0, 40, -60]} scale={[120, 30, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.2} position={[80, 20, 40]} rotation-y={-Math.PI / 2} scale={[80, 20, 1]} color="#ffe4c4" />
        <Lightformer form="ring" intensity={1.5} position={[-60, 80, 30]} scale={30} color="#cfe0ff" />
        <mesh scale={300}><sphereGeometry args={[1, 16, 8]} /><meshBasicMaterial color="#6d8fb0" side={THREE.BackSide} /></mesh>
      </Environment>
    </>
  );
}
