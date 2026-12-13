;(()=>{
'use strict'
const pick=(el,s)=>Array.from(el.querySelectorAll(s))
function ambience(){
 const A=window.AudioContext||window.webkitAudioContext
 if(!A)return
 const engine=new A(),out=engine.createGain()
 out.gain.value=0;out.connect(engine.destination)
 const samples=engine.createBuffer(1,engine.sampleRate*8,engine.sampleRate)
 const data=samples.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 for(const [type,hz,amp,rate] of [['lowpass',420,.15,.089],['bandpass',1150,.033,.122],['bandpass',5500,.012,.21]]){
  const src=engine.createBufferSource(),filter=engine.createBiquadFilter(),g=engine.createGain(),slow=engine.createOscillator(),volume=engine.createGain()
  src.buffer=samples;src.loop=true;filter.type=type;filter.frequency.value=hz;filter.Q.value=.68;g.gain.value=amp;slow.frequency.value=rate
  volume.gain.value=.66*amp;slow.connect(volume).connect(g.gain);slow.start()
  src.connect(filter).connect(g).connect(out);src.start(0,Math.random()*6)
 }
 function bell(f,when,vol){
  for(let harmonic of [1,2.002,3.997]){
   let tone=engine.createOscillator(),v=engine.createGain()
   tone.frequency.value=f*harmonic;tone.connect(v).connect(out)
   v.gain.setValueAtTime(0,when);v.gain.linearRampToValueAtTime(vol/(harmonic*harmonic),when+.033)
   v.gain.exponentialRampToValueAtTime(.00001,when+3.6)
   tone.start(when);tone.stop(when+3.7)
  }
 }
 let playing=false,closed=false
 engine.resume()
 return {on(value){if(closed)return;playing=value
   if(value)engine.resume()
   out.gain.setTargetAtTime(value?.85:0,engine.currentTime,.15)
   if(value)bell(392,engine.currentTime+.15,.03)
 },hit(n){if(playing&&!closed)bell([392,493.88,587.33,659.26,783.99,392][n],engine.currentTime,.034)},
 close(){if(closed)return;closed=true;out.gain.setTargetAtTime(0,engine.currentTime,.025);setTimeout(()=>engine.close(),200)}}
}
window.initTour=(root,anchor)=>{
 const q=s=>root.querySelector(s),all=s=>pick(root,s)
 const viewport=q('.t-window'),panel=q('.t-panel'),zoom=q('.t-zoom'),pane=q('.t-pane'),shots=all('.t-scene')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const wires=all('.t-trail button'),locs=['opening','web','systems','spatial','motion','contact']
 const names=wires.map(b=>b.getAttribute('aria-label')),stops=shots.length
 const iris=q('.t-iris'),ring=iris.querySelector('g')
 let pos=0,here=-1,project=0,audio,enabled=false,locationBefore=null,slideHeight=viewport.clientHeight
 const life=new AbortController(),signal=life.signal
 const screen=window.setupProjection(root,reduce)
 const stop=window.startPictureShow(root,shots,()=>pos,reduce,n=>jump(n),reset=>{project=screen.tune(reset?0:project+1)},signal)
 function jump(n,start=false){
  n=Math.min(stops-1,Math.max(0,n))
  viewport.scrollTo({top:n*viewport.clientHeight,behavior:start||reduce.matches||root.classList.contains('t-paused')?'instant':'smooth'})
  if(start)paint()
 }
 function paint(){
  if(panel.open&&here>=0&&Math.abs(viewport.scrollTop-here*viewport.clientHeight)>1){
    viewport.scrollTo({top:here*viewport.clientHeight,behavior:'instant'})
    return
  }
  const now=Math.min(stops-1,Math.max(0,viewport.scrollTop/Math.max(1,viewport.clientHeight)))
  pos=now;const focus=Math.round(now)
  if(focus!==here){
   const prior=here
   here=focus
   q('.t-no').textContent=('0'+(here+1)).slice(-2)
   q('.t-at').textContent=names[here]+' room, '+(here+1)+' of '+stops
   q('[data-delta="-1"]').disabled=here===0;q('[data-delta="1"]').disabled=here===stops-1
   for(const [n,b] of wires.entries()){
    b.classList.toggle('visited',here>n)
    if(here===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
   }
   for(const [n,shot] of shots.entries()){
    shot.classList.toggle('t-current',n===here)
    shot.inert=n!==here
    shot.setAttribute('aria-hidden',String(n!==here))
   }
   if(prior!==-1)audio?.hit(here)
  }
  root.style.setProperty('--travel',String(now/(stops-1)))
  const index=reduce.matches?focus:Math.floor(now+.00001)
  const frac=reduce.matches?0:Math.max(0,now-index)
  // The brass edge rides the same aperture that reveals the next chapter.
  const vw=root.clientWidth,vh=root.clientHeight
  const narrow=vw/vh<1.07||vw<=720
  const cx=vw*(narrow?.60:.71),cy=vh*(narrow?.31:.49)
  const progress=frac*frac*(3-2*frac)
  const radius=Math.hypot(Math.max(cx,vw-cx),Math.max(cy,vh-cy))*progress
  iris.style.visibility=frac>.005&&frac<.99?'visible':'hidden'
  if(frac>.005&&frac<.99){
    ring.setAttribute('transform','translate('+cx+' '+cy+') scale('+radius+') rotate('+frac*25+')')
    ring.setAttribute('opacity',Math.min(.93,frac*6,(1-frac)*3))
  }
  shots.forEach((el,n)=>{
   const incoming=n===index+1&&frac>.001
   if(n!==index&&!incoming){el.style.visibility='hidden';return}
   el.style.visibility='visible'
   el.style.clipPath=incoming?'circle('+radius+'px at '+cx+'px '+cy+'px)':'none'
   const text=el.querySelector('.t-copy'),d=reduce.matches?0:now-n
   text.style.opacity=String(Math.max(0,1-2.15*Math.abs(d)));text.style.translate='0 '+(-d*75)+'px'
   const hot=el.querySelector('.t-hotspot');if(hot)hot.style.opacity=String(Math.max(0,1-4*Math.abs(d)))
   const frame=el.querySelector('.t-camera')
   frame.style.scale=String(1+Math.max(0,d)*(n===0?.82:.17)+Math.max(0,-d)*.24)
   frame.style.opacity=String(1-.6*Math.max(0,d))
  })
 }
 function choose(selector,n){all(selector).forEach((x,i)=>{x.hidden=i!==n})}
 function mark(selector,n){all('['+selector+']').forEach(x=>x.setAttribute('aria-pressed',String(Number(x.getAttribute(selector))===n)))}
 function selectSite(n,show=true){
  const items=all('.t-sites button');project=(n+items.length)%items.length
  screen.tune(project);mark('data-project',project);choose('.t-project',project)
  q('.t-case-count span').textContent=(project+1)+' / '+items.length
  if(items[project].offsetParent){
   const list=q('.t-sites'),box=list.getBoundingClientRect(),b=items[project].getBoundingClientRect()
   if(b.right>box.right||b.left<box.left)list.scrollLeft+=b.left-box.left-3
  }
  if(show)pane.scrollTop=0
 }
 const fullscreen=()=>{const image=q('.t-project:not([hidden])').querySelector(q('.t-mobile')?'.t-phone':'.t-wide').cloneNode()
  image.className=q('.t-mobile')?'t-tall':'t-wide';image.loading='eager'
  zoom.querySelector('img')?.remove();zoom.append(image);zoom.showModal();zoom.scrollTop=0;zoom.scrollLeft=0}
 function media(el,play=false){
  const note=el.nextElementSibling
  el.addEventListener('error',()=>{note.hidden=false},{once:true})
  el.src=el.dataset.video
  if(play)el.play().catch(()=>{if(el.error)note.hidden=false})
 }
 function openRoom(n){
  // Settle on the active room before admitting focus to a dialog.
  jump(here,true)
  locationBefore=document.activeElement
  pane.replaceChildren(q('#room-'+n).content.cloneNode(true))
  q('#t-title').textContent=['','Website index','Try an automation','Software & GIS','Inside the production'][n]
  panel.dataset.room=n
  panel.showModal();pane.scrollTop=0
  q('[data-exit-panel]').focus({preventScroll:true})
  if(n!==4)window.track(['','preview_project','try_automation','explore_software'][n])
  if(n===1)selectSite(project)
  if(n===2)window.initRuns(pane)
  if(n===3)media(q('.t-tool video'))
  if(n===4){audio?.on(false);const film=q('.t-cinema video');film.addEventListener('playing',()=>window.track('play_film'),{once:true});media(film,true)}
 }
 panel.addEventListener('close',()=>{
  all('video').forEach(v=>v.pause());pane.replaceChildren()
  if(enabled)audio?.on(true)
  if(locationBefore?.isConnected)locationBefore.focus({preventScroll:true})
 })
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(e.target===panel||e.target===zoom){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();return}
  if(e.target.closest('.t-pane a[href^="#/"]'))panel.close()
  if(!b)return
  const d=b.dataset
  if('tune' in d)project=screen.tune(project+Number(d.tune))
  if('to' in d)jump(+d.to)
  if('delta' in d)jump(here+Number(d.delta))
  if('exitTour' in d){location.href=window.preview?'#/':'/';return}
  if('openRoom' in d){
   openRoom(+d.openRoom)
   if('letter' in d)q('[data-r-mode="'+d.letter+'"]').click()
  }
  if('exitPanel' in d)panel.close()
  if('exitZoom' in d)zoom.close()
  if('project' in d)selectSite(+d.project)
  if('cycle' in d)selectSite(project+Number(d.cycle))
  if('device' in d){
   q('.t-projects').classList.toggle('t-mobile',d.device==='phone')
   all('[data-device]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
  }
  if('enlarge' in d)fullscreen()
  if('tool' in d){all('video').forEach(v=>v.pause());choose('.t-tool',+d.tool);mark('data-tool',+d.tool)}
  if('station' in d){mark('data-station',+d.station);choose('.t-place',+d.station)}
  if('flow' in d){mark('data-flow',+d.flow);choose('.t-flow>div',+d.flow)}
  if(b.matches('.t-sound')){
   if(!audio)audio=ambience()
   if(!audio){b.hidden=true;return}
   enabled=!enabled;audio.on(enabled);b.setAttribute('aria-pressed',String(enabled))
   const soundLabel=enabled?'Sound on':'Sound off'
   b.querySelector('span').textContent=soundLabel;b.setAttribute('aria-label',soundLabel+', coastal ambience')
  }
 })
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||zoom.open)return
  if(panel.open){
   if(panel.dataset.room==='1'&&['ArrowLeft','ArrowRight'].includes(e.key)){selectSite(project+(e.key==='ArrowLeft'?-1:1));e.preventDefault()}
   return
  }
  if(e.key===' '&&!e.target.closest('button,a,input,select,textarea')){e.preventDefault();jump(here+(e.shiftKey?-1:1));return}
  const next={ArrowLeft:here-1,ArrowUp:here-1,ArrowDown:here+1,ArrowRight:here+1,Home:0,End:stops-1,PageDown:here+1,PageUp:here-1}
  if(e.key==='Escape'){q('[data-exit-tour]').click();return}
  if(Object.hasOwn(next,e.key)){e.preventDefault();jump(next[e.key])}
 },{signal})
 let total=0,lastWheel=-Infinity,stepped=-Infinity
 // Normalize line- and pixel-based wheels and consume trackpad inertia once per gesture.
 root.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||panel.open||zoom.open||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
  e.preventDefault()
  const now=performance.now(),dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?viewport.clientHeight:1)
  const gap=now-lastWheel
  lastWheel=now
  if(now-stepped<460||(gap<115&&now-stepped<1200&&Math.abs(dy)<65))return
  if(gap>140||Math.sign(total)!==Math.sign(dy))total=0
  total+=dy
  if(Math.abs(total)<24)return
  const dir=Math.sign(total);total=0;stepped=now
  jump(here+dir)
 },{passive:false,signal})
 let touch
 viewport.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){if(touch)jump(touch.n,true);touch=null;return}
  const t=e.touches[0];touch={x:t.clientX,y:t.clientY,n:here,axis:null,d:0}
 },{passive:true})
 viewport.addEventListener('touchmove',e=>{
  if(!touch||e.touches.length!==1)return
  const t=e.touches[0],x=touch.x-t.clientX,y=touch.y-t.clientY
  if(!touch.axis&&Math.max(Math.abs(x),Math.abs(y))<9)return
  touch.axis=touch.axis||(Math.abs(x)>Math.abs(y)?'x':'y')
  touch.d=touch.axis==='x'?x:y
  if(!reduce.matches&&!root.classList.contains('t-paused')){
    const change=touch.d/(touch.axis==='x'?viewport.clientWidth:viewport.clientHeight)*1.27
    viewport.scrollTo({top:(touch.n+Math.max(-1,Math.min(1,change)))*viewport.clientHeight,behavior:'instant'})
  }
 },{passive:true})
 viewport.addEventListener('touchend',e=>{
  if(!touch)return
  const dx=touch.x-e.changedTouches[0].clientX,dy=touch.y-e.changedTouches[0].clientY
  const d=touch.axis?touch.d:Math.abs(dx)>Math.abs(dy)?dx:dy
  if(touch.axis||Math.abs(d)>40)jump(touch.n+(Math.abs(d)>40?Math.sign(d):0))
  touch=null
 },{passive:true})
 viewport.addEventListener('touchcancel',()=>{if(touch)jump(touch.n);touch=null},{passive:true})
 let ticking=false
 viewport.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{ticking=false;paint()})}},{passive:true})
 window.addEventListener('resize',()=>{if(slideHeight!==viewport.clientHeight){slideHeight=viewport.clientHeight;jump(here,true)}},{signal})
 document.addEventListener('visibilitychange',()=>{if(enabled)audio?.on(!document.hidden&&!panel.open)},{signal})
 window.addEventListener('pagehide',()=>audio?.on(false),{signal})
 jump(Math.max(0,locs.indexOf(anchor)),true)
 return ()=>{life.abort();screen.destroy();stop();audio?.close();all('video').forEach(v=>v.pause())}
}
})()
