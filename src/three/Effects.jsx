import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { rig } from '../lib/rig';

export function Effects({ samples }) {
  const bloom = useRef();
  useFrame(() => { if (bloom.current) bloom.current.intensity = 0.25 + rig.night * 0.9; });
  return (
    <EffectComposer multisampling={samples} disableNormalPass>
      <Bloom ref={bloom} mipmapBlur luminanceThreshold={0.92} luminanceSmoothing={0.2} intensity={0.4} />
      <Vignette offset={0.3} darkness={0.55} />
    </EffectComposer>
  );
}
