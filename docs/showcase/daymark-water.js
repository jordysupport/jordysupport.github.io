// This five-second loop displaces samples from the original channel photograph.
// Its soft matte excludes the daymark, its contact with the water and the roots.
export function addDaymarkMotion(plane) {
  const overlay = document.createElement('div');
  Object.assign(overlay.style, {
    position: 'absolute', inset: '0', pointerEvents: 'none', display: 'none'
  });
  overlay.setAttribute('aria-hidden','true');
  const water = document.createElement('video');
  water.className = 'daymark-water';
  water.muted = true;
  water.defaultMuted = true;
  water.loop = true;
  water.playsInline = true;
  water.disablePictureInPicture = true;
  water.tabIndex = -1;
  water.preload = 'none';
  const mask = new URL('./media/daymark-water-mask.png',import.meta.url).href;
  Object.assign(water.style, {
    position: 'absolute', left: '0', top: (395/941*100)+'%',
    width: '100%', height: (546/941*100)+'%', visibility: 'hidden',
    maskImage: 'url("'+mask+'")', maskSize: '100% 100%', maskRepeat: 'no-repeat'
  });
  water.addEventListener('loadeddata',()=>{water.style.visibility='visible';},{once:true});
  water.src = new URL('./media/daymark-water.mp4',import.meta.url).href;

  // Centered on the existing amber filament (1218, 69) in the 1672 × 941 plate.
  const lamp = document.createElement('span');
  lamp.className = 'daymark-filament';
  Object.assign(lamp.style, {
    position:'absolute', left:(1218/1672*100)+'%', top:(69/941*100)+'%',
    width:(39/1672*100)+'%', height:(18/941*100)+'%',
    transform:'translate(-50%,-50%)', borderRadius:'50%',
    background:'radial-gradient(ellipse at 50% 50%, #fffddd 0%, #ffefb7 13%, #ffd98388 36%, #ffba4900 72%)',
    mixBlendMode:'screen', opacity:'0'
  });
  overlay.append(water,lamp);
  plane.append(overlay);
  const pulse = lamp.animate([
    {offset:0,opacity:.03},{offset:.26,opacity:.035},{offset:.40,opacity:.19},
    {offset:.48,opacity:.64},{offset:.55,opacity:.35},{offset:.68,opacity:.06},
    {offset:.85,opacity:.025},{offset:1,opacity:.03}
  ], {duration:4600,iterations:Infinity,easing:'ease-in-out'});
  pulse.pause();

  let running = false;
  return (progress,allowed) => {
    // Let the monitor portal complete its final handoff before the water moves.
    const presence = Math.min(1,(progress-.453)/.035,(.633-progress)/.027);
    const active = allowed && presence > 0;
    if (active) overlay.style.opacity=String(Math.min(1,presence));
    if (active === running) return;
    running = active;
    overlay.style.display=active?'block':'none';
    if (active) {
      pulse.play();
      water.play().catch(()=>{});
    } else {
      pulse.pause();
      water.pause();
    }
  };
}
