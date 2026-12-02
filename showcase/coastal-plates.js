import {addDaymarkMotion} from './daymark-water.js';
import {createContactMotion} from './contact-motion.js';
import {createPortfolioStage} from './portfolio-stage.js';

// The interior and channel scenes are original art direction. The screens in
// the interiors use public project captures and the actual finished short.
const sourceUrl = file => new URL('./media/' + file, import.meta.url).href;
const clamp = value => Math.min(1, Math.max(0, value));
function ramp(start, end, value) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

function element(tag, className, parent) {
  const node = document.createElement(tag);
  node.className = className;
  parent.append(node);
  return node;
}

// Map the monitor's flat playback surface to the four measured corners of the
// glass. The overlay and photo then share one camera transform at every size.
function quadMatrix(width, height, [a,b,c,d]) {
  const dx1=b[0]-c[0], dx2=d[0]-c[0], dx3=a[0]-b[0]+c[0]-d[0];
  const dy1=b[1]-c[1], dy2=d[1]-c[1], dy3=a[1]-b[1]+c[1]-d[1];
  const det=dx1*dy2-dx2*dy1;
  const g=(dx3*dy2-dx2*dy3)/det, h=(dx1*dy3-dx3*dy1)/det;
  const matrix=[
    (b[0]-a[0]+g*b[0])/width,(b[1]-a[1]+g*b[1])/width,0,g/width,
    (d[0]-a[0]+h*d[0])/height,(d[1]-a[1]+h*d[1])/height,0,h/height,
    0,0,1,0,a[0],a[1],0,1
  ];
  return new DOMMatrix(matrix);
}
function pinGlass(node, width, height, corners) {
  Object.assign(node.style,{width:width+'px',height:height+'px',transform:quadMatrix(width,height,corners).toString()});
}

const stops = [
  {key:'web', center:.25, file:'shore-web.webp', phoneX:.93, anchorX:.83, anchorY:.48},
  {key:'systems', center:.50, file:'shore-systems.webp', phoneX:.795, anchorX:.72, anchorY:.17},
  {key:'spatial', center:.75, file:'chart-table.webp', portrait:'chart-table-portrait.webp', phoneX:.5, anchorX:.61, anchorY:.50},
  {key:'motion',center:1, file:'shore-motion.webp', phoneX:.705, anchorX:.65, anchorY:.30}
];
const monitorCorners = [[1355.4,429.1],[1524.4,421.8],[1512.7,551.9],[1346.6,541.3]];
// The lower pane to the right of the editing monitor, in room-photo pixels.
const windowPane = [[1438,158],[1673,139],[1673,493],[1438,486]];
const monitorInverse = quadMatrix(768,500,monitorCorners).inverse();
const mix = (from,to,t) => from+(to-from)*t;

export function createCoastalPlates(art) {
  if (!document.querySelector('link[data-coastal-plates]')) {
    const css=document.createElement('link');
    css.rel='stylesheet';
    css.href=new URL('./coastal-plates.css',import.meta.url).href;
    css.dataset.coastalPlates='';
    document.head.append(css);
  }
  const root=element('div','coastal-plates',art);
  root.setAttribute('aria-hidden','true');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const small=matchMedia('(max-width:700px) and (orientation:portrait)');
  const portraitContact=matchMedia('(orientation:portrait)');
  let progress=0, ending=0, clientWidth=0, clientHeight=0;
  let filmInShot=true;
  let filmVideo;
  const portfolio=createPortfolioStage(art.parentElement);
  const records=stops.map(stop=>{
    const frame=element('div','coastal-plate',root);
    frame.dataset.stop=stop.key;
    const plane=element('div','plate-space',frame);
    const photo=element('picture','plate-picture',plane);
    if(stop.portrait){
      const portrait=element('source','',photo);
      portrait.media='(max-width:700px) and (orientation:portrait)';
      portrait.srcset=sourceUrl(stop.portrait);
    }
    const img=element('img','plate-photo',photo);
    img.alt='';img.decoding='async';
    img.src=sourceUrl(stop.file);
    if(stop.key==='web'){
      const glass=element('div','monitor-glass monitor-web',plane);
      pinGlass(glass,768,500,monitorCorners);
      portfolio.thumbnails.forEach(image=>glass.append(image.cloneNode()));
    }
    if(stop.key==='motion'){
      const glass=element('div','monitor-glass monitor-film',plane);
      pinGlass(glass,832,468,[[773,138],[1391,84],[1390.5,450.7],[772,450.8]]);
      filmVideo=element('video','monitor-playback',glass);
      filmVideo.muted=true;filmVideo.defaultMuted=true;filmVideo.loop=true;
      filmVideo.playsInline=true;filmVideo.preload='none';filmVideo.tabIndex=-1;
      filmVideo.disablePictureInPicture=true;
      filmVideo.poster=sourceUrl('shore-edit-poster.webp');
      filmVideo.src=sourceUrl('shore-edit-preview.mp4');
    }
    return {stop,frame,plane,img};
  });
  const daymarkMotion=addDaymarkMotion(records[1].plane);
  const portal=element('div','monitor-portal',records[0].frame);
  const channel=element('img','portal-channel',portal);
  channel.src=sourceUrl(stops[1].file);
  channel.alt='';
  const coastFrame=element('div','coastal-plate coastal-contact',root);
  coastFrame.dataset.stop='contact';
  coastFrame.hidden=true;
  const sunsetPlane=element('div','contact-plane',coastFrame);
  const sunset=element('img','contact-sunset',sunsetPlane);
  const contactMotion=createContactMotion(sunsetPlane);
  sunset.alt='';
  sunset.decoding='async';
  sunset.addEventListener('error',()=>{
    if(sunset.dataset.fallback)return;
    sunset.dataset.fallback='true';
    sunset.src=sourceUrl('gulf-horizon.webp');
  });
  function selectContactPhoto() {
    delete sunset.dataset.fallback;
    sunset.src=sourceUrl(portraitContact.matches ? 'shore-contact-portrait.webp' : 'shore-contact.webp');
  }
  selectContactPhoto();
  let galleryRect;
  function layout(){
    clientWidth=art.clientWidth;
    clientHeight=art.clientHeight;
    if(!clientWidth || !clientHeight)return;
    galleryRect=framedMonitor();
    portfolio.layout(galleryRect);
    records.forEach(record=>{
      const {stop,img,plane}=record;
      // Coordinates for the two corner-pinned photographic plates are fixed.
      const w=img.naturalWidth || 1672, h=img.naturalHeight || 941;
      const scale=Math.max(clientWidth/w,clientHeight/h);
      record.scale=scale;
      plane.style.width=w+'px';
      plane.style.height=h+'px';
      record.w=w;record.h=h;
      record.x=(clientWidth-w*scale)*(small.matches?stop.phoneX:.5);
      record.y=(clientHeight-h*scale)*.5;
      plane.style.left='0';plane.style.top='0';
    });
    paint(progress,ending);
  }
  function controlVideo(){
    const live=!reduced.matches && !document.hidden && !document.querySelector('dialog[open]');
    daymarkMotion(progress,ending===0 && live);
    contactMotion(live && ending>.045 && !coastFrame.hidden && sunset.complete && !sunset.dataset.fallback,
      sunset.naturalHeight>sunset.naturalWidth);
    if(!filmVideo)return;
    const play=progress>.88 && filmInShot && live;
    if(play && filmVideo.paused)filmVideo.play().catch(()=>{});
    if(!play && !filmVideo.paused)filmVideo.pause();
  }
  // Simple camera poses are the translation and scale of the photograph in
  // viewport pixels. A frame always covers the viewport while it is on screen.
  function hold(record,p,still=false) {
    const {stop,scale,x,y}=record;
    const u=clamp((p-stop.center+.16)/.34);
    const z=still?1:stop.key==='systems'?1.012+.054*u:1.025+.108*u;
    return {s:scale*z,x:x+(1-z)*(clientWidth*(small.matches?.5:stop.anchorX)-x),
      y:y+(1-z)*(clientHeight*(small.matches?.34:stop.anchorY)-y)};
  }
  function detail(record,zoom,fx,fy,toX,toY) {
    const s=record.scale*zoom;
    const x=clientWidth*toX-record.w*fx*s;
    const y=clientHeight*toY-record.h*fy*s;
    return {s,x:Math.min(0,Math.max(clientWidth-record.w*s,x)),
      y:Math.min(0,Math.max(clientHeight-record.h*s,y))};
  }
  function glide(a,b,t) {
    // Exponential focal-length interpolation gives a dolly an even travel rate.
    const s=Math.exp(mix(Math.log(a.s),Math.log(b.s),t));
    const blend=Math.abs(b.s-a.s)>.000001?(s-a.s)/(b.s-a.s):t;
    return {s,x:mix(a.x,b.x,blend),y:mix(a.y,b.y,blend)};
  }
  function setPose(record,pose) {
    record.plane.style.transform='translate3d('+pose.x+'px,'+pose.y+'px,0) scale('+pose.s+')';
  }
  function targetMonitor() {
    const w=Math.max(clientWidth,clientHeight*768/500)*1.045;
    const h=w*500/768;
    const x=(clientWidth-w)*(small.matches?.78:.5);
    const y=(clientHeight-h)*.52;
    return {w,h,x,y};
  }
  function framedMonitor() {
    if(small.matches) {
      const top=Math.min(151,Math.max(138,clientHeight*.165));
      const bottom=clientHeight<610?67:Math.max(83,clientHeight*.105);
      const h=Math.max(160,clientHeight-top-bottom);
      const w=Math.max(clientWidth+10,h*1.54);
      return {w,h,x:(clientWidth-w)/2,y:top,layout:'portrait',visibleW:clientWidth};
    }
    // A narrow tablet can keep the caption on the left and still show eight
    // full-size prints. Frame the near half of the same widescreen monitor.
    if(clientWidth<1040 && clientHeight>clientWidth*.84) {
      const top=Math.max(78,clientHeight*.105);
      const bottom=Math.max(84,clientHeight*.115);
      const visibleW=clientWidth*.62;
      const h=Math.min(visibleW*1.51,clientHeight-top-bottom);
      return {w:Math.max(visibleW,h*1.54),h,x:clientWidth*.356,
        y:top+(clientHeight-top-bottom-h)*.48,layout:'tablet',visibleW};
    }
    const short=clientHeight<530;
    const headroom=short?55:Math.max(79,clientHeight*.10);
    const footroom=short?59:Math.max(87,clientHeight*.11);
    const w=Math.min(clientWidth*.643,(clientHeight-headroom-footroom)*2.18);
    const h=Math.min(w/2.06,clientHeight-headroom-footroom);
    return {w,h,x:clientWidth*.964-w,y:headroom+(clientHeight-headroom-footroom-h)*.48,
      layout:'landscape',visibleW:w};
  }
  function rectCorners(rect) {
    return [[rect.x,rect.y],[rect.x+rect.w,rect.y],
      [rect.x+rect.w,rect.y+rect.h],[rect.x,rect.y+rect.h]];
  }
  function galleryPass(p) {
    const phone=galleryRect.layout==='portrait';
    const travel=p-.25;
    const zoom=Math.exp(travel*(phone?1.02:1.68));
    // Track a point inside the visible prints, including on a tablet where
    // most of the physical monitor extends out of shot to the right.
    const axisX=clientWidth*(phone?.50:.74);
    const axisY=galleryRect.y+galleryRect.h*.49;
    return {
      w:galleryRect.w*zoom,h:galleryRect.h*zoom,
      x:axisX+(galleryRect.x-axisX)*zoom-(phone?0:clientWidth*.10*travel),
      y:axisY+(galleryRect.y-axisY)*zoom-clientHeight*(phone?.10:.055)*travel
    };
  }
  function channelThroughGlass(rect) {
    // The same source pixels fill the pin-registered monitor and then the stage.
    const innerScale=Math.max(768/1672,500/941);
    const s=innerScale*rect.w/768;
    return {s,x:rect.x+(768-1672*innerScale)*.5*rect.w/768,
      y:rect.y+(500-941*innerScale)*.5*rect.h/500};
  }
  function travelQuad(corners,target,t) {
    const startX=corners.reduce((n,point)=>n+point[0],0)/4;
    const startY=corners.reduce((n,point)=>n+point[1],0)/4;
    const startW=(corners[1][0]+corners[2][0]-corners[0][0]-corners[3][0])/2;
    const startH=(corners[2][1]+corners[3][1]-corners[0][1]-corners[1][1])/2;
    const w=Math.exp(mix(Math.log(startW),Math.log(target.w),t));
    const h=Math.exp(mix(Math.log(startH),Math.log(target.h),t));
    const cx=mix(startX,target.x+target.w*.5,t);
    const cy=mix(startY,target.y+target.h*.5,t);
    return corners.map(([x,y],i)=>[
      cx+w*mix((x-startX)/startW,i===0||i===3?-.5:.5,t),
      cy+h*mix((y-startY)/startH,i<2?-.5:.5,t)
    ]);
  }
  function enterMonitor(p,still) {
    const record=records[0];
    const begin=hold(record,Math.min(p,.186));
    const room=monitorCorners.map(([x,y])=>[begin.x+x*begin.s,begin.y+y*begin.s]);
    const movingGlass=galleryPass(p);
    const exit=ramp(.303,.422,p);
    let corners=rectCorners(still?galleryRect:movingGlass);
    // Ease onto an already moving camera, then blend that velocity into the
    // final push through the monitor. The calibrated view is exact at .25.
    if(!still && p<.230)corners=travelQuad(room,movingGlass,ramp(.186,.230,p));
    if(!still && exit>0)corners=travelQuad(corners,targetMonitor(),exit);
    const projected=quadMatrix(768,500,corners);
    // The camera levels out to face the glass as it approaches. Applying its
    // inverse calibration to the full room carries the bezel and desk with it.
    record.plane.style.transform=projected.multiply(monitorInverse).toString();
    portal.style.transform=projected.toString();
    portal.hidden=still || p<=.298 || p>.426;
    portal.style.opacity=String(ramp(.298,.332,p));
    portal.style.setProperty('--surface-glare',String(.30*(1-exit)));
    // The room contains a small landscape contact sheet. In a phone shot its
    // eight frames resolve into the taller arrangement as the glass nears us.
    const arrive=small.matches?ramp(.207,.225,p):ramp(.183,.204,p);
    const opacity=still?1:arrive*(1-ramp(.303,.346,p));
    const active=!!record.img.naturalWidth && (still || (p>=.226 && opacity>=.65));
    portfolio.draw(quadMatrix(galleryRect.w,galleryRect.h,corners),opacity,active);
    return true;
  }
  function photographPose(i,p) {
    const record=records[i];
    const phone=small.matches;
    if(i===1 && p<.50){
      return glide(channelThroughGlass(targetMonitor()),hold(record,.50),ramp(.422,.50,p));
    }
    if(i===1 && p>.53){
      // Drop the point of view from the daymark toward the ripples at its foot.
      const water=detail(record,2.45,.69,.72,phone?.55:.64,.48);
      return glide(hold(record,.53),water,ramp(.53,.661,p));
    }
    if(i===2 && p<.74){
      // Shallow-water contour lines replace those ripples at the same locus.
      const sound=detail(record,2.75,phone?.30:.43,phone?.41:.56,phone?.55:.64,.48);
      return glide(sound,hold(record,.74),ramp(.620,.74,p));
    }
    if(i===2 && p>.78){
      // Travel along the parallel ruler toward its brass pivot.
      const pivot=detail(record,2.18,phone?.80:.811,phone?.49:.589,phone?.56:.65,.54);
      return glide(hold(record,.78),pivot,ramp(.78,.904,p));
    }
    if(i===3 && p<.987){
      // The motion continues over the matching grading controls before rising
      // to reveal the actual program on the reference display.
      const controls=detail(record,2.08,.688,.633,phone?.56:.65,.54);
      return glide(controls,hold(record,.987),ramp(.870,.987,p));
    }
    return hold(record,p);
  }
  function leaveStudio(still) {
    const room=records[3];
    filmInShot=!room.frame.hidden;
    coastFrame.hidden=!sunset.naturalWidth || !ending || (still && ending<.5);
    if(coastFrame.hidden)return;

    const t=still?1:ending;
    const portrait=sunset.naturalHeight>sunset.naturalWidth && !sunset.dataset.fallback;
    const cover=Math.max(clientWidth/sunset.naturalWidth,clientHeight/sunset.naturalHeight);
    // The approved vertical composition lands at its exact cover crop.
    const s=cover*(portrait ? 1+.05*(1-t) : 1+.055*t+.04*ramp(.63,1,t));
    const w=sunset.naturalWidth*s,h=sunset.naturalHeight*s;
    const focalX=sunset.dataset.fallback?.64:portrait?.50:mix(.58,.54,t);
    const preferredX=(clientWidth-w)*focalX;
    const lampEdge=portrait?805:1520;
    const lampLimit=clientWidth-Math.max(12,clientWidth*.014)-lampEdge*s;
    const x=sunset.dataset.fallback?preferredX:Math.max(clientWidth-w,Math.min(preferredX,lampLimit));
    let y=(clientHeight-h)*.5;
    const outdoors=still || ending>=.70 || !room.img.naturalWidth;

    if(outdoors) {
      // Only the outdoor photograph remains once the jamb clears the frame.
      room.frame.hidden=true;
      filmInShot=false;
      coastFrame.style.clipPath='none';
      coastFrame.style.opacity='1';
    } else {
      const horizon=sunset.dataset.fallback?.60:portrait?986/1672:458/941;
      const waterline=y+h*horizon;
      // Dolly across the desk toward the lower pane. Its near frame sweeps
      // past faster than the far shore, whose waterline stays registered.
      const reach=Math.max(clientWidth/230,waterline/207,(clientHeight-waterline)/111)*1.07;
      const through={s:reach,x:clientWidth*.5-1555*reach,y:waterline-371*reach};
      const camera=glide(hold(room,1),through,ramp(0,.70,t));
      setPose(room,camera);
      const points=windowPane.map(([px,py])=>[camera.x+camera.s*px,camera.y+camera.s*py]);
      coastFrame.style.clipPath='polygon('+points.map(([px,py])=>px.toFixed(2)+'px '+py.toFixed(2)+'px').join(',')+')';
      coastFrame.style.opacity=String(ramp(.045,.32,t));
      const top=Math.max(0,Math.min(...points.map(point=>point[1])));
      const bottom=Math.min(clientHeight,Math.max(...points.map(point=>point[1])));
      y=Math.min(top,Math.max(bottom-h,camera.y+371*camera.s-h*horizon));
      filmInShot=camera.x+1392*camera.s>0 && camera.x+771*camera.s<clientWidth &&
        camera.y+451*camera.s>0 && camera.y+84*camera.s<clientHeight;
    }
    sunsetPlane.style.width=sunset.naturalWidth+'px';
    sunsetPlane.style.height=sunset.naturalHeight+'px';
    sunsetPlane.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+s+')';
  }
  function paint(value,finalTravel=0) {
    progress=clamp(value);
    ending=clamp(finalTravel);
    const first=records[0].frame;
    const still=reduced.matches;
    if(!still && progress>.144 && progress<.215){
      const iris=ramp(.144,.215,progress);
      const shift=ramp(.163,.218,progress);
      const cx=small.matches?50:50+17.5*shift;
      const cy=small.matches?50-17.5*shift:50;
      const radius=Math.hypot(clientWidth,clientHeight)*(.002+.82*iris);
      first.style.clipPath='circle('+radius.toFixed(2)+'px at '+cx+'% '+cy+'%)';
    }else first.style.clipPath='none';

    const entry=[progress>.144?1:0,ramp(.420,.426,progress),
      ramp(.615,.656,progress),ramp(.865,.905,progress)];
    const departure=[.428,.658,.907,1.001];
    portal.hidden=true;
    let galleryDrawn=false;
    records.forEach((record,i)=>{
      const active=still?Math.round(progress*4)===i+1:entry[i]>0 && progress<departure[i];
      record.frame.hidden=!active || !record.img.naturalWidth;
      if(record.frame.hidden)return;
      record.frame.style.opacity=still?'1':String(entry[i]);
      if(i===0 && galleryRect && (still || progress>=.183))galleryDrawn=enterMonitor(progress,still);
      else setPose(record,still?hold(record,progress,true):photographPose(i,progress));
    });
    if(!galleryDrawn)portfolio.draw(null,0,false);
    leaveStudio(still);
    controlVideo();
  }
  records.forEach(({img})=>img.addEventListener('load',layout));
  sunset.addEventListener('load',layout);
  const observer=new ResizeObserver(layout);
  observer.observe(art);
  reduced.addEventListener('change',()=>paint(progress,ending));
  small.addEventListener('change',layout);
  portraitContact.addEventListener('change',()=>{
    selectContactPhoto();
    layout();
  });
  document.addEventListener('visibilitychange',controlVideo);
  const dialogObserver=new MutationObserver(controlVideo);
  document.querySelectorAll('dialog').forEach(d=>dialogObserver.observe(d,{attributes:true,attributeFilter:['open']}));
  layout();
  return paint;
}
