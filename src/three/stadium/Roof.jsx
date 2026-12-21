import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { oval, sweep } from '../../lib/shape';
import { rig } from '../../lib/rig';

export const ROOF = { rIn: 85.5, rOut: 111.5, hIn: 47, hOut: 44.6, bays: 64, puff: 1.7 };
const BAND = '#2457b8';

const roofHeight = (u, v) => {
  const f = (u * ROOF.bays) % 1;
  return THREE.MathUtils.lerp(ROOF.hIn, ROOF.hOut, v) + ROOF.puff * Math.sin(Math.PI * v) ** 0.8 * Math.sin(Math.PI * f) ** 0.7;
};
const roofPoint = (u, v, out = new THREE.Vector3(), lift = 0) => {
  const p = oval(u, THREE.MathUtils.lerp(ROOF.rIn, ROOF.rOut, v));
  return out.set(p.x, roofHeight(u, v) + lift, p.z);
};

/** Thin cylinders between point pairs, as one instanced mesh. */
export function struts(pairs, radius, material) {
  const geo = new THREE.CylinderGeometry(radius, radius, 1, 6, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2);
  const mesh = new THREE.InstancedMesh(geo, material, pairs.length);
  const m = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
  pairs.forEach(([a, b], i) => {
    const len = a.distanceTo(b);
    m.lookAt(b, a, up); // +z now points from a towards b, like the geometry
    m.multiply(new THREE.Matrix4().makeScale(1, 1, len));
    m.setPosition(a);
    mesh.setMatrixAt(i, m);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

function membrane(segments) {
  const NU = segments, NV = 14;
  const pos = [], idx = [], uv = [];
  const v3 = new THREE.Vector3();
  for (let i = 0; i <= NU; i++) {
    for (let j = 0; j <= NV; j++) {
      roofPoint(i / NU, j / NV, v3);
      pos.push(v3.x, v3.y, v3.z);
      uv.push(i / NU * ROOF.bays, j / NV);
    }
  }
  for (let i = 0; i < NU; i++) {
    for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j, b = a + 1, c = a + NV + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** Soft seams along each bay so the fabric reads as stitched panels. */
function seamTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 128, 0);
  grd.addColorStop(0, '#d9dde2'); grd.addColorStop(0.08, '#ffffff'); grd.addColorStop(0.5, '#ffffff'); grd.addColorStop(0.92, '#ffffff'); grd.addColorStop(1, '#d9dde2');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 64);
  g.strokeStyle = 'rgba(150,160,170,0.35)'; g.lineWidth = 1;
  for (let x = 16; x < 128; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

export function Roof({ segments }) {
  const lamps = useRef();
  const parts = useMemo(() => {
    const steel = new THREE.MeshStandardMaterial({ color: '#eef0f2', roughness: 0.45, metalness: 0.35 });
    const fabric = new THREE.MeshStandardMaterial({
      map: seamTexture(), color: '#ffffff', roughness: 0.62, side: THREE.DoubleSide,
      emissive: '#fff4e0', emissiveIntensity: 0,
    });
    const blue = new THREE.MeshStandardMaterial({ color: BAND, roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide });

    const pairs = [];
    const P = (u, v, lift = 0) => roofPoint(u, v, new THREE.Vector3(), lift);
    // Radial ribs under each bay seam.
    for (let k = 0; k < ROOF.bays; k++) {
      const u = k / ROOF.bays;
      for (let j = 0; j < 6; j++) pairs.push([P(u, j / 6, -0.25), P(u, (j + 1) / 6, -0.25)]);
    }
    // Inner ring truss: top and bottom chords, posts and diagonals.
    const N = 128;
    const ring = (u, r, h) => { const p = oval(u, r); return new THREE.Vector3(p.x, h, p.z); };
    for (let i = 0; i < N; i++) {
      const u0 = i / N, u1 = (i + 1) / N;
      const t0 = ring(u0, ROOF.rIn, ROOF.hIn - 0.2), t1 = ring(u1, ROOF.rIn, ROOF.hIn - 0.2);
      const b0 = ring(u0, ROOF.rIn + 2.5, ROOF.hIn - 4.2), b1 = ring(u1, ROOF.rIn + 2.5, ROOF.hIn - 4.2);
      const o0 = ring(u0, ROOF.rOut, ROOF.hOut - 0.3), o1 = ring(u1, ROOF.rOut, ROOF.hOut - 0.3);
      pairs.push([t0, t1], [b0, b1], [t0, b0], [t0, b1], [o0, o1]);
      // Support posts from the back of the upper tier to the roof.
      if (i % 2 === 0) pairs.push([ring(u0, 108.9, 41.9), ring(u0, 108.9, roofHeight(u0, (108.9 - ROOF.rIn) / (ROOF.rOut - ROOF.rIn)) - 0.3)]);
    }
    const frame = struts(pairs, 0.16, steel);
    frame.castShadow = true;

    // Floodlight heads hanging from the inner ring.
    const lampGeo = new THREE.BoxGeometry(2.2, 1, 1);
    const lampMat = new THREE.MeshStandardMaterial({ color: '#2a2d33', emissive: '#fff6dd', emissiveIntensity: 0, roughness: 0.4 });
    const lampMesh = new THREE.InstancedMesh(lampGeo, lampMat, 48);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 48; i++) {
      const p = oval(i / 48, ROOF.rIn + 1.2);
      e.set(-0.6, Math.atan2(-p.nx, -p.nz), 0, 'YXZ');
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(p.x, ROOF.hIn - 4.8, p.z), q, new THREE.Vector3(1, 1, 1));
      lampMesh.setMatrixAt(i, m);
    }

    // Blue fascia at the outer edge and a thin white lip on the inner edge.
    const band = sweep([[ROOF.rOut + 0.1, ROOF.hOut - 3.2], [ROOF.rOut + 0.1, ROOF.hOut + 0.4]], { segments: segments / 2 });
    const lip = sweep([[ROOF.rIn - 0.1, ROOF.hIn - 1.4], [ROOF.rIn - 0.1, ROOF.hIn + 0.2]], { segments: segments / 2, flip: true });
    const g = (s) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(s.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(s.nor, 3));
      geo.setIndex(s.idx);
      return geo;
    };
    return { fabric, blue, steel, frame, lampMesh, lampMat, band: g(band), lip: g(lip), skin: membrane(segments) };
  }, [segments]);

  useFrame(() => {
    parts.lampMat.emissiveIntensity = rig.night * 6;
    parts.fabric.emissiveIntensity = rig.night * 0.08;
  });

  return (
    <group>
      <mesh geometry={parts.skin} material={parts.fabric} castShadow receiveShadow />
      <mesh geometry={parts.band} material={parts.blue} castShadow />
      <mesh geometry={parts.lip} material={parts.steel} />
      <primitive object={parts.frame} />
      <primitive ref={lamps} object={parts.lampMesh} />
    </group>
  );
}
