;(()=>{
const {sin,cos,PI,min,max,abs,exp,pow}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x))
const makeSurface=()=>{
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true');canvas.className='t-motion'
 const g=canvas.getContext('2d',{alpha:true})
 return {canvas,g}
}
function size(surface,img,day=false){
 const {canvas}=surface
 const w=img.offsetWidth,h=img.offsetHeight,sw=img.naturalWidth,sh=img.naturalHeight
 if(!(w*h*sw*sh))return false
 const r=Math.min(1.65,devicePixelRatio||1,Math.sqrt(3100000/(w*h)))
 const css=getComputedStyle(img)
 const [px,py]=css.objectPosition.split(' ').map(n=>parseFloat(n)*.01)
 const small=sw<1200
 const fit=Math.max(w/sw,h/sh),dw=css.objectFit==='fill'?w:sw*fit,dh=css.objectFit==='fill'?h:sh*fit
 const sx=dw/(day?980:sw),sy=dh/(day?(small?646:392):sh)
 const x=(w-dw)*px||0,y=(h-dh)*py||0
 const top=(img.parentElement.offsetHeight-h)/2
 Object.assign(surface,{w,h,r,sx,sy,x,y,top,small})
 if(canvas.width!==Math.round(w*r))canvas.width=Math.round(w*r)
 if(canvas.height!==Math.round(h*r))canvas.height=Math.round(h*r)
 canvas.style.height=h+'px';canvas.style.top=top+'px'
 canvas.style.maskImage=css.maskImage
 return true
}
function raster(surface,draw,t,fx){
 const {canvas,g,r,sx,sy,x,y}=surface
 if(!g||!sx)return
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height)
 g.setTransform(r*sx,0,0,r*sy,r*x,r*y)
 g.save()
 draw(g,t,fx,surface.small)
 g.restore()
}
function touch(pointer,e,time){
 pointer.x=e.clientX;pointer.y=e.clientY;pointer.last=time
}
function burst(g,b,t){
 const age=t-b.born
 if(age>1.16||age<0)return
 const k=age/1.16
 g.save();g.globalAlpha=1-k
 for(let i=0;i<12;i++){
  const a=i*PI/6+b.born,r=(28+(i%3)*14)*(1-(1-k)**3)
  const x=b.x+cos(a)*r,y=b.y+sin(a)*r+56*k*k-43*k
  window.coastalArt.sparkle(g,x,y,(2.6+i%4)*(1-k),1,i%2?'#ffac46':'#fff3b3')
 }
 g.beginPath();g.strokeStyle='#fff2aa';g.lineWidth=(1-k)*1.5
 g.ellipse(b.x,b.y,6+54*k,(6+54*k)*(b.water?.3:1),0,0,2*PI);g.stroke()
 g.restore()
}
window.initLivingShore=hero=>{
 const picture=hero.querySelector('picture'),img=picture.querySelector('img'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const layer=makeSurface(),pointer={x:-1,y:-1,last:-5}
 picture.append(layer.canvas)
 let clock=0,last=0,hello=-10,frame,visible=false,dirty=true
 const life=new AbortController(),opts={signal:life.signal,passive:true}
 const play=now=>{
  if(!visible||motion.matches||document.hidden)return
  frame=requestAnimationFrame(play)
  if(now-last<32)return
  clock+=clamp((now-last)/1000,0,.065);last=now
  if(dirty)dirty=!size(layer,img,true)
  if(dirty)return
  const rect=picture.getBoundingClientRect()
  const fx={x:(pointer.x-rect.left-layer.x)/layer.sx,y:(pointer.y-rect.top-layer.y)/layer.sy,active:clock-pointer.last<2.5,age:clock,hello:clock-hello}
  raster(layer,window.coastalArt.day,clock,fx)
 }
 const resume=()=>{cancelAnimationFrame(frame);layer.canvas.hidden=motion.matches;if(visible)frame=requestAnimationFrame(play)}
 const ob=new IntersectionObserver(([e])=>{visible=e.isIntersecting;resume()})
 const ro=new ResizeObserver(()=>{dirty=true})
 ob.observe(hero);ro.observe(img)
 img.addEventListener('load',()=>{dirty=true},opts)
 hero.addEventListener('pointermove',e=>touch(pointer,e,clock),opts)
 hero.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button')){hello=clock;touch(pointer,e,clock)}},opts)
 motion.addEventListener('change',resume,opts);document.addEventListener('visibilitychange',resume,opts)
 return ()=>{ob.disconnect();ro.disconnect();life.abort();cancelAnimationFrame(frame)}
}
window.startPictureShow=(root,scenes,read,reduce,next,cycle,signal)=>{
 const get=s=>root.querySelector(s),draw=[window.coastalArt.dock,window.drawDesk,window.drawSort,window.drawMap,window.drawFilm,window.coastalArt.dawn]
 const views=scenes.map(s=>s.querySelector('.t-view')),images=scenes.map(s=>s.querySelector('.t-art'))
 const cameras=scenes.map(s=>s.querySelector('.t-camera'))
 const watch=get('.t-watch'),pause=get('.t-freeze'),meter=get('.t-timer'),panel=get('.t-panel')
 const opts={signal,passive:true},pointer={x:0,y:0,last:-10},events=[]
 let layer=makeSurface(),frame,dirty=true,clock=0,last=0,entered=0,heroTap=-4,active=-1,paused=false,playing=false
 let dx=0,dy=0,schedule=0,screenTime=0,manualSite=false,driftX=0,driftY=0
 let width=0,height=0,stacked=false,painted=-1
 const durations=[3.1,12.8,6.4,7.7,6.2,5.6]
 const ro=new ResizeObserver(()=>{dirty=true})
 for(const im of images){ro.observe(im);im.addEventListener('load',()=>{dirty=true},opts)}
 function setPlay(value){
  playing=value
  get('.t-screen-title span:last-of-type').setAttribute('aria-live',value?'off':'polite')
  root.classList.toggle('t-playing',playing)
  watch.querySelector('span').textContent=playing?'Stop tour':'Play tour'
  watch.setAttribute('aria-pressed',String(playing))
  meter.style.transform='scaleX(0)'
  schedule=clock;screenTime=clock
  if(playing){manualSite=false;setPaused(false)}
 }
 function setPaused(value){
  paused=value;root.classList.toggle('t-paused',paused)
  pause.setAttribute('aria-label',paused?'Resume animation':'Pause animation')
  pause.setAttribute('title',paused?'Resume animation':'Pause animation')
  pause.setAttribute('aria-pressed',String(paused))
  if(!paused)last=performance.now()
  resume()
 }
 function sceneChange(n){
  if(n===1&&!reduce.matches&&playing)root.querySelector('.t-screen-title span:last-of-type').setAttribute('aria-live','off')
  active=n;entered=clock;schedule=clock;screenTime=clock;dirty=true;painted=-1
  dx=dy=driftX=driftY=0;events.length=0;heroTap=-6
  cameras.forEach((el,i)=>{if(i!==n)el.style.transform=''})
  views[n].append(layer.canvas)
  if(n===1&&playing)cycle(true)
 }
 function animate(now){
  if(document.hidden||reduce.matches||!root.isConnected)return
  frame=requestAnimationFrame(animate)
  if(now-last<21)return
  const dt=clamp((now-last)*.001,0,.067);last=now
  const pos=read(),n=Math.round(pos),still=abs(pos-n)<.025
  if(active!==n)sceneChange(n)
  if(panel.open||paused&&painted===n&&!dirty)return
  if(!paused)clock+=dt
  if(dirty){
   width=root.clientWidth;height=root.clientHeight
   stacked=getComputedStyle(scenes[n]).alignItems==='end'
   dirty=!size(layer,images[n])
   if(dirty)return
  }
  const age=clock-entered,elapsed=clock-schedule
  const {w,h,sx,sy,x,y,top,r}=layer
  const focus=clock-pointer.last<2.4,follow=1-exp(-dt*4.8)
  dx+=((focus?pointer.x/width-.5:0)-dx)*follow
  dy+=((focus?pointer.y/height-.5:0)-dy)*follow
  const move=clamp((age-.03)*1.25)
  driftX=(sin(age*.63)*.011-dx*.053)*move
  driftY=(sin(age*.81+.3)*.008-dy*.034)*move
  // The monitor and letter controls settle onto fixed, predictable touch targets.
  const workbench=n===1||n===2
  const settle=clamp(1-age/1.03)
  const scale=paused?1:workbench?1.008+.105*settle**3:1.038+.014*sin(age*.7)+.12*Math.exp(-age*2.7)
  const focusX=n===0||n===5?.60:.56,focusY=stacked?.36:.50
  const tx=workbench||paused?0:width*clamp(driftX,-.014,.014),ty=workbench||paused?0:height*clamp(driftY,-.011,.011)
  cameras[n].style.transformOrigin=(focusX*100)+'% '+(focusY*100)+'%'
  cameras[n].style.transform='translate3d('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px,0) scale('+scale.toFixed(5)+')'
  const vx=width*focusX+(pointer.x-tx-width*focusX)/scale
  const vy=height*focusY+(pointer.y-ty-height*focusY)/scale-views[n].offsetTop-top
  const fx={x:(vx-x)/sx,y:(vy-y)/sy,active:focus,age,hello:clock-heroTap}
  raster(layer,draw[n],clock,fx)
  const g=layer.g
  if(g&&events.length){
    g.setTransform(r,0,0,r,0,0)
    for(const b of events)burst(g,b,clock)
    if(clock-events[0].born>1.18)events.shift()
  }
  painted=n
  if(!still||paused)return
  if(n===1&&!manualSite&&clock-screenTime>(playing?1.58:4.9)){
    if(!playing&&get('.t-tuner:hover,.t-glass:hover,.t-tuner:focus-within,.t-glass:focus'))screenTime=clock-3
    else{screenTime=clock;if(!playing||elapsed<12.52)cycle(false)}
  }
  if(playing){
   meter.style.transform='scaleX('+clamp(elapsed/durations[n])+')'
   if(elapsed>durations[n]){
    schedule=clock
    if(n===5)setPlay(false);else next(n+1)
   }
  }
 }
 function resume(){
  cancelAnimationFrame(frame)
  layer.canvas.hidden=reduce.matches
  if(reduce.matches){cameras.forEach(c=>c.style.transform='');if(playing)setPlay(false);return}
  if(!document.hidden)frame=requestAnimationFrame(animate)
 }
 root.addEventListener('pointermove',e=>{if(!panel.open)touch(pointer,e,clock)},opts)
 root.addEventListener('pointerdown',e=>{
   if(e.target.closest('a,button,dialog')||panel.open||paused||reduce.matches)return
   touch(pointer,e,clock);heroTap=clock
   const b=layer.canvas.getBoundingClientRect()
   events.push({x:(e.clientX-b.x)*layer.w/b.width,y:(e.clientY-b.y)*layer.h/b.height,born:clock,water:e.clientY>b.top+.67*b.height})
   if(events.length>8)events.shift()
 },opts)
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b===watch){setPlay(!playing);return}
  if(b===pause){setPaused(!paused);return}
  if(b.matches('[data-tune],[data-project],[data-cycle],[data-open-room="1"]'))manualSite=true
  if(playing&&!b.matches('.t-sound'))setPlay(false)
 },{capture:true,signal})
 for(const ev of ['wheel','touchmove','keydown'])root.addEventListener(ev,e=>{
   if(playing&&(ev!=='keydown'||/^(Arrow|Page|Home|End| )/.test(e.key)))setPlay(false)
 },opts)
 document.addEventListener('keydown',e=>{if(playing&&/^(Arrow|Page|Home|End| )/.test(e.key))setPlay(false)},opts)
 document.addEventListener('visibilitychange',resume,opts)
 reduce.addEventListener('change',resume,opts)
 resume()
 return ()=>{cancelAnimationFrame(frame);ro.disconnect();layer.canvas.remove()}
}
})()
