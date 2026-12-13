;(()=>{
const {PI,sin,cos,abs,exp,max,min,pow}=Math,TAU=2*PI
const teal='#032135',ink='#05182d',gold='#ffd77e'
const clamp=x=>max(0,min(x,1))
const seed=n=>(sin(n*125.347)*472.1093%1+1)%1
const art=new Map()
function brush(c,d,fill,edge,width=1){
 if(!art.has(d))art.set(d,new Path2D(d))
 const p=art.get(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(edge){c.lineJoin='round';c.lineCap='round';c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
}
function disc(c,x,y,r,col,h=r){
 c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fillStyle=col;c.fill()
}
function glow(c,x,y,r,rgb,a){
 if(a<.002)return
 const l=c.createRadialGradient(x,y,0,x,y,r)
 l.addColorStop(0,'rgba('+rgb+','+a+')')
 l.addColorStop(.32,'rgba('+rgb+','+a*.46+')')
 l.addColorStop(1,'rgba('+rgb+',0)')
 c.fillStyle=l;c.fillRect(x-r,y-r,r*2,r*2)
}
function sparkle(c,x,y,r,a,col='#fffbd8'){
 if(a<.01)return
 c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(r,r)
 brush(c,'M0 -1.3Q.06 -.1 .94 0Q.05 .08 0 1.3Q-.08 .07 -.94 0Q-.06 -.09 0 -1.3',col)
 c.restore()
}
// Eyes are two independent warm filaments. The glass stays in the original plane.
function face(c,t,fx,x,y,scale,angle,space,sw=1){
 const dx=fx.active?Math.tanh((fx.x-x)/160)*5:3.4*sin(t*1.1+.6)+1.4*cos(t*.47)
 const dy=fx.active?Math.tanh((fx.y-y)/160)*3:1.8*cos(t*1.6)
 let cycle=t%6.15
 const blink=1-.92*max(exp(-pow((cycle-1.55)/.082,2)),exp(-pow((cycle-4.65)/.076,2)),exp(-pow((cycle-4.94)/.08,2)))
 const happy=fx.hello<1.65
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale*sw,scale)
 for(let side of [-1,1]){
  const u=side*space
  const glowInk=c.createRadialGradient(u,0,5,u,0,25)
  glowInk.addColorStop(0,'#081932');glowInk.addColorStop(.45,'#081932');glowInk.addColorStop(.78,'#081932ce');glowInk.addColorStop(1,'#08193200')
  disc(c,u,0,25,glowInk,24)
  disc(c,u,0,9.3,'#081932',16.3)
  const px=u+dx,py=dy
  glow(c,px,py,21,'255,107,26',happy?.73:.61*blink)
  if(happy){
   c.save();c.translate(u,-1);c.scale(1.08,1.08)
   brush(c,'M0 11C-4 7 -15 -1 -10 -8Q-6 -13 0 -6Q8 -14 11 -6C14 0 5 7 0 11','#ff815e','#fff7c9',1.4)
   c.restore()
  }else{
   const w=5.5+sin(t*1.1)*.25+(1-blink)*2.2,h=14.45*blink
   disc(c,px,py,w+1.3,'#ffad56a8',h+1)
   disc(c,px,py,w,'#ffe8ac',h);disc(c,px-.45,py-.35,w*.73,'#fff7d5',h*.93)
  }
 }
 c.restore()
}
function greeting(c,t,fx){
 // Old hand position is covered by the indigo foliage behind the moving wrist.
 c.save()
 const night=c.createLinearGradient(803,429,837,487)
 night.addColorStop(0,'#002138');night.addColorStop(.6,'#00354c');night.addColorStop(1,'#03384a')
 brush(c,'M796 445L800 435L812 434L816 427L831 428L833 439L846 439L847 463L853 484L851 495L840 494L825 487L821 477L802 466L795 458Z',night)
 for(let i=0;i<40;i++){
   disc(c,808+30*seed(i+2),437+28*seed(i+70),.8+seed(i),i%4===0?'#11645f88':'#011d3744')
 }
 const z=fx.age%5.15
 const pulse=fx.hello<2.4?1:clamp((2.4-z)*2)
 const swing=pulse*.39*sin((fx.hello<2.4?fx.hello:z)*9.6-.9)+.054*sin(t*2)
 c.translate(852.5,497);c.rotate(-.635+swing)
 // Hand-turned brass elbow, ribbed lower arm and enamel cuff
 disc(c,0,0,8,ink);disc(c,0,0,6,'#ad4512')
 brush(c,'M-6 0L-7 -23L7 -23L6 0Q0 5 -6 0','#344049',ink,1.8)
 for(let i=0;i<4;i++){
  c.save();c.translate(0,-4-i*5)
  brush(c,'M-6.5 -3Q0 -1 6.5 -3L6.5 .5Q0 3 -6.5 .5Z','#454844','#081622',1)
  brush(c,'M-4 -1H-1',null,'#e6c994',1.25);c.restore()
 }
 c.translate(0,-22)
 brush(c,'M-10 3L-10 -9Q0 -12 10 -9L10 3Z','#e95411',ink,2.2)
 brush(c,'M-9 1V-8M-8 2H7',null,'#ffd482',1.7)
 c.translate(0,-9);c.rotate(.13*sin(9.6*z)*pulse)
 for(let i=0;i<4;i++){
  c.save();c.translate([-8,-3,3,8][i],-10);c.rotate([-.64,-.19,.18,.95][i]+pulse*.09*sin(t*7+i))
  c.scale(1,[.76,1,1.12,.68][i])
  brush(c,'M-3.55 1L-3.55 -13C-3.4 -19 3.55 -19 3.55 -13L3.55 2Z','#ff721a',ink,1.55)
  brush(c,'M-3 -7H3',null,'#9a330c',1.5)
  brush(c,'M-2.2 -11L-2.1 -13Q-2 -16 0 -16',null,'#ffe198',1.4)
  c.restore()
 }
 brush(c,'M-10 -5Q-12 -16 -3 -16L6 -16Q12 -15 10 -6Q9 0 5 1L-4 1Q-8 0 -10 -5','#fa6811',ink,1.9)
 brush(c,'M-9 -8Q-8 -14 -3 -14L3 -14',null,'#ffd08b',1.6)
 brush(c,'M5 -1Q-1 -8 5 -13',null,'#9f310f',1.7)
 c.restore()
 if(pulse>.3){
  c.save();c.globalAlpha=clamp(pulse)*(.62+.33*sin(t*9))
  c.translate(769,445);c.rotate(-.25+sin(t*7)*.18)
  brush(c,'M-8 -9L5 -3M-9 4L3 4M-3 16L6 11',null,'#ffdb81',2.7)
  c.restore()
 }
}
function sky(c,t){
 for(let i=0;i<28;i++){
   const x=495+seed(431+i)*712,y=12+seed(193+i)*210
   if((x-960)**2+(y-165)**2<135**2)continue
   sparkle(c,x,y,2+6.5*seed(i),pow(.5+.5*cos(t*2.2+71*i),5))
 }
 const phase=(t+.15)%6.2
 if(phase<1.5){
  const p=phase/1.5,x=1220-500*p,y=15+228*p
  c.save();c.globalAlpha=sin(p*PI)
  const k=c.createLinearGradient(x,y,x+175,y-80)
  k.addColorStop(0,'#fffbcc');k.addColorStop(.35,'#ffda8f9c');k.addColorStop(1,'#ffce7b00')
  c.fillStyle=k;c.beginPath();c.moveTo(x,y+2);c.lineTo(x+175,y-80);c.lineTo(x,y-2);c.fill()
  glow(c,x,y,18,'255,218,129',.7);sparkle(c,x,y,7,1)
  for(let i=1;i<13;i++)disc(c,x+seed(i)*136,y-seed(i)*62+7*sin(t*4+i*3.7),1.1,'#ffe8ad')
  c.restore()
 }
}
function flock(c,t,left,right,y,period,scale,alpha){
 for(let i=0;i<4;i++){
   let f=(t/period+.12)%1
   const x=left+(right-left)*f-(i%2?25:19)*scale*i
   const beat=sin(t*5.75+i*2.5+sin(t*.6))*.9
   const yy=y+30*cos(f*TAU+1)+(i%2?-1:1)*i*10*scale+sin(t*2+i)*3
   c.save();c.globalAlpha=alpha*clamp(f*10)*clamp((1-f)*8);c.translate(x,yy);c.scale(scale*(1-.1*i),scale*(1-.1*i))
   c.beginPath()
   for(let s of [-1,1]){
    c.moveTo(0,0);c.quadraticCurveTo(s*11,beat*13-6,s*24,beat*16+1);c.quadraticCurveTo(s*10,beat*8-2,0,4)
   }
   c.fillStyle='#00172b';c.fill();disc(c,1,1,3.6,'#00172b',1.85);c.restore()
 }
}
function water(c,t,count,x0,x1,y0,y1,sunny){
 for(let i=1;i<=count;i++){
  const q=seed(i+71),deep=pow(seed(i*11+1),1.35)
  let x=x0+(x1-x0)*q+9*sin(t*1.72+i)
  const y=y0+(y1-y0)*deep+3*cos(t*1.9+q*22+deep*21)
  const energy=.5+.5*sin(t*(2.25+q)+q*31+deep*47)
  const width=(3+seed(i+159)*19)*(1+deep)*(.25+energy)
  const warm=sin(x*.027+deep*2.2)>.12||sunny
  c.save();c.globalAlpha=energy*energy*(.35+.52*deep);c.translate(x,y);c.rotate(.033*sin(i+t))
  c.fillStyle=warm?(i%3?'#ffbf51':'#ffedd0'):(i%2?'#60eadb':'#86e7ee')
  c.beginPath();c.moveTo(-width,0);c.lineTo(width*.26,-.7-deep*1.8);c.lineTo(width,0);c.lineTo(0,1.35+.9*deep);c.fill()
  if(energy>.84&&i%7===0)sparkle(c,2,-1,5+5*deep,(energy-.84)*6)
  c.restore()
 }
}
function ripple(c,t,x,y,r,speed){
 for(let i=0;i<3;i++){
  const a=(t*speed+i/3)%1
  c.beginPath();c.ellipse(x,y,r*(.32+.68*a),r*(.042+.099*a),0,0,PI*1.06)
  c.strokeStyle='rgba(255,222,148,'+(1-a)*.79+')';c.lineWidth=2.8*(1-a)+.45;c.stroke()
 }
}
function antenna(c,x,y,r,t){
 const a=pow(.5+.5*sin(t*4.3),3)
 glow(c,x,y,r*(1.1+a*.35),'255,104,16',.45+a*.55)
 disc(c,x,y,r*.25,'rgba(255,235,150,'+a+')')
 sparkle(c,x,y,r*.57,a)
}
function dock(c,t,fx){
 sky(c,t);flock(c,t,550,1280,182,10,1.13,.96)
 greeting(c,t,fx);face(c,t,fx,907.4,455.5,1.02,-.038,17)
 antenna(c,1127,109,43,t);antenna(c,971,369,32,t+.58)
 const lamps=[[637,425],[666,435],[701,432],[733,430],[764,426],[797,416],[826,401],[863,370],[897,368],[933,362],[986,338]]
 for(const [i,[x,y]] of lamps.entries()){
  const a=pow(.5+.5*cos(t*3.55-i*.72),5)
  glow(c,x,y,16+a*25,'255,177,45',.24+.7*a);sparkle(c,x,y,11,a)
 }
 for(let n=0;n<4;n++){
  let x=[1221,1263,1313,1387][n],y=483+sin(t*2.7+n)*14
  glow(c,x,y,37,'90,255,214',.28+.16*sin(t*2.7+n))
  disc(c,x,y,16,'#c0ffff99',1.3)
 }
 c.save();c.clip(new Path2D('M302 680L630 680L644 748L778 754L817 812L846 790L984 759L1050 786L1420 775L1260 938L325 938Z'))
 water(c,t,255,328,1391,680,947,false);c.restore()
 ripple(c,t,826,760,102,.33);ripple(c,t+1,1053,749,68,.42);ripple(c,t,1245,764,145,.33)
 for(let i=0;i<30;i++){
  const x=590+820*seed(i+5)+35*sin(t*1.23+i),y=338+349*seed(i*3+17)+31*cos(t*1.55+i*6.51)
  if(x>780&&x<994&&y>406&&y<540)continue
  const a=pow(.5+.5*cos(t*2.34+1.6*i),3)
  glow(c,x,y,13,'255,178,62',a*.63);disc(c,x,y,2.3,'rgba(255,238,124,'+a+')')
 }
}
function dawn(c,t,fx){
 flock(c,t,378,1055,193,8.6,1.22,.98)
 glow(c,914,410,226+13*sin(t*1.3),'255,198,85',.3+.11*sin(t*1.6))
 face(c,t,fx,1204.2,318,3.04,-.231,18.7)
 antenna(c,1419,37,87,t);antenna(c,1498,636,87,t-.3)
 c.save();c.clip(new Path2D('M270 463L828 430L1035 424L900 512L814 505L724 683L370 745Z'))
 water(c,t,112,418,989,435,694,true);c.restore()
 // Each droplet follows a separate ballistic arc from the bow.
 for(let n=0;n<182;n++){
  const ahead=seed(n+62),outside=n%5===0?1:-1,u=(t*(.66+seed(n+202)*.46)+ahead*27)%1
  const x=(outside>0?1512:993)+outside*(76*seed(n+5)+(160+307*seed(n+26))*u)
  const y=879-60*ahead-(outside<0?80:0)*u-(110+223*seed(n+43))*4*u*(1-u)*.44
  if(x>818&&x<1210&&y<750)continue
  disc(c,x,y,1+3.1*ahead,'rgba(255,241,199,'+clamp(1.3-u*1.4)+')',1+4.5*ahead)
 }
 const k=1+.11*pow(.5+.5*sin(t*4.65),4)
 c.save();c.translate(926,619);c.rotate(.19);c.scale(k,k)
 brush(c,'M0 26C-9 19 -41 -1 -28 -16Q-16 -31 -1 -15Q15 -32 27 -16C39 1 10 19 0 26','#ff6f19',ink,3.5)
 brush(c,'M-24 -8Q-24 -17 -16 -17',null,'#ffe7af',4);c.restore()
}
function day(c,t,fx,small){
 if(small){
  face(c,t,fx,459,242,2.27,-.16,16.1)
  antenna(c,580,34,55,t)
  flock(c,t,12,357,112,8,.7,.9)
  water(c,t,60,365,950,607,646,false);ripple(c,t,496,605,91,.41)
  sparkle(c,357,385,50,pow(.5+.5*sin(t*3.6),3),'#fff5b4')
 }else{
  face(c,t,fx,663.2,146,1.35,-.18,16.75)
  antenna(c,737.5,20,28,t)
  flock(c,t,415,616,88,9,.43,.91)
  water(c,t,98,40,935,369,395,false);ripple(c,t,628,364,52,.42)
  sparkle(c,601,234,29,pow(.5+.5*sin(t*3.6),3),'#fff5b4')
 }
}
window.coastalArt={dock,dawn,day,glow,sparkle}
})()
