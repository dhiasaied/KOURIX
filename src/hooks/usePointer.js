import { useEffect } from 'react';
import { rig } from '../lib/rig';

/** Pointer parallax everywhere, plus a gentle drag-to-orbit on the 3D stage. */
export function usePointer() {
  useEffect(() => {
    const coarse = matchMedia('(pointer: coarse)').matches;
    let down = null;
    const move = (e) => {
      if (!coarse) { rig.px = (e.clientX / innerWidth) * 2 - 1; rig.py = (e.clientY / innerHeight) * 2 - 1; }
      if (down && e.pointerType === 'mouse') {
        rig.dragAz = down.az - ((e.clientX - down.x) / innerWidth) * 60;
        rig.dragEl = down.el + ((e.clientY - down.y) / innerHeight) * 25;
      }
    };
    const start = (e) => {
      if (!e.target.closest?.('.stage')) return;
      down = { x: e.clientX, y: e.clientY, az: rig.dragAz, el: rig.dragEl };
      rig.dragging = true;
    };
    const end = () => { down = null; rig.dragging = false; };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', start);
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
    return () => {
      removeEventListener('pointermove', move); removeEventListener('pointerdown', start);
      removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
    };
  }, []);
}
