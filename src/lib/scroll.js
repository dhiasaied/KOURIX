import { STEP, TOTAL, chapterStart } from '../data/shots';

let lenis = null;
export const setLenis = (l) => { lenis = l; };
export const getLenis = () => lenis;

/** Smooth-scroll to the point where a chapter's text has settled. */
export function goToChapter(i) {
  const max = document.documentElement.scrollHeight - innerHeight;
  const y = ((chapterStart(i) + (i === 0 ? 0 : 0.18)) / TOTAL) * max;
  if (lenis) lenis.scrollTo(y, { duration: 1.4 + Math.abs(y - scrollY) / innerHeight / 9 });
  else scrollTo({ top: y });
}

/** Which chapter is readable at timeline position t, and which is nearest. */
export function chapterAt(t, count) {
  const near = Math.min(count - 1, Math.max(0, Math.round((t - 0.25) / STEP)));
  const local = t - chapterStart(near);
  return { active: local > -0.22 && local < 0.66 ? near : -1, near };
}
