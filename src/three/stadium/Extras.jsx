import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { L } from '../../lib/shape';
import { flagTexture, screenTexture } from '../../lib/textures';
import { rig } from '../../lib/rig';

/** Big screen above the east curve and the Tunisian flag laid over the main stand's upper tier. */
export function Extras() {
  const screen = useMemo(screenTexture, []);
  const flag = useMemo(flagTexture, []);
  const last = useRef(-1);
  const screenMat = useMemo(() => new THREE.MeshBasicMaterial({ map: screen.texture, toneMapped: false }), [screen]);

  useFrame(() => {
    const mode = rig.night > 0.5 ? 1 : 0;
    const minute = 60 + Math.round(rig.kick * 7);
    const key = mode * 100 + minute;
    if (key !== last.current) { last.current = key; screen.draw(mode === 1, minute); }
    screenMat.color.setScalar(0.85 + rig.night * 0.6);
  });

  return (
    <group>
      <group position={[L + 103, 40.2, 0]} rotation-y={-Math.PI / 2}>
        <mesh material={screenMat}><planeGeometry args={[18, 7.5]} /></mesh>
        <mesh position-z={-0.4} castShadow><boxGeometry args={[19, 8.4, 0.7]} /><meshStandardMaterial color="#20232a" roughness={0.6} /></mesh>
      </group>
      <mesh position={[0, 28.8, -92]} rotation-x={-THREE.MathUtils.degToRad(55)} receiveShadow>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial map={flag} roughness={0.85} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </group>
  );
}
