;(() => {
  'use strict'
  const {sin,cos,PI,abs,min,max,floor} = Math, tau = 2*PI
  const night='#082039', honey='#ffd466', ivory='#ffface'
  const clamp = x=>min(1,max(0,x))
  const curve = x=>clamp(x)**2*(3-2*clamp(x))
  function path(g,d,fill,stroke,w=1){
    const p=new Path2D(d)
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
  }
  function dot(g,x,y,r,color){
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill()
  }
  function halo(g,x,y,r,color){
    const fill=g.createRadialGradient(x,y,0,x,y,r)
    fill.addColorStop(0,color);fill.addColorStop(1,color.slice(0,7)+'00')
    g.fillStyle=fill;g.fillRect(x-r,y-r,2*r,2*r)
  }
  function ripple(g,x,y,t,scale){
    g.save();g.translate(x,y);g.scale(scale,scale)
    for(let n=0;n<13;n++){
      const phase=n*2.57+t*(1.75+n%3*.23), pulse=.5+.5*sin(phase)
      g.beginPath()
      g.ellipse(sin(phase*.83)*8+cos(n*7.7)*9,1.6+n*2.05+sin(phase)*1.2,
        2+pulse*(6+n*.38),.36+.53*pulse,0,0,tau)
      g.fillStyle=n%4===2?'#54edffa1':pulse>.44?'#fffccadc':'#fff2ae6e';g.fill()
    }
    g.restore()
  }
  function twinkle(g,x,y,r){
    halo(g,x,y,r*2.25,'#ffb02f88')
    g.save();g.translate(x,y);g.scale(r,r)
    path(g,'M0 -1 Q.06 -.08 .81 0 Q.07 .06 0 1 Q-.06 .06 -.81 0 Q-.06 -.08 0 -1',ivory)
    g.restore()
  }
  // The existing printed steam ends at the sill. Preserve its fine tip and the rim,
  // and redraw just the narrow middle section over the wood panel.
  let timber
  function steam(g,t,fx){
    if(!timber){
      timber=document.createElement('canvas');timber.width=90;timber.height=138
      const c=timber.getContext('2d')
      c.scale(2,2);c.translate(-972,-247)
      const paint=c.createLinearGradient(0,250,0,315)
      ;[[0,'#2b3038'],[.19,'#272d37'],[.207,'#061c33'],[.286,'#071c32'],[.31,'#172739'],[1,'#1e2c39']].forEach(([v,s])=>paint.addColorStop(v,s))
      const mask=new Path2D('M995 248 L1002 248 C990 258 980 267 1005 274 C1021 280 1022 301 998 305 Q986 307 986 314 L975 314 C969 300 989 296 993 292 Q1002 283 985 280 C968 275 972 258 995 248')
      c.clip(mask);c.fillStyle=paint;c.fillRect(972,247,45,69)
      for(let j=0;j<47;j++){
        c.fillStyle=j%4===0?'#060f1d28':'#94734717'
        c.fillRect(972+j,268+cos(j*3.7)*1.4, .3+sin(j*8)**2,48)
      }
      c.fillStyle='#020f2026'
      for(let j=0;j<16;j++)c.fillRect(972+(j*13)%40,248+j*.95,12,.52)
    }
    g.drawImage(timber,972,247,45,69)
    const near=fx.active?clamp(1-Math.hypot(fx.x-985,fx.y-288)/125):0
    const points=[]
    for(let n=0;n<=55;n++){
      const u=n/55, f=sin(PI*u), angle=8.2*u-1.94*t
      const x=981.2+16.6*u+f*(10.8*sin(7.1*u-.89)+5.8*sin(angle)+3*sin(4.5*u-t*.72)+near*7)
      points.push([x,317-69*u,u,f,angle])
    }
    function ribbon(offset,spread,phase,fill){
      g.beginPath()
      for(let b=0;b<2;b++)for(let k=0;k<=55;k++){
        const [x,y,u,f,a]=points[b?55-k:k]
        const mid=x+offset*(1-u)+f*(offset*1.24+3.4*sin(a+phase))
        const r=spread*(1-.86*u)*(.84+.5*sin(a+phase)**2)
        g.lineTo(mid+(b?-r:r),y)
      }
      g.closePath();g.fillStyle=fill;g.fill()
    }
    ribbon(0,4.4,0,'#ffb74866')
    ribbon(.9,3.1,0,'#ffda7e')
    ribbon(-4.2,1.16,2,'#ffeaaa')
    ribbon(3.8,1.2,4.6,'#ffca59')
    ribbon(.8,.85,1.1,'#fff3c3')
    for(let n=0;n<3;n++){
      const u=(t*.32+n/3)%1, y=260-53*u
      g.beginPath();g.moveTo(993,255)
      g.bezierCurveTo(1014+8*sin(t+n),235,969+18*u,248,996+13*cos(t+n),y)
      g.strokeStyle='rgba(255,239,173,'+(.32*sin(PI*u)**2)+')'
      g.lineWidth=.9;g.stroke()
    }
    halo(g,981,315,17,'#ffce7540')
  }
  // The bevels follow each row's perspective. The last key in a phrase is the space bar.
  const caps=[
    [1078,1101,1120,1141,1161,1183,1205,1225,1247,1267,1289,1312,1338].map((x,i)=>[x,340+i*.12,i===1?13:15]),
    [1066,1089,1110,1130,1151,1172,1193,1215,1238,1260,1281,1304,1332].map((x,i)=>[x,352.8+i*.13,i===0||i===12?21:15]),
    [1084,1104,1125,1146,1168,1190,1212,1234,1256,1280,1303].map((x,i)=>[x,365.5+i*.12,15]),
    [[1160,382.4,152],[1258,380,19],[1288,381,18],[1315,381,20],[1040,376,18],[1335,367.5,30]]
  ]
  const phrase=[[0,1,4],[.19,0,7],[.33,2,2],[.48,1,9],[.66,3,0],[1.12,2,6],[1.34,0,10],[1.61,1,2],[2,3,0],[2.45,1,11],[2.65,0,6],[2.83,2,4],[3.05,1,6],[3.26,2,8],[3.53,3,5],[4.76,0,2],[4.95,1,3],[5.31,2,6],[5.47,1,9],[5.65,3,0],[6.17,1,10],[6.38,2,7],[6.64,0,6],[6.82,1,2],[7.07,3,5]]
  function key(g,cap,k){
    const [x,y,w]=cap
    g.save();g.translate(x,y);g.globalAlpha*=k
    if(w<50)halo(g,0,0,24,'#ff8f08de')
    g.transform(1,0,-.82,1,0,k*2.25)
    g.fillStyle='#6a2c15';g.fillRect(-w*.5,-4.5,w,6)
    g.fillStyle='#ff9e20';g.fillRect(-w*.5,-2.7,w,7)
    g.fillStyle='#fffeda';g.fillRect(-w*.5,-2.7,w,4.8)
    g.fillStyle='#ffffff';g.fillRect(-w*.4,-2,w*.75,1.5)
    g.restore()
    if(w<45&&k>.3)twinkle(g,x+2,y-4-(1-k)*8,7.5*k)
  }
  function type(g,t,fx){
    const u=t%8.5
    for(const [s,r,c] of phrase){
      const d=u-s
      if(d>=0&&d<.36)key(g,caps[r][c],curve(d/.054)*(1-curve((d-.05)/.31)))
    }
    if(fx.active&&fx.y>325&&fx.y<408)for(const row of caps)for(const c of row){
      if(abs(c[1]-fx.y)<6&&abs(c[0]-fx.x)<c[2]*.54)key(g,c,1)
    }
  }
  window.drawDesk=(g,t,fx={})=>{
    g.save()
    ripple(g,1051,216,t,1.06)
    steam(g,t,fx);type(g,t,fx)
    halo(g,1052,65,53,'#ffe8a12e')
    for(let i=0;i<11;i++){
      const x=785+((i*127)%286)+11*cos(t*.47+i*2.73),y=106+(i*47)%159+13*sin(t*.82+i)
      const r=max(0,sin(t*1.32+2.51*i))**3
      if(r>.08)twinkle(g,x,y,5.4*r)
    }
    const led=curve(sin(3.3*t)*.79+.5)
    halo(g,1348,322,13,'#ff690077')
    g.fillStyle='rgba(255,227,130,'+(.17+.74*led)+')';g.fillRect(1343,320,8,3)
    g.restore()
  }

  // Sample the chart once by distance so the little boat rounds the shoals at a steady speed.
  const channel=document.createElementNS('http://www.w3.org/2000/svg','path')
  channel.setAttribute('d','M1010 252 C1087 256 936 294 957 319 C982 347 1011 302 1066 300 S1207 289 1219 324 C1234 365 1151 325 1106 346 Q1087 352 1077 364')
  const distance=channel.getTotalLength()
  const chart=Array.from({length:Math.ceil(distance)+1},(_,i)=>channel.getPointAtLength(i))
  const point=s=>chart[Math.round(min(distance,max(0,s)))]
  function buoy(g,x,y,v,t){
    g.save()
    g.translate(x,y);g.scale(1,.71)
    for(let i=0;i<2;i++){
      const wave=(t*.67+i*.5)%1
      g.beginPath();g.arc(0,0,6+wave*15,0,tau)
      g.strokeStyle='rgba(255,247,183,'+(1-wave)*v+')';g.lineWidth=1.9;g.stroke()
    }
    dot(g,0,0,6,night);dot(g,0,0,4.4,v>.1?honey:'#a2eacb');dot(g,0,0,2,'#cb461f')
    g.restore()
  }
  function sloop(g,x,y,dir,t){
    g.save();g.translate(x,y+1.4*sin(t*4.5));g.scale(dir,1);g.rotate(.065*sin(t*3.5))
    g.lineJoin='round';g.lineCap='round'
    g.fillStyle='#05455bac';g.beginPath();g.ellipse(0,3,16,3.7,0,0,tau);g.fill()
    path(g,'M-12 -3 L14 -5 L8 2 Q1 4 -8 2 Z','#ce4223',night,1.9)
    path(g,'M-11 -2 L11 -4 L8 -1 L-9 0Z',honey)
    path(g,'M0 -4 L0 -24',null,night,2)
    path(g,'M-2 -22 Q-10 -15 -12 -6 L-2 -7 Z','#ffe7a0',night,1.35)
    path(g,'M1 -20 Q8 -15 11 -8 L1 -7 Z','#fffce1',night,1.35)
    path(g,'M-3 -16 L-9 -7 L-5 -8 Z','#ffbd44')
    path(g,'M0 -24 Q-3 '+(-25+sin(10*t))+' -9 -23 L-1 -20Z','#f94817',night,1)
    path(g,'M-16 2 Q-8 5 -2 4 M4 3 L12 1 M-21 4 L-16 5',null,'#fff8d5',1.3)
    g.restore()
  }
  function route(g,t,age){
    const u=(max(0,age)+.74)%11.85
    const s=distance*clamp((u-.1)/9.35)
    const sailing=min(s,distance-35)
    const boat=point(sailing), ahead=point(sailing+4), behind=point(sailing-4)
    const direction=ahead.x>=behind.x?1:-1
    const passed=curve((s-distance*.62)/(distance*.1))
    g.save();g.lineCap='round';g.lineJoin='round'
    g.globalAlpha*=curve(u/.42)*(1-curve((u-10.9)/.93))
    // A faint pencilled line anticipates the orange and gold track.
    g.beginPath();g.moveTo(chart[0].x,chart[0].y)
    for(let j=1;j<chart.length;j++)g.lineTo(chart[j].x,chart[j].y)
    g.setLineDash([1,7]);g.strokeStyle='#08335374';g.lineWidth=2.4;g.stroke()
    g.beginPath();g.moveTo(chart[0].x,chart[0].y)
    for(let n=1;n<s;n++)g.lineTo(chart[n].x,chart[n].y)
    g.setLineDash([7.7,6])
    g.lineWidth=5.15;g.strokeStyle=night;g.stroke()
    g.lineWidth=2.95;g.strokeStyle='#ffbf45';g.stroke()
    g.setLineDash([])
    buoy(g,1010,252,1,t)
    buoy(g,1219,324,.39+.6*passed,t+.7)
    if(u>8.3)buoy(g,1077,364,curve((u-8.3)/1.1),t)
    for(let j=0;j<14;j++){
      const d=(j*7.3+t*28)%52+3
      if(d>sailing||u>8.7+d/30)continue
      const pos=point(sailing-d),sign=(j%2)*2-1
      dot(g,pos.x+sin(j*3.6)*2,pos.y+sign*(2+d*.09),1.42-d*.019,ivory)
    }
    const facing=.56+.44*curve(abs(ahead.x-behind.x)*.17)
    sloop(g,boat.x,boat.y,direction*facing,t)
    if(u>9.33)twinkle(g,1084,321,8*(.5+.4*sin(6*t)))
    g.restore()
  }
  function beacon(g,t){
    const beam=.5+.5*sin(t*.95)
    g.save();g.beginPath()
    g.rect(1512,76,85,72);g.rect(1609,74,87,72);g.rect(1710,73,35,63);g.clip()
    const light=g.createLinearGradient(1655,109,1516,112)
    light.addColorStop(0,'#fff8bfb3');light.addColorStop(.5,'#ffe4a72e');light.addColorStop(1,'#ffdaa000')
    g.globalAlpha*=.3+.7*beam;g.fillStyle=light
    g.beginPath();g.moveTo(1655,109);g.lineTo(1512,65+42*beam);g.lineTo(1512,94+42*beam);g.fill()
    g.restore()
    halo(g,1655,109,7+22*beam,'#ffad4a74')
    twinkle(g,1655,109,3+4*beam)
    ripple(g,1657,149,t+.72,1.15)
  }
  window.drawMap=(g,t,fx={})=>{
    g.save()
    route(g,t,Number.isFinite(fx.age)?fx.age:t)
    beacon(g,t)
    const level=.58+.42*sin(t*2.71)
    halo(g,1250,160,29+11*level,'#ff91003e')
    for(const [x,y,r,w] of [[1250,176,24,3.3],[917,148,21,1.8],[717,177,14,2.7]]){
      const a=.57*sin(w*t)+.17*sin(w*3.7*t+.5)
      g.strokeStyle='#372018';g.lineWidth=1.45
      g.beginPath();g.moveTo(x,y);g.lineTo(x+r*sin(a),y-r*cos(a));g.stroke()
      dot(g,x,y,1.85,night)
    }
    for(const [x,y,phase] of [[889,92,1],[847,188,2],[996,139,3],[1236,192,4],[1178,191,5],[918,182,8]]){
      const f=clamp((sin(t*2.44+phase*4.6)+.4)*1.24)
      if(f>.02){
        halo(g,x,y,12*f,'#ff7700b9');dot(g,x,y,2.1*f,ivory)
      }
    }
    g.restore()
  }
})()
