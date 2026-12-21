import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { oval, sweep, zoneAt, R_STAND } from '../../lib/shape';
import { concourseTexture, seatTexture } from '../../lib/textures';
import { rig } from '../../lib/rig';
import { useStore } from '../../store/useStore';
import { ZONE_COLORS } from '../../data/zones';

/** Cross sections, in (distance from the oval line, height) metres. */
export const LOWER = { r0: R_STAND, h0: 1.6, rows: 30, depth: 0.82, rise: 0.42 };
export const UPPER = { r0: 79.5, h0: 19.4, rows: 36, depth: 0.8, rise: 0.56 };
const lowerTop = () => [LOWER.r0 + LOWER.rows * LOWER.depth, LOWER.h0 + LOWER.rows * LOWER.rise];
const upperTop = () => [UPPER.r0 + UPPER.rows * UPPER.depth, UPPER.h0 + UPPER.rows * UPPER.rise];

function steps(t) {
  const p = [[t.r0, 0], [t.r0, t.h0]];
  for (let i = 0; i < t.rows; i++) {
    const r = t.r0 + i * t.depth, h = t.h0 + i * t.rise;
    p.push([r, h + t.rise], [r + t.depth, h + t.rise]);
  }
  return p;
}

const PINK = new THREE.Color('#d9a3c3'), BLUE = new THREE.Color('#8fd3df'), WALL = new THREE.Color('#e6e1d8');
const tmp = new THREE.Color();

/** Pink and sea-blue seat blocks: diagonal bands up high, big blocks below, as in the photos. */
function seatColor(u, row, upper) {
  const band = upper ? Math.sin(u * Math.PI * 46 + row * 0.22) : Math.sin(u * Math.PI * 22 - row * 0.05);
  const blue = upper ? band > 0.15 : band > 0.45;
  tmp.copy(blue ? BLUE : PINK);
  const shade = 0.94 + ((Math.sin(u * 997 + row * 13) + 1) / 2) * 0.08;
  return [tmp.r * shade, tmp.g * shade, tmp.b * shade];
}

function toGeometry(g) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(g.nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2));
  if (g.col.length) geo.setAttribute('color', new THREE.Float32BufferAttribute(g.col, 3));
  geo.setAttribute('zone', new THREE.Float32BufferAttribute(g.zon, 1));
  geo.setIndex(g.idx);
  geo.computeBoundingSphere();
  return geo;
}

/** Seat material with a zone highlight: the hovered and selected zones glow in their map colour. */
function makeSeatMaterial(map, uniforms) {
  const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.82, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float zone;\nvarying float vZone;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvZone = zone;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vZone; uniform float uHover; uniform float uSel; uniform float uMap;
        uniform vec3 uHoverCol; uniform vec3 uSelCol;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float isSel = uMap * (1.0 - step(0.5, abs(vZone - uSel)));
        float isHov = uMap * (1.0 - step(0.5, abs(vZone - uHover)));
        diffuseColor.rgb = mix(diffuseColor.rgb, uSelCol, isSel * 0.75);
        diffuseColor.rgb = mix(diffuseColor.rgb, uHoverCol, isHov * (1.0 - isSel) * 0.55);
        totalEmissiveRadiance += uSelCol * isSel * 0.35 + uHoverCol * isHov * 0.15;`);
  };
  return m;
}

export function Bowl({ segments }) {
  const pickZone = useStore((s) => s.pickZone);
  const setHoverZone = useStore((s) => s.setHoverZone);
  const uniforms = useMemo(() => ({
    uHover: { value: -1 }, uSel: { value: 0 }, uMap: { value: 0 },
    uHoverCol: { value: new THREE.Color() }, uSelCol: { value: new THREE.Color() },
  }), []);

  const { lower, upper, wall, concourse, material, wallMat, concMat } = useMemo(() => {
    const seat = seatTexture();
    const vOf = (s) => (s < 2 ? [0, 0.01] : s % 2 === 0 ? [0, 0.5] : [0.5, 1]);
    const build = (t, up) => toGeometry(sweep(steps(t), {
      segments, uScale: 0.55, vOf,
      color: (u, s) => (s < 2 ? [WALL.r, WALL.g, WALL.b] : seatColor(u, Math.floor((s - 2) / 2), up)),
      zone: (u) => zoneAt(u, up),
    }));
    const [lr, lh] = lowerTop();
    const [ur, uh] = upperTop();
    // Concourse arcade between the tiers, then the walkway the upper tier sits behind.
    const conc = toGeometry(sweep([[lr, lh], [lr, UPPER.h0 - 0.2]], { segments, uScale: 7.5 }));
    const back = toGeometry(sweep([[lr, UPPER.h0 - 0.2], [UPPER.r0, UPPER.h0 - 0.2], [UPPER.r0, UPPER.h0], [ur, uh], [ur, uh + 2.4], [ur + 0.6, uh + 2.4], [ur + 0.6, 0]], { segments: segments / 2, uScale: 4 }));
    const cTex = concourseTexture();
    return {
      lower: build(LOWER, false), upper: build(UPPER, true), wall: back, concourse: conc,
      material: makeSeatMaterial(seat, uniforms),
      wallMat: new THREE.MeshStandardMaterial({ color: '#e4dfd6', roughness: 0.9, side: THREE.DoubleSide }),
      concMat: new THREE.MeshStandardMaterial({ map: cTex, roughness: 0.85 }),
    };
  }, [segments, uniforms]);

  useFrame(() => {
    const s = useStore.getState();
    uniforms.uSel.value = s.zone;
    uniforms.uHover.value = s.hoverZone;
    uniforms.uSelCol.value.set(ZONE_COLORS[s.zone] ?? '#fff');
    uniforms.uHoverCol.value.set(ZONE_COLORS[s.hoverZone] ?? '#fff');
    // The map colours only show around the seat-picking chapter.
    const target = s.near === 5 || s.seatView ? 1 : 0;
    uniforms.uMap.value += (target - uniforms.uMap.value) * 0.08;
  });

  const interactive = (e) => {
    const s = useStore.getState();
    if (s.near !== 5 || s.seatView) return null;
    const z = e.object.geometry.attributes.zone.getX(e.face.a);
    return z;
  };
  const handlers = {
    onPointerMove: (e) => { const z = interactive(e); if (z == null) return; e.stopPropagation(); if (useStore.getState().hoverZone !== z) setHoverZone(z); document.body.style.cursor = 'pointer'; },
    onPointerOut: () => { setHoverZone(-1); document.body.style.cursor = ''; },
    onClick: (e) => { const z = interactive(e); if (z == null) return; e.stopPropagation(); pickZone(z); },
  };

  return (
    <group>
      <mesh geometry={lower} material={material} castShadow receiveShadow {...handlers} />
      <mesh geometry={upper} material={material} castShadow receiveShadow {...handlers} />
      <mesh geometry={concourse} material={concMat} receiveShadow />
      <mesh geometry={wall} material={wallMat} castShadow receiveShadow />
      <Crowd spacing={segments > 500 ? 1.4 : segments > 400 ? 1.9 : 3} />
    </group>
  );
}

/** Fans as instanced figures. A shader uniform decides how full the stands are, so filling costs nothing. */
function Crowd({ spacing }) {
  const ref = useRef();
  const { mesh, uniforms } = useMemo(() => {
    const body = new THREE.CylinderGeometry(0.2, 0.27, 0.75, 4, 1, true).translate(0, 0.37, 0);
    const head = new THREE.OctahedronGeometry(0.15, 0).translate(0, 0.9, 0);
    const geo = mergeSimple([body, head]);
    const shirts = ['#e70013', '#ffffff', '#e70013', '#c8102e', '#f4c430', '#1d2a44', '#ffffff', '#e70013'].map((c) => new THREE.Color(c));
    const mats = [];
    const rands = [];
    const cols = [];
    const p = {};
    for (const [t, up] of [[LOWER, false], [UPPER, true]]) {
      for (let row = 0; row < t.rows; row++) {
        const r = t.r0 + row * t.depth + t.depth * 0.45;
        const h = t.h0 + (row + 1) * t.rise;
        const n = Math.floor((4 * 42.2 + 2 * Math.PI * r) / spacing);
        for (let i = 0; i < n; i++) {
          const u = (i + (row % 2) * 0.5) / n;
          oval(u, r, p);
          const m = new THREE.Matrix4();
          const yaw = Math.atan2(-p.nx, -p.nz);
          m.makeRotationY(yaw);
          const s = 0.9 + Math.random() * 0.2;
          m.scale(new THREE.Vector3(s, s, s));
          m.setPosition(p.x, h, p.z);
          mats.push(m);
          // Fill order: lower tier and main stand first, so a half-full bowl looks right.
          const pref = (up ? 0.25 : 0) + (u < 0.2 ? -0.15 : 0);
          rands.push(Math.min(0.999, Math.max(0, Math.random() * 0.85 + pref)));
          cols.push(shirts[Math.floor(Math.random() * shirts.length)]);
        }
      }
    }
    const uniforms = { uFill: { value: 0 }, uTime: { value: 0 }, uCheer: { value: 0 } };
    const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aRand;\nuniform float uFill; uniform float uTime; uniform float uCheer;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float on = step(aRand, uFill);
          transformed *= on;
          transformed.y += on * uCheer * max(0.0, sin(uTime * 6.0 + aRand * 40.0)) * 0.35;`);
    };
    // Sort by fill order so that drawing the first N instances is exactly "the stands at N".
    const order = rands.map((_, i) => i).sort((a, b) => rands[a] - rands[b]);
    const im = new THREE.InstancedMesh(geo, mat, mats.length);
    const rAttr = new Float32Array(order.map((i) => rands[i]));
    im.userData.sorted = rAttr;
    geo.setAttribute('aRand', new THREE.InstancedBufferAttribute(rAttr, 1));
    order.forEach((src, i) => { im.setMatrixAt(i, mats[src]); im.setColorAt(i, cols[src]); });
    im.instanceMatrix.needsUpdate = true;
    im.frustumCulled = false;
    return { uniforms, mesh: im };
  }, [spacing]);

  useFrame((state) => {
    uniforms.uFill.value = rig.fill;
    uniforms.uCheer.value = rig.night;
    uniforms.uTime.value = state.clock.elapsedTime;
    if (ref.current) {
      const sorted = mesh.userData.sorted;
      let lo = 0, hi = sorted.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] <= rig.fill) lo = mid + 1; else hi = mid; }
      mesh.count = lo;
      mesh.visible = lo > 0;
    }
  });

  return <primitive ref={ref} object={mesh} />;
}

/** Merges non-indexed copies of a few small geometries (enough for the crowd figure). */
export function mergeSimple(list) {
  const pos = [], nor = [];
  for (const g of list) {
    const ng = g.index ? g.toNonIndexed() : g;
    pos.push(...ng.attributes.position.array);
    nor.push(...ng.attributes.normal.array);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return geo;
}
