import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { rig } from '../lib/rig';

const target = new THREE.Vector3(), story = new THREE.Vector3(), seatPos = new THREE.Vector3(), seatLook = new THREE.Vector3();
const look = new THREE.Vector3();
const { degToRad, damp } = THREE.MathUtils;
const view = { px: 0, py: 0, fov: 40 };

/** Turns the rig's orbit description into the camera, and blends into a seat view when asked. */
export function CameraRig() {
  const { camera, size } = useThree();

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    view.px = damp(view.px, rig.px, 2.5, dt);
    view.py = damp(view.py, rig.py, 2.5, dt);
    rig.dragAz = damp(rig.dragAz, 0, rig.dragging ? 0 : 1.2, dt);
    rig.dragEl = damp(rig.dragEl, 0, rig.dragging ? 0 : 1.2, dt);

    const az = degToRad(rig.az + rig.dragAz + view.px * 2.5 - rig.intro * 70);
    const el = degToRad(THREE.MathUtils.clamp(rig.el + rig.dragEl + view.py * 1.5 + rig.intro * 20, -5, 89.5));
    const dist = rig.dist * (1 + rig.intro * 0.8);
    target.set(rig.tx, rig.ty, rig.tz);
    story.set(
      target.x + dist * Math.sin(az) * Math.cos(el),
      target.y + dist * Math.sin(el),
      target.z + dist * Math.cos(az) * Math.cos(el),
    );

    const s = rig.seat;
    seatPos.fromArray(rig.seatPos); seatLook.fromArray(rig.seatLook);
    // Look a little around from the seat with the pointer.
    seatLook.x += view.px * 18 * s; seatLook.y -= view.py * 8 * s;
    camera.position.lerpVectors(story, seatPos, s);
    // Lift the path mid-blend so the camera arcs over the roof rather than through it.
    camera.position.y += Math.sin(s * Math.PI) * 60;
    look.lerpVectors(target, seatLook, s);
    camera.up.set(0, 1, 0);
    // Straight down needs a stable "up" so the top view does not spin.
    const top = THREE.MathUtils.smoothstep(rig.el, 55, 85) * (1 - s);
    if (top > 0) camera.up.set(-Math.sin(az) * top, 1 - top, -Math.cos(az) * top).normalize();
    camera.lookAt(look);

    const fov = THREE.MathUtils.lerp(rig.fov, 62, s);
    if (Math.abs(fov - view.fov) > 0.01) { view.fov = fov; camera.fov = fov; camera.updateProjectionMatrix(); }
    const k = 1 - s;
    camera.setViewOffset(size.width, size.height, -rig.sx * k * size.width, rig.sy * k * size.height, size.width, size.height);
    camera.updateMatrixWorld();
  }, -1);

  return null;
}
