import { create } from 'zustand';

export const useStore = create((set) => ({
  quality: 'medium',
  ready: false, // scene compiled and first frame drawn
  entered: false, // intro finished, scrolling unlocked
  active: 0, // chapter whose text is on screen (-1 between chapters)
  near: 0,
  hoverZone: -1,
  zone: 0, // selected seat zone
  seatView: false, // camera parked in the selected zone
  ticketOpen: false,
  setActive: (active, near) => set({ active, near }),
  setQuality: (quality) => set({ quality }),
  setHoverZone: (hoverZone) => set({ hoverZone }),
  pickZone: (zone) => set({ zone }),
}));
