import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { L, R_LANES, R_STAND, R_TRACK, oval, sweep } from '../../lib/shape';
import { apronTexture, boardsTexture, pitchTexture, trackTexture } from '../../lib/textures';
import { rig } from '../../lib/rig';

const flat = (s) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(s.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(s.nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(s.uv, 2));
  geo.setIndex(s.idx);
  return geo;
};

function infield() {
  const shape = new THREE.Shape();
  const p = {};
  for (let i = 0; i <= 200; i++) {
    oval(i / 200, R_TRACK, p);
    if (i === 0) shape.moveTo(p.x, -p.z); else shape.lineTo(p.x, -p.z);
  }
  return new THREE.ShapeGeometry(shape, 1).rotateX(-Math.PI / 2);
}

export function Field({ segments }) {
  const parts = useMemo(() => {
    const track = trackTexture();
    const apron = apronTexture();
    const boards = boardsTexture();
    boards.repeat.set(3, 1);
    return {
      infield: infield(),
      grassMat: new THREE.MeshStandardMaterial({ color: '#3f862f', roughness: 0.95, side: THREE.DoubleSide }),
      pitchMat: new THREE.MeshStandardMaterial({ map: pitchTexture(), roughness: 0.92 }),
      track: flat(sweep([[R_TRACK, 0.03], [R_LANES, 0.03]], { segments, uScale: 6 })),
      trackMat: new THREE.MeshStandardMaterial({ map: track, roughness: 0.9 }),
      apron: flat(sweep([[R_LANES, 0.02], [R_STAND, 0.02]], { segments, uScale: 4 })),
      apronMat: new THREE.MeshStandardMaterial({ map: apron, roughness: 0.95 }),
      boardsMat: new THREE.MeshStandardMaterial({ map: boards, emissiveMap: boards, emissive: '#ffffff', emissiveIntensity: 0.15, roughness: 0.5 }),
      boardsWall: flat(sweep([[R_STAND - 0.05, 0.3], [R_STAND - 0.05, 1.5]], { segments: segments / 2, uScale: 40, flip: true })),
    };
  }, [segments]);

  useFrame(() => { parts.boardsMat.emissiveIntensity = 0.15 + rig.night * 1.1; });

  return (
    <group>
      <mesh geometry={parts.infield} material={parts.grassMat} position-y={0.025} receiveShadow />
      <mesh rotation-x={-Math.PI / 2} position-y={0.05} receiveShadow material={parts.pitchMat}>
        <planeGeometry args={[113, 76]} />
      </mesh>
      <mesh geometry={parts.track} material={parts.trackMat} receiveShadow />
      <mesh geometry={parts.apron} material={parts.apronMat} receiveShadow />
      <mesh geometry={parts.boardsWall} material={parts.boardsMat} />
      <PitchBoards material={parts.boardsMat} />
      <Goal x={-52.5} />
      <Goal x={52.5} flip />
      {[[-52.5, -34], [52.5, -34], [-52.5, 34], [52.5, 34]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position-y={0.75}><cylinderGeometry args={[0.03, 0.03, 1.5, 5]} /><meshStandardMaterial color="#fff" /></mesh>
          <mesh position={[0.2, 1.35, 0]}><planeGeometry args={[0.4, 0.3]} /><meshStandardMaterial color="#f4c430" side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
      <Benches />
      <Ball />
    </group>
  );
}

/** Advertising boards along the touchlines and behind the goals. */
function PitchBoards({ material }) {
  const rows = [
    [0, -38.5, 0, 90], [0, 38.5, Math.PI, 90],
    [-57.5, 0, Math.PI / 2, 50], [57.5, 0, -Math.PI / 2, 50],
  ];
  return rows.map(([x, z, ry, w]) => (
    <mesh key={`${x}${z}`} position={[x, 0.5, z]} rotation-y={ry} material={material} castShadow>
      <boxGeometry args={[w, 0.9, 0.12]} />
    </mesh>
  ));
}

function Benches() {
  return [-12, 12].map((x) => (
    <group key={x} position={[x, 0, -41.5]}>
      <mesh position-y={1}><boxGeometry args={[9, 2, 1.6]} /><meshPhysicalMaterial color="#cfe3ff" transmission={0.6} roughness={0.15} transparent opacity={0.5} /></mesh>
      <mesh position-y={0.4}><boxGeometry args={[8.6, 0.8, 1.2]} /><meshStandardMaterial color="#e70013" /></mesh>
    </group>
  ));
}

function Goal({ x, flip }) {
  const d = flip ? 1 : -1;
  const net = useMemo(() => {
    const pts = [];
    const W = 7.32, H = 2.44, D = 2;
    for (let i = 0; i <= 24; i++) {
      const z = -W / 2 + (W * i) / 24;
      pts.push(0, H, z, D * d, H * 0.7, z, D * d, H * 0.7, z, D * d, 0, z);
    }
    for (let j = 0; j <= 8; j++) {
      const t = j / 8;
      pts.push(0 + D * d * t, H - (H * 0.3) * t, -W / 2, D * d * t, H - H * 0.3 * t, W / 2);
      const y = (H * 0.7 * j) / 8;
      pts.push(D * d, y, -W / 2, D * d, y, W / 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [d]);
  return (
    <group position={[x, 0, 0]}>
      {[-3.66, 3.66].map((z) => (
        <mesh key={z} position={[0, 1.22, z]} castShadow><cylinderGeometry args={[0.06, 0.06, 2.44, 8]} /><meshStandardMaterial color="#fff" /></mesh>
      ))}
      <mesh position={[0, 2.44, 0]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.06, 0.06, 7.44, 8]} /><meshStandardMaterial color="#fff" /></mesh>
      <lineSegments geometry={net}><lineBasicMaterial color="#ffffff" transparent opacity={0.55} /></lineSegments>
    </group>
  );
}

/** Truncated-icosahedron look: faces near the twelve original vertices are painted black. */
function ballGeometry() {
  const g = new THREE.IcosahedronGeometry(0.22, 3);
  const base = new THREE.IcosahedronGeometry(1, 0);
  const verts = [];
  const bp = base.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(bp, i).normalize();
    if (!verts.some((w) => w.distanceTo(v) < 1e-3)) verts.push(v);
  }
  const pos = g.attributes.position, col = [];
  const c = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    c.set(0, 0, 0);
    for (let k = 0; k < 3; k++) c.add(new THREE.Vector3().fromBufferAttribute(pos, i + k));
    c.normalize();
    const dark = verts.some((v) => v.dot(c) > 0.94);
    const shade = dark ? 0.05 : 0.95;
    for (let k = 0; k < 3; k++) col.push(shade, shade, shade);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** The match ball: rests on the spot, then flies into the east goal as `rig.kick` goes 0 -> 1. */
function Ball() {
  const ref = useRef();
  const geo = useMemo(ballGeometry, []);
  const start = new THREE.Vector3(0, 0.24, 0);
  const end = new THREE.Vector3(53.6, 1.7, 1.8);
  useFrame((_, dt) => {
    const k = THREE.MathUtils.smoothstep(rig.kick, 0, 1);
    const b = ref.current;
    b.position.lerpVectors(start, end, k);
    b.position.y += Math.sin(k * Math.PI) * 9;
    b.rotation.z -= dt * (rig.kick > 0.01 && rig.kick < 0.99 ? 14 : 0.4);
  });
  return (
    <mesh ref={ref} geometry={geo} castShadow scale={1.0}>
      <meshStandardMaterial vertexColors roughness={0.45} />
    </mesh>
  );
}

export { L };
