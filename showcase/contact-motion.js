import {createContactLamp} from './contact-lamp.js';

export function createContactMotion(plane) {
  const water = document.createElement('video');
  water.className = 'contact-water';
  water.muted = true;
  water.defaultMuted = true;
  water.playsInline = true;
  water.loop = true;
  water.preload = 'none';
  water.disablePictureInPicture = true;
  water.tabIndex = -1;
  plane.append(water);

  const lamp = createContactLamp(plane);
  let active = false;
  let portrait = null;
  water.addEventListener('playing', () => water.toggleAttribute('data-playing', active && !water.paused));
  water.addEventListener('error', () => water.removeAttribute('data-playing'));

  return function setContactMotion(visible, nextPortrait) {
    if (visible === active && portrait === nextPortrait) return;
    active = visible;
    portrait = nextPortrait;
    plane.toggleAttribute('data-portrait', portrait);
    water.removeAttribute('data-playing');
    lamp(active, portrait);
    if (active) {
      const file = portrait ? 'contact-water-portrait.mp4' : 'contact-water.mp4';
      const src = new URL('./media/' + file, import.meta.url).href;
      if (water.src !== src) water.src = src;
      water.play().catch(() => {});
    } else {
      water.pause();
    }
  };
}
