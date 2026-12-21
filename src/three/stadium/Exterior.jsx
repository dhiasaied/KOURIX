import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { oval, sweep } from '../../lib/shape';
import { entranceTexture, facadeTexture, groundTexture, plazaTexture } from '../../lib/textures';
import { rig } from '../../lib/rig';
import { ROOF, struts } from './Roof';
import { mergeSimple } from './Bowl';

const R_FACADE = 109.3;
const toGeo = (s) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(s.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(s.nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(s.uv, 2));
  geo.setIndex(s.idx);
  return geo;
};

/** Mast positions round the outside: u on the oval. */
export const MASTS = [0.005, 0.195, 0.29, 0.41, 0.53, 0.67, 0.79, 0.91];

export function Exterior({ segments }) {
  const parts = useMemo(() => {
    const fTex = facadeTexture(), fEm = facadeTexture(true);
    const plaza = plazaTexture(); plaza.repeat.set(1, 1);
    const ground = groundTexture(); ground.wrapS = ground.wrapT = THREE.ClampToEdgeWrapping;
    return {
      facade: toGeo(sweep([[R_FACADE, 0], [R_FACADE, 42]], { segments: segments / 2, uScale: 12, flip: true })),
      facadeMat: new THREE.MeshStandardMaterial({ map: fTex, emissiveMap: fEm, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.85 }),
      plaza: toGeo(sweep([[R_FACADE, 0.05], [168, 0.05]], { segments: segments / 2, uScale: 8 })),
      plazaMat: new THREE.MeshStandardMaterial({ map: plaza, roughness: 0.95 }),
      groundMat: new THREE.MeshLambertMaterial({ map: ground }),
      kerb: toGeo(sweep([[168, 0.05], [168, 0.45], [169, 0.45], [169, 0.05]], { segments: segments / 2 })),
    };
  }, [segments]);

  useFrame(() => { parts.facadeMat.emissiveIntensity = Math.max(0, rig.night - 0.45) * 2.9; });

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.4} receiveShadow material={parts.groundMat}>
        <planeGeometry args={[1024, 1024]} />
      </mesh>
      <mesh geometry={parts.plaza} material={parts.plazaMat} receiveShadow />
      <mesh geometry={parts.kerb} receiveShadow><meshStandardMaterial color="#d8d2c8" /></mesh>
      <mesh geometry={parts.facade} material={parts.facadeMat} castShadow receiveShadow />
      <Masts />
      <Ramps />
      <Entrance />
      <Palms />
      <City />
    </group>
  );
}

/** White masts with a saucer platform near the top, stayed to the roof's outer edge. */
function Masts() {
  const { stays, mat } = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({ color: '#c9ced6', roughness: 0.4, metalness: 0.6 });
    const pairs = [];
    for (const u of MASTS) {
      const p = oval(u, 126);
      const top = new THREE.Vector3(p.x, 76, p.z);
      for (const du of [-0.03, -0.012, 0.012, 0.03]) {
        const q = oval(u + du, ROOF.rOut);
        pairs.push([top, new THREE.Vector3(q.x, ROOF.hOut, q.z)]);
      }
      const b = oval(u, 150);
      pairs.push([top, new THREE.Vector3(b.x, 0.5, b.z)]);
    }
    return { stays: struts(pairs, 0.07, mat), mat };
  }, []);
  return (
    <group>
      <primitive object={stays} />
      {MASTS.map((u) => {
        const p = oval(u, 126);
        return (
          <group key={u} position={[p.x, 0, p.z]}>
            <mesh position-y={40} castShadow><cylinderGeometry args={[0.55, 1.3, 80, 10]} /><meshStandardMaterial color="#f2f3f5" roughness={0.35} metalness={0.2} /></mesh>
            <mesh position-y={66} castShadow><cylinderGeometry args={[4.2, 2.2, 1.4, 24]} /><meshStandardMaterial color="#f5f6f8" roughness={0.3} /></mesh>
            <mesh position-y={67.2}><cylinderGeometry args={[1.6, 3.2, 1.2, 20]} /><meshStandardMaterial color="#dfe3e8" roughness={0.3} /></mesh>
            <mesh position-y={65.2}><torusGeometry args={[3.6, 0.18, 6, 24]} /><MastRing /></mesh>
          </group>
        );
      })}
    </group>
  );
}

function MastRing() {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: '#333', emissive: '#ff3b4a', emissiveIntensity: 0 }), []);
  useFrame(() => { m.emissiveIntensity = rig.night * 4; });
  return <primitive object={m} attach="material" />;
}

/** Helical access ramps at the four corners, as in the aerial photo. */
function Ramps() {
  const geo = useMemo(() => {
    const turns = 3.2, H = 19, rin = 4.5, rout = 8.5, N = 160;
    const pos = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * turns * Math.PI * 2, y = (i / N) * H;
      for (const r of [rin, rout]) pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
      for (const r of [rin, rout]) pos.push(Math.cos(a) * r, y - 0.6, Math.sin(a) * r);
    }
    for (let i = 0; i < N; i++) {
      const a = i * 4, b = a + 4;
      idx.push(a, b, a + 1, a + 1, b, b + 1); // deck top
      idx.push(a + 2, a + 3, b + 2, a + 3, b + 3, b + 2); // underside
      idx.push(a + 1, b + 1, a + 3, a + 3, b + 1, b + 3); // outer edge
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  return [0.255, 0.445, 0.755, 0.945].map((u) => {
    const p = oval(u, 128);
    return (
      <group key={u} position={[p.x, 0, p.z]}>
        <mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial color="#cfccc6" roughness={0.9} side={THREE.DoubleSide} /></mesh>
        <mesh position-y={10}><cylinderGeometry args={[4.4, 4.4, 20, 20]} /><meshStandardMaterial color="#b9b6b0" roughness={0.9} /></mesh>
        <mesh position-y={9.6}><cylinderGeometry args={[8.6, 8.6, 19.2, 32, 1, true]} /><meshStandardMaterial color="#eae6de" roughness={0.9} transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      </group>
    );
  });
}

/** The main entrance on the north side: cream block, blue arched windows, a canal and palms. */
function Entrance() {
  const mats = useMemo(() => {
    const t = entranceTexture(), e = entranceTexture(true);
    return {
      front: new THREE.MeshStandardMaterial({ map: t, emissiveMap: e, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.85 }),
      plain: new THREE.MeshStandardMaterial({ color: '#e6dcc8', roughness: 0.9 }),
      water: new THREE.MeshStandardMaterial({ color: '#2a63c9', roughness: 0.08, metalness: 0.3 }),
      yellow: new THREE.MeshStandardMaterial({ color: '#e8c55a', roughness: 0.8 }),
    };
  }, []);
  useFrame(() => { mats.front.emissiveIntensity = Math.max(0, rig.night - 0.45) * 2.5; });
  const Block = ({ x, w, h, d = 12 }) => (
    <mesh position={[x, h / 2, -R_FACADE - d / 2 + 1]} castShadow receiveShadow
      material={[mats.plain, mats.plain, mats.plain, mats.plain, mats.plain, mats.front]}>
      <boxGeometry args={[w, h, d]} />
    </mesh>
  );
  return (
    <group>
      <Block x={0} w={32} h={20} d={16} />
      <Block x={-33} w={34} h={13} />
      <Block x={33} w={34} h={13} />
      <mesh position={[0, 21.2, -R_FACADE - 7]} castShadow material={mats.yellow}><boxGeometry args={[22, 2.4, 7]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 22, 0.12, -250]} rotation-x={-Math.PI / 2} material={mats.water}>
          <planeGeometry args={[5, 230]} />
        </mesh>
      ))}
      <mesh position={[0, 0.07, -250]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[36, 230]} /><meshStandardMaterial color="#b79a94" roughness={0.95} />
      </mesh>
    </group>
  );
}

/** Instanced palms along the boulevard and round the plaza. */
function Palms() {
  const { trunk, crown } = useMemo(() => {
    const spots = [];
    for (let z = -140; z > -360; z -= 14) for (const x of [-31, -13, 13, 31]) spots.push([x + (Math.random() - 0.5), z]);
    for (let i = 0; i < 48; i++) {
      const u = i / 48;
      if (Math.abs(u - 0.1) < 0.06) continue; // keep the entrance clear
      const p = oval(u, 164);
      spots.push([p.x, p.z]);
    }
    const tg = new THREE.CylinderGeometry(0.22, 0.38, 9, 6).translate(0, 4.5, 0);
    const leaves = [];
    for (let k = 0; k < 7; k++) {
      const leaf = new THREE.ConeGeometry(0.5, 4.6, 3).rotateZ(Math.PI / 2 + 0.5).translate(2.1, 8.6, 0).rotateY((k / 7) * Math.PI * 2);
      leaves.push(leaf);
    }
    const cg = mergeSimple(leaves);
    const tm = new THREE.MeshStandardMaterial({ color: '#8a6a48', roughness: 1 });
    const cm = new THREE.MeshStandardMaterial({ color: '#3f7a3a', roughness: 0.9, side: THREE.DoubleSide });
    const trunk = new THREE.InstancedMesh(tg, tm, spots.length);
    const crown = new THREE.InstancedMesh(cg, cm, spots.length);
    const m = new THREE.Matrix4();
    spots.forEach(([x, z], i) => {
      const s = 0.85 + Math.random() * 0.35;
      m.makeRotationY(Math.random() * 6.28).scale(new THREE.Vector3(s, s, s)).setPosition(x, 0, z);
      trunk.setMatrixAt(i, m); crown.setMatrixAt(i, m);
    });
    trunk.castShadow = crown.castShadow = true;
    return { trunk, crown };
  }, []);
  return <><primitive object={trunk} /><primitive object={crown} /></>;
}

/** Low white and sand-coloured blocks far out, so the stadium sits in a town, not a void. */
function City() {
  const mesh = useMemo(() => {
    const n = 260;
    const geo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const mat = new THREE.MeshLambertMaterial();
    const im = new THREE.InstancedMesh(geo, mat, n);
    const m = new THREE.Matrix4(), c = new THREE.Color();
    const palette = ['#efe9df', '#e4d8c3', '#f5f2ec', '#d9c9ad', '#ece3d3'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = 330 + Math.random() * 170;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (z < -150 && Math.abs(x) < 60) { i--; continue; }
      m.makeRotationY(a).scale(new THREE.Vector3(14 + Math.random() * 30, 6 + Math.random() * 18, 14 + Math.random() * 30)).setPosition(x, 0, z);
      im.setMatrixAt(i, m);
      im.setColorAt(i, c.set(palette[i % palette.length]));
    }
    im.castShadow = false; im.receiveShadow = true;
    return im;
  }, []);
  return <primitive object={mesh} />;
}
