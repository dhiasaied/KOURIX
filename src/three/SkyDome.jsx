import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { rig } from '../lib/rig';

const DAY_FOG = new THREE.Color('#d8e3ea'), NIGHT_FOG = new THREE.Color('#0b1224'), DUSK_FOG = new THREE.Color('#d9a88f');

/** Gradient sky that fades from a Mediterranean afternoon to a starry match night. */
export function SkyDome() {
  const scene = useThree((s) => s.scene);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uNight: { value: 0 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec3 vDir; uniform float uNight;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
      void main(){
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 dayTop = vec3(0.20,0.47,0.82), dayHor = vec3(0.85,0.91,0.95);
        vec3 nTop = vec3(0.01,0.02,0.06), nHor = vec3(0.07,0.10,0.20);
        float t = pow(max(h,0.0), 0.55);
        vec3 day = mix(dayHor, dayTop, t);
        vec3 dusk = mix(vec3(0.98,0.62,0.42), vec3(0.24,0.28,0.52), t);
        vec3 night = mix(nHor, nTop, t);
        vec3 col = uNight < 0.5 ? mix(day, dusk, uNight * 2.0) : mix(dusk, night, uNight * 2.0 - 1.0);
        vec3 cell = floor(vDir * 420.0);
        float star = step(0.9975, hash(cell)) * smoothstep(0.05, 0.4, h);
        col += star * smoothstep(0.6, 1.0, uNight) * 0.9;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  }), []);

  useFrame(() => {
    mat.uniforms.uNight.value = rig.night;
    if (scene.fog) {
      const n = rig.night;
      scene.fog.color.copy(DAY_FOG).lerp(DUSK_FOG, Math.min(1, n * 2)).lerp(NIGHT_FOG, Math.max(0, n * 2 - 1));
    }
  });

  return <mesh material={mat} scale={1800} renderOrder={-1}><sphereGeometry args={[1, 32, 16]} /></mesh>;
}
