;(() => {
  'use strict'
  const pi = Math.PI, tau = 2*pi, {cos,sin,sqrt} = Math
  const reels = [
    {x:1032.75,y:201.0,w:119.8,h:144.1,k:-9.4,ax:1023.0,ay:197.4,hub:12.6,phase:.286,rate:1.54},
    {x:1289.1,y:80.2,w:91.5,h:99.3,k:-8.7,ax:1281.3,ay:77.0,hub:9.1,phase:.55,rate:1.87,back:true}
  ]
  function noise(seed) {
    return () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296)
  }
  const rand = noise(221)
  const dust = Array.from({length:112},()=>[rand(),rand(),rand(),rand()])
  const scars = Array.from({length:96},()=>[rand()*tau,.3+rand()*.63,.25+rand()**4*1.15])
  function grad(ctx,x,y,u,v,colors) {
    const p=ctx.createLinearGradient(x,y,u,v)
    colors.forEach(([stop,col])=>p.addColorStop(stop,col))
    return p
  }
  function dot(g,x,y,r,color) {
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
  }
  function light(g,x,y,r,c) {
    const p=g.createRadialGradient(x,y,0,x,y,r)
    p.addColorStop(0,c);p.addColorStop(1,'rgba(255,137,45,0)')
    g.fillStyle=p;g.fillRect(x-r,y-r,r*2,r*2)
  }
  // Project a unit circle onto the rim conic. The visible axle lies closer
  // to the near edge than the ellipse center, so a simple skew would wobble.
  function prepare(r) {
    const {x,y,w,h,k,ax,ay,back}=r
    const v=(ay-y)/h,u=(ax-x-k*v)/w,s=sqrt(1-u*u-v*v)
    r.project=(a,b)=>{
      const d=u*a+v*b, m=1+d/(1+s), depth=1/(1+d)
      const ny=(s*b+m*v)*depth
      return [x+w*(s*a+m*u)*depth+k*ny,y+h*ny]
    }
    const radius=Math.ceil(h+4),n=radius*2
    r.box=[x-radius,y-radius,n,n]
    const layer=()=>{
      const el=document.createElement('canvas')
      el.width=el.height=n*2
      const c=el.getContext('2d')
      c.setTransform(2,0,0,2,2*(radius-x),2*(radius-y));return c
    }
    // Fine hand-printed pits and half tones stay in the light field as the
    // moving metal catches it. Deeper scratches rotate with each flange.
    const a=layer(),z=noise(8837)
    a.fillStyle=grad(a,x-w,y+.2*h,x+w,y-.2*h,[
      [0,'#ad390d'],[.14,'#dc4a08'],[.36,'#fc6407'],[.62,'#ff7908'],
      [.79,'#ff8d11'],[.9,'#ffb23b'],[1,'#ed6108']
    ])
    a.fillRect(...r.box)
    a.save();a.translate(ax,ay);a.rotate(back?-.22:-.65)
    a.fillStyle=grad(a,0,-h*.35,0,h*.28,[[0,'#ffe49200'],[.35,back?'#ffe9b9ea':'#ffd16d66'],[.62,back?'#ffeec2c0':'#ffce6a55'],[1,'#ffd87000']])
    a.beginPath();a.moveTo(0,0);a.lineTo(w*1.6,-h*.5);a.lineTo(w*1.6,h*.35);a.fill();a.restore()
    for(let i=0;i<4100;i++) {
      const dx=z()*2-1,dy=z()*2-1
      if(dx*dx+dy*dy>1.09||z()>.32+.55*Math.abs(dx))continue
      dot(a,x+dx*w,y+dy*h,z()*.74+.12,z()<.56?'#601a0940':'#fff4a54d')
    }
    for(let j=-40;j<=40;j++)for(let i=-40;i<=40;i++){
      const X=i*3.3+(j%2)*1.65,Y=j*3.3
      const q=(X/w)**2+(Y/h)**2
      if(q>.96||q<.5)continue
      const amount=Math.max(0,1-Math.abs(Y+(back?.26:.68)*X)/42)
      if(amount>.03)dot(a,x+X,y+Y,amount*(.5+z()*.66),X<0?'#72180794':'#fff4acda')
    }
    r.metal=a.canvas
    const c=layer()
    c.fillStyle=grad(c,x-w,y,x+w,y,[[0,'#225c71'],[.24,'#0b2336'],[.63,'#06182a'],[1,'#291914']])
    c.fillRect(...r.box)
    c.save();c.translate(ax+9,ay-.8);c.transform(w*.97,0,k,h*.99,0,0)
    c.fillStyle='#081225';c.beginPath();c.arc(0,0,.771,0,tau);c.fill()
    for(let i=0;i<42;i++){
      let radius=.18+i*.0141
      c.strokeStyle=i%3===0?'#81553d':'#533b34'
      c.lineWidth=.007;c.beginPath();c.arc(0,0,radius,0,tau);c.stroke()
      for (const angle of [-.78,-.08,1.43,2.83,3.52]){
        const st=angle+z()*.21-.22
        c.lineWidth=z()*.011+.002
        c.strokeStyle=angle===3.52?'#92e3e7c8':z()<.34?'#ffcd8ec9':'#b880507b'
        c.beginPath();c.arc(0,0,radius,st,st+.04+z()*.38);c.stroke()
      }
    }
    c.lineWidth=.012;c.strokeStyle='#030a19';c.beginPath();c.arc(0,0,.773,0,tau);c.stroke()
    c.lineWidth=.009;c.strokeStyle='#b0ecf6';c.beginPath();c.arc(0,0,.78,2.55,4.95);c.stroke()
    c.restore();r.film=c.canvas
    r.clip=new Path2D()
    r.clip.moveTo(x+w*.962,y)
    for(let i=1;i<128;i++)r.clip.lineTo(x+.962*(w*cos(i*tau/128)+k*sin(i*tau/128)),y+.962*h*sin(i*tau/128))
    r.clip.closePath()
    r.clip.moveTo(ax+r.hub,ay);r.clip.ellipse(ax,ay,r.hub,r.hub*1.11,0,0,tau)
  }
  function paintReel(g,r,t) {
    if(!r.metal)prepare(r)
    const {x,y,ax,ay,w,h,project,back}=r
    const angle=r.phase+r.rate*t
    g.save()
    if(back) {
      // Preserve the fixed bracket crossing in front of the supply spool.
      g.clip(new Path2D('M1160 -60H1410V194L1321 175 1307 160 1298 156 1293 154 1300 111 1305 105 1303 96 1295 92 1285 91 1254 94 1248 99 1248 108 1243 111 1227 146 1220 148 1217 156 1160 158Z'))
    }
    g.clip(r.clip,'evenodd');g.drawImage(r.film,...r.box)
    g.save();g.translate(ax+9,ay-.8);g.transform(w*.97,0,r.k,h*.99,0,0)
    g.lineWidth=.009
    for(let i=0;i<14;i++){
      const start=angle+.013*i+(i%3)*2.09
      g.strokeStyle=i%2?'#ffbe776e':'#93e4ea6b'
      g.beginPath();g.arc(0,0,.418+i*.026,start,start+.17);g.stroke()
    }
    g.restore()
    const gaps=new Path2D(),face=new Path2D()
    face.rect(...r.box)
    for(let i=0;i<6;i++) {
      const theta=angle+i*pi/3,a=cos(theta),b=sin(theta)
      const p=(u,v)=>project(a*u-b*v,b*u+a*v)
      gaps.moveTo(...p(.306,-.046))
      gaps.bezierCurveTo(...p(.307,-.113),...p(.329,-.144),...p(.407,-.168))
      gaps.lineTo(...p(.665,-.251))
      gaps.bezierCurveTo(...p(.79,-.289),...p(.842,-.234),...p(.86,-.15))
      gaps.bezierCurveTo(...p(.882,-.05),...p(.882,.062),...p(.86,.15))
      gaps.bezierCurveTo(...p(.842,.234),...p(.79,.289),...p(.665,.251))
      gaps.lineTo(...p(.407,.168))
      gaps.bezierCurveTo(...p(.329,.144),...p(.307,.113),...p(.306,.046))
      gaps.closePath()
      const [u,v]=p(.21,0)
      const rad=w*(i%3===0?.044:.054)
      gaps.moveTo(u+rad,v);gaps.ellipse(u,v,rad,rad*1.18,-.05,0,tau);gaps.closePath()
    }
    face.addPath(gaps)
    g.save()
    g.translate(back?3:4,back?2.4:3.2)
    g.fillStyle='#040d1ddf';g.fill(face,'evenodd')
    g.restore()
    g.save();g.clip(face,'evenodd');g.drawImage(r.metal,...r.box)
    g.strokeStyle='#842906ae';g.lineWidth=1
    g.beginPath();g.ellipse(ax,ay,w*.277,h*.277,.14,0,tau);g.stroke()
    g.strokeStyle='#ffdd86c9';g.beginPath();g.ellipse(ax,ay+1.15,w*.277,h*.277,.14,.03,pi);g.stroke()
    for(let i=0;i<scars.length;i++){
      const [a,d,size]=scars[i],c=cos(a+angle),s=sin(a+angle)
      const [u,v]=project(d*c,d*s)
      if(i%9===0){
        g.strokeStyle='#5a1d0ac0';g.lineWidth=.75;g.beginPath();g.moveTo(u,v);g.lineTo(...project((d-.057)*c,(d-.057)*s));g.stroke()
      }
      dot(g,u,v,size,i%4?'#391807ba':'#ffffbccc')
    }
    g.restore()
    g.lineWidth=back?1.75:2.4;g.strokeStyle='#461407';g.stroke(gaps)
    g.lineWidth=back?.96:1.16;g.strokeStyle='#ffe792';g.translate(-.69,1.13);g.stroke(gaps)
    g.restore()
  }
  function beam(g,t,fx) {
    g.save()
    const pulse=.93+.03*sin(39*t)+.04*cos(74*t)
    const close=fx&&fx.active&&Math.hypot(fx.x-1435,fx.y-225)<200
    const strength=close?1.18:1
    g.globalCompositeOperation='lighter'
    const alpha=g.globalAlpha
    g.globalAlpha=alpha*.7*pulse*strength
    light(g,1437,224,48,'#ffe4a665')
    g.save();g.translate(1436,224);g.scale(.64,1.3)
    light(g,0,0,26,'#fffbd9ff');g.restore()
    for(let i=0;i<5;i++)light(g,1211,213.5+15.1*i,23,'#ff791657')
    light(g,1568,75,52,'#ff912a43')
    g.save()
    g.beginPath();g.moveTo(1432,212);g.lineTo(1775,11);g.lineTo(1775,280);g.lineTo(1432,240);g.closePath();g.clip()
    const shaft=grad(g,1432,0,1775,0,[[0,'#fffad400'],[.08,'#fff8c9'],[.48,'#ffeb9d'],[1,'#ffca6054']])
    for(let i=0;i<7;i++) {
      const y=51+i*32+20*sin(t*(.7+.08*i)+i)
      g.globalAlpha=alpha*pulse*(.053+.023*cos(t*2+i))*strength
      g.beginPath();g.moveTo(1432,213);g.lineTo(1775,y-27);g.lineTo(1775,y+9+14*sin(.7*t+i));g.lineTo(1432,236)
      g.fillStyle=shaft;g.fill()
    }
    for(const [a,b,c,d] of dust){
      const q=(b+t*(.036+.052*d))%1
      const x=1440+338*a+7*sin(t*.72+6*b),y=240-(.59*a*338+24)*q+.10*a*338+6*sin(t*.9+5*a)
      const sparkle=Math.max(0,sin(1.7*t+20*c))**10
      g.globalAlpha=alpha*Math.min(1,Math.min(q,1-q)*8)*(.34+.56*d)*pulse
      if(c<.18)light(g,x,y,6,'#ffb04483')
      dot(g,x,y,.46+d*.9+.7*sparkle,'#fff5c2')
      if(sparkle>.25&&c>.76){
        g.fillStyle='#ffe384';g.fillRect(x-4*sparkle,y-.35,8*sparkle,.7);g.fillRect(x-.34,y-3*sparkle,.68,6*sparkle)
      }
    }
    g.restore()
    // Backlit wisps at the mug, projected from the simmering surface.
    g.lineCap='round'
    for(let i=0;i<4;i++){
      const u=(t*.25+i*.25)%1,phase=t*.96+i*1.37
      g.globalAlpha=alpha*.33*sin(pi*u)**1.3
      const x0=1504+7*sin(phase*.55),y0=321-u*79
      const wind=9*sin(phase-u*5)
      g.beginPath();g.moveTo(x0+wind,y0)
      g.bezierCurveTo(x0-18+wind,y0-12,x0+24-wind,y0-19,x0+7+wind,y0-35)
      g.lineWidth=1.1+u*2.8;g.strokeStyle='#ffe2bb';g.stroke()
    }
    g.restore()
  }
  window.drawFilm=(g,t,fx)=>{
    for(const reel of reels)paintReel(g,reel,t)
    beam(g,t,fx)
  }
})()
