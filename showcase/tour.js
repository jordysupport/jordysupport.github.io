import {createCoastalPlates} from './coastal-plates.js';

const chapters = Array.from(document.querySelectorAll('.caption'));
const rail = Array.from(document.querySelectorAll('.rail nav a'));
const stage = document.querySelector('.stage');
const track = document.querySelector('#track');
const canvas = document.querySelector('#world');
const poster = document.querySelector('#poster');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dialogs = Array.from(document.querySelectorAll('dialog'));
const updatePlates = createCoastalPlates(document.querySelector('.art'));
const grip = document.querySelector('.lens-grip');
const cueScroll = document.querySelector('.cue-scroll');
const cueReplay = document.querySelector('.cue-replay');
let playback = null;
let handPressure = 0;
let chapterAddressTimer = 0;
let drag = null;
let progress = 0, renderWorld, lastChapter = -1, frame = 0, lastDraw = -Infinity;
const lastStop = chapters.length - 1;
const motionStop = chapters.findIndex(chapter => chapter.dataset.chapter === 'motion');
// Chapter links, the progress rail and the camera all use the same scroll position.
const stops = Array.from(track.querySelectorAll('.tour-anchor'), anchor =>
  Number(anchor.style.getPropertyValue('--stop'))
);
function scrollDistance(){return Math.max(1,track.offsetHeight-stage.offsetHeight);}
const portraitViewport=matchMedia('(orientation:portrait)');
let previousOrientation=portraitViewport.matches, previousPosition=0;
function readScroll(){
  const distance=scrollDistance();
  if(portraitViewport.matches!==previousOrientation){
    previousOrientation=portraitViewport.matches;
    // The track changes height on rotation. Keep the camera on the same
    // part of the window-to-dock move while swapping the waterfront art.
    if(previousPosition>=stops[motionStop]){
      interruptTravel();
      window.scrollTo({top:previousPosition*distance,behavior:'instant'});
    }
  }
  const position=Math.min(1,Math.max(0,scrollY/distance));
  previousPosition=position;
  const locationOnPath=position*lastStop;
  // The original five camera poses end in the editing room. The last leg leaves it for the dock.
  progress=Math.min(1,locationOnPath/motionStop);
  const ending=Math.max(0,locationOnPath-motionStop);
  updatePlates(progress,ending);
  const dockReveal=reduced.matches ? Number(ending>=.5) : Math.min(1,Math.max(0,(ending-.40)/.36));
  stage.style.setProperty('--dock-reveal',dockReveal);
  grip.hidden = reduced.matches || (progress > .184 && !drag);
  const approach = Math.min(1, progress / .094);
  if (!grip.hidden) {
    const narrow = innerWidth <= 700;
    grip.style.setProperty('--grip-x', (narrow ? 50 : 66 - 16 * approach) + '%');
    grip.style.setProperty('--grip-y', (narrow ? 30 + 20 * approach : 54 - 4 * approach) + '%');
  }
  const finished = ending >= .94;
  cueScroll.hidden = finished;
  cueReplay.hidden = !finished;
  const current=Math.round(locationOnPath);
  chapters.forEach((chapter,i)=>{
    const delta=locationOnPath-i;
    const distance=Math.abs(delta);
    let opacity=Math.min(1,Math.max(0,(.5-distance)*4.5));
    // Let the viewer look through the unobstructed bore during the passage.
    if (!reduced.matches && i===0) opacity=Math.min(opacity,Math.max(0,(.093-progress)/.048));
    if (!reduced.matches && i===1) opacity=Math.min(opacity,Math.max(0,(progress-.183)/.05));
    const visible=reduced.matches ? i===current : distance<=.5 && opacity>.02;
    chapter.inert=!visible;
    chapter.setAttribute('aria-hidden',String(!visible));
    chapter.toggleAttribute('data-visible',visible);
    chapter.style.setProperty('--opacity',reduced.matches?Number(visible):opacity);
    chapter.style.setProperty('--offset',(reduced.matches?0:-delta*44)+'px');
    const start=i===0?0:(stops[i-1]+stops[i])/2;
    const end=i===lastStop?1:(stops[i]+stops[i+1])/2;
    rail[i].style.setProperty('--leg',(Math.min(1,Math.max(0,(position-start)/(end-start)))*100)+'%');
    if(i===current) rail[i].setAttribute('aria-current','step');else rail[i].removeAttribute('aria-current');
  });
  if(current!==lastChapter){
    lastChapter=current;
    const count=n=>String(n).padStart(2,'0');
    document.querySelector('#count').textContent=count(current+1)+' / '+count(chapters.length);
    const id=chapters[current].dataset.chapter;
    const waterfrontPhoto=id==='motion' || id==='contact';
    const photo=(waterfrontPhoto?'shore-':'tour-')+id;
    poster.toggleAttribute('data-contact',id==='contact');
    poster.style.setProperty('--phone-poster-x',id==='motion'?'70.5%':'50%');
    poster.style.setProperty('--still','url(media/'+photo+'.webp)');
    poster.style.setProperty('--phone-still','url(media/'+photo+(id==='motion'?'':'-portrait')+'.webp)');
  }
  playback?.seek(progress);
  // Give a settled view a shareable address, including when someone wheels
  // or drags into it without ever clicking a chapter link.
  clearTimeout(chapterAddressTimer);
  chapterAddressTimer = setTimeout(() => {
    if (drag || travelFrame || document.querySelector('dialog[open]')) return;
    const chapter = chapters[current];
    if (chapter.hasAttribute('data-visible') && Math.abs(locationOnPath - current) < .30 &&
        location.hash !== '#' + chapter.dataset.chapter) history.replaceState(null,'','#'+chapter.dataset.chapter);
  }, 180);
  requestDraw();
}
function requestDraw(){
  if(!frame && renderWorld && progress<1 && !document.hidden && !reduced.matches && !document.querySelector('dialog[open]')) frame=requestAnimationFrame(draw);
}
function draw(time){
  frame=0;
  if(!renderWorld || progress>=1 || document.hidden || reduced.matches || document.querySelector('dialog[open]'))return;
  if(time-lastDraw>=32 || draw.previous!==progress){
    if (!drag) handPressure *= .84;
    renderWorld(progress, time, handPressure);
    draw.previous=progress;
    lastDraw=time;
  }
  // Once the camera is ashore, photographic layers and the edit monitor own
  // the frame. Redraw the underlying Gulf only when an input changes the view.
  if (progress < .211) requestDraw();
}
let fallbackGeneration=0;
function stopPlayback(){
  fallbackGeneration++;
  playback?.dispose();
  playback=null;
}
async function fallback(){
  canvas.hidden=true;
  canvas.dataset.mode='poster';
  stopPlayback();
  if(reduced.matches)return;
  const generation=fallbackGeneration;
  try{
    const {createCoastalPlayback}=await import('./coastal-playback.js');
    if(generation!==fallbackGeneration || reduced.matches)return;
    playback=createCoastalPlayback(canvas);
    playback.seek(progress);
  }catch(error){
    console.warn('The static coastal tour is available.',error);
  }
}
async function prepareWorld(){
  if(reduced.matches){fallback();return;}
  try{
    if(!renderWorld){
      const {createTour}=await import('./tour-world.js');
      if(reduced.matches)return;
      renderWorld=createTour(canvas,()=>{renderWorld=null;fallback();});
    }
    stopPlayback();
    canvas.hidden=false;
    canvas.dataset.mode='camera';
    requestDraw();
  }catch(error){
    console.warn('Using the rendered coastal tour.',error);
    fallback();
  }
}
let travelFrame=0;
function interruptTravel(){
  cancelAnimationFrame(travelFrame);
  travelFrame=0;
}
for(const event of ['wheel','touchstart','pointerdown','keydown']){
  window.addEventListener(event,interruptTravel,{passive:true});
}
function go(id,smooth,focusOnArrival=false){
  const i=chapters.findIndex(el=>el.dataset.chapter===id);
  if(i<0)return;
  interruptTravel();
  const focusArrival = () => {
    if (focusOnArrival) requestAnimationFrame(() => {
      const target = id==='web' ? stage.querySelector('button[data-project]') : null;
      (target || chapters[i].querySelector('.cta'))?.focus({preventScroll:true});
    });
  };
  const destination=stops[i]*scrollDistance();
  const distance=destination-scrollY;
  if(!smooth || reduced.matches || Math.abs(distance)<2){
    window.scrollTo({top:destination,behavior:'instant'});
    focusArrival();
    return;
  }
  const origin=scrollY;
  const firstPass=i===1 && progress<.065;
  const duration=firstPass?3300:Math.min(1900,700+Math.abs(distance)/innerHeight*240);
  const start=performance.now();
  function advance(now){
    const t=Math.min(1,(now-start)/duration);
    const eased=t*t*(3-2*t);
    window.scrollTo({top:origin+distance*eased,behavior:'instant'});
    if(t<1)travelFrame=requestAnimationFrame(advance);
    else {travelFrame=0;focusArrival();}
  }
  travelFrame=requestAnimationFrame(advance);
}
// A horizontal turn operates the focus ring. Vertical gestures still scroll the page.
grip.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
  interruptTravel();
  grip.setPointerCapture(event.pointerId);
  drag = {id:event.pointerId, x:event.clientX, start:scrollY/scrollDistance(), previousX:event.clientX, moved:false};
  grip.dataset.turning = '';
});
grip.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const dx = event.clientX - drag.x;
  if (!drag.moved && Math.abs(dx) < 5) return;
  drag.moved = true;
  const travelWidth = Math.min(innerWidth * .47, 550);
  const next = Math.max(0, Math.min(stops[1], drag.start + dx / travelWidth * stops[1]));
  handPressure = Math.max(-1, Math.min(1, (event.clientX - drag.previousX) / 26));
  drag.previousX = event.clientX;
  window.scrollTo({top:next * scrollDistance(), behavior:'instant'});
  readScroll();
});
let consumedClick = false;
function releaseGrip(event) {
  if (!drag || drag.id !== event.pointerId) return;
  const moved = drag.moved;
  consumedClick = moved;
  drag = null;
  delete grip.dataset.turning;
  if (event.type === 'pointerup' && moved && progress > .172) go('web', true);
  readScroll();
}
grip.addEventListener('pointerup', releaseGrip);
grip.addEventListener('pointercancel', releaseGrip);
grip.addEventListener('lostpointercapture', releaseGrip);
grip.addEventListener('click', event => {
  if (!consumedClick || !event.detail) go('web', true, event.detail === 0);
  consumedClick = false;
});
grip.addEventListener('keydown', event => {
  if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  if (event.key === 'ArrowRight' && progress > .16) {
    go('web', true, true);
    return;
  }
  const step = (event.key === 'ArrowRight' ? .088 : -.088) * stops[1];
  window.scrollTo({top:Math.max(0,Math.min(stops[1], scrollY/scrollDistance() + step)) * scrollDistance(),behavior:'instant'});
});
const exhibitStop={collection:'web',workflow:'systems',software:'spatial',film:'motion'};
function openExhibit(id){
  const modal=dialogs.find(el=>el.id===id);
  if(modal && !modal.open)modal.showModal();
}
function restore(){
  const id=location.hash.slice(1);
  if(!id)return;
  const legacy=document.querySelector('.work-grid')?.contains(document.getElementById(id));
  if(legacy || exhibitStop[id]){
    go(legacy?'web':exhibitStop[id],false);
    openExhibit(legacy?'collection':id);
    if(legacy)document.getElementById(id).focus({preventScroll:true});
  }else go(id,false);
}
document.addEventListener('click',event=>{
  const projectWorkflow = event.target.closest('[data-show-workflow]');
  if (projectWorkflow) {
    window.showcaseProjects.dismissForNavigation();
    document.dispatchEvent(new CustomEvent('showcase:workflow', {
      detail:{key:projectWorkflow.dataset.showWorkflow}
    }));
    history.pushState(null,'','#systems');
    go('systems',true,event.detail===0);
    return;
  }
  const opener=event.target.closest('[data-open]');
  if(opener){openExhibit(opener.dataset.open);return;}
  const dialog=event.target.closest('dialog');
  if(dialog && (event.target.closest('[data-close]')||event.target===dialog)){dialog.close();return;}
  const link=event.target.closest('a[href^="#"]');
  if(!link)return;
  event.preventDefault();history.pushState(null,'',link.hash);go(link.hash.slice(1),true,event.detail===0);
});
dialogs.forEach(d=>d.addEventListener('close',()=>{
  d.querySelectorAll('video').forEach(v=>v.pause());
  if(location.hash && (exhibitStop[location.hash.slice(1)] || d.contains(document.getElementById(location.hash.slice(1))))){
    history.replaceState(null,'','#'+exhibitStop[d.id]);
  }
  requestDraw();
}));
window.addEventListener('scroll',readScroll,{passive:true});
window.addEventListener('resize',readScroll);
window.addEventListener('popstate',()=>{dialogs.filter(d=>d.open).forEach(d=>d.close());if(location.hash)restore();else go('opening',false);});
document.addEventListener('visibilitychange',requestDraw);
reduced.addEventListener('change',()=>{readScroll();prepareWorld();});
readScroll();restore();prepareWorld();
