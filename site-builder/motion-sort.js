;(() => {
  'use strict'
  const tau = 2 * Math.PI, sin = Math.sin, cos = Math.cos
  const clamp = n => Math.min(1, Math.max(0, n))
  function ease(n) { n = clamp(n); return n*n*(3-2*n) }
  const paths = new Map()
  function path(d) {
    if (!paths.has(d)) paths.set(d, new Path2D(d))
    return paths.get(d)
  }
  function shape(g,d,paint,ink,w=1){
    const p = typeof d === 'string' ? path(d) : d
    if(paint){g.fillStyle=paint;g.fill(p)}
    if(ink){g.strokeStyle=ink;g.lineWidth=w;g.stroke(p)}
  }
  function oval(g,x,y,rx,ry,color,stroke,w=1){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau)
    g.fillStyle=color;g.fill()
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
  }
  function line(g,x,y,u,v,color,w){
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=w;g.stroke()
  }
  function gradient(g,x,y,u,v,stops){
    const grad=g.createLinearGradient(x,y,u,v)
    for(let i=0;i<stops.length;++i)grad.addColorStop(i/(stops.length-1),stops[i])
    return grad
  }
  function glow(g,x,y,r,power){
    if(power<.01)return
    const a=g.globalAlpha
    g.globalAlpha=a*clamp(power)
    const light=g.createRadialGradient(x,y,0,x,y,r)
    light.addColorStop(0,'#fff6b6')
    light.addColorStop(.18,'#ffce4bdd')
    light.addColorStop(.46,'#ff891482')
    light.addColorStop(1,'#ff640000')
    g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2)
    g.globalAlpha=a
  }

  // Brass train. Cut each wheel from a ring, then put spokes and a fixed bearing over it.
  function gearBlank(teeth){
    const wheel=new Path2D(),pitch=tau/teeth
    const rim=1-2.12/teeth
    for(let i=0;i<teeth;i++) {
      for(const [f,r] of [[0,rim],[.19,rim],[.29,.991],[.34,1],[.60,1],[.66,.991],[.76,rim]]){
        const theta=(i+f)*pitch
        wheel.lineTo(cos(theta)*r,sin(theta)*r)
      }
    }
    wheel.closePath()
    wheel.moveTo(.737,0);wheel.arc(0,0,.737,0,-tau,true)
    const spokes=new Path2D()
    for(let i=0;i<6;i++){
      const a=i*tau/6,x=cos(a),y=sin(a)
      const spoke=new Path2D('M.13 -.076 Q.56 -.033 .76 -.113 L.76 .113 Q.54 .046 .13 .076Z')
      spokes.addPath(spoke,{a:x,b:y,c:-y,d:x})
    }
    return [wheel,spokes]
  }
  const blanks=[32,14,12].map(gearBlank)
  // Opposing teeth share a pitch point in the foreshortened plane of the machine.
  const meshed=(x,y,count)=>{
    const theta=Math.atan2(y-261,(x-711)*54/43)
    return (theta*(32+count)-.46*tau)/count
  }
  const above=meshed(721,187,14),below=meshed(659,291,12)
  function gear(g,k,x,y,rx,ry,a){
    const [wheel,spokes]=blanks[k]
    g.save();g.translate(x,y);g.scale(rx,ry)
    oval(g,0,0,1.05,1.05,'#031c33')
    const brass=gradient(g,-.9,-1,.8,.65,k
      ? ['#d1974d','#83532c','#a57038','#624125']
      : ['#ffe193','#b0732b','#e29530','#8a4b24','#ca812a'])
    g.save();g.rotate(a)
    shape(g,spokes,brass,'#0a1627',.021)
    shape(g,wheel,brass,'#211b21',.018)
    g.beginPath();g.arc(0,0,.876,0,tau);g.lineWidth=.016;g.strokeStyle='#ffd87688';g.stroke()
    if(!k){
      for(let i=0;i<6;i++){
        g.rotate(tau/6)
        line(g,.37,-.034,.738,-.075,'#ffdc7e',.014)
        line(g,.44,.025,.65,.05,'#633221',.011)
        oval(g,.806,0,.017,.015,'#593221')
      }
    }
    g.restore()
    oval(g,0,0,.296,.296,brass,'#011426',.046)
    oval(g,0,0,.187,.187,'#77411d','#f6b750',.021)
    oval(g,0,-.006,.106,.12,'#ce8940','#301d19',.028)
    oval(g,-.03,-.062,.046,.04,'#fff3c8')
    g.restore()
  }
  function machinery(g,d){
    g.save()
    g.clip(path('M636 310L635 262 677 207 686 157 726 157Q739 158 739 171L740 300Q739 313 730 313Z'))
    gear(g,0,711,261,43,54,d/52)
    gear(g,1,721,187,18.6,23.4,above-d/52*32/14)
    gear(g,2,659,291,16.2,20.3,below-d/52*32/12)
    g.restore()
    // Paper feed cylinders have opposite surface velocities at the nip.
    for(let k=0;k<2;k++){
      g.save()
      g.clip(path(k
        ?'M816 264Q846 285 824 317L855 315Q870 291 847 262ZM928 257Q948 275 945 294L951 294Q956 271 940 257Z'
        :'M812 192Q845 213 827 250L932 244Q957 226 936 190Z'))
      const yc=k?289:219
      for(let j=0;j<10;j++){
        const phase=j*tau/10+(k?-1:1)*d/30
        const view=cos(phase)
        if(view<0)continue
        const y=yc+sin(phase)*30
        line(g,814,y,953,y-4,j%3?'#65160958':'#ffdf7b9c',1.45*view)
      }
      g.restore()
    }
    // Moving brass slats appear only in the gaps below the three stationary letters.
    g.save()
    g.clip(path('M841 322L923 309L933 309L928 321L1026 332L1050 314L1090 315L1070 338L1167 347L1194 327L1216 327L1198 348L1302 360L1324 345L1344 346L1302 365Z'))
    for(let i=0;i<30;i++){
      const x=829+i*16+d%16,y=323+(x-841)*.091
      line(g,x,y,x+61,y-18,'#522b1dbd',2.9)
      line(g,x+2,y+1,x+63,y-17,'#ffebaa',1.8)
    }
    g.restore()
    for(const [x,y,rx,ry] of [[803,352,18,22],[874.8,358.5,17.7,21],[976,369,19.1,21.6],[1106.4,383,20.1,22.4],[1243.3,398.6,21.6,24.5]]){
      g.save();g.translate(x,y);g.scale(rx,ry)
      const band=gradient(g,-.1,-1,.4,1,x<810?['#ebaf40','#b06b24','#8a5019']:['#ff8a11','#de4f0d','#b8340a'])
      oval(g,0,0,.965,.965,band,'#fcac48',.038)
      g.save();g.rotate(d/ry)
      for(let j=0;j<6;j++){
        g.rotate(tau/6)
        line(g,.12,-.836,.25,-.818,'#5a25124f',.026)
        line(g,.16,-.779,.22,-.736,'#ffe88b5e',.023)
        line(g,-.31,-.605,-.29,-.576,'#5218076e',.028)
        oval(g,0,-.78,.067,.066,'#802510')
        oval(g,-.007,-.751,.042,.025,'#dca15a')
      }
      g.beginPath();g.arc(0,0,.788,-1.26,-.84);g.strokeStyle='#ffd774';g.lineWidth=.094;g.stroke()
      g.restore()
      oval(g,0,0,.51,.503,'#101d29','#a93b0b',.03)
      oval(g,-.035,-.04,.343,.356,'#b87024','#ffb946',.048)
      oval(g,-.043,-.04,.19,.23,'#714526','#ca772b',.035)
      line(g,-.09,-.132,.021,.053,'#301f15',.067)
      line(g,-.1,-.25,.04,-.28,'#ffffb0',.06)
      g.restore()
    }
  }

  // A curved strip of continuous stock. These points are the two edges of each row.
  const paper=[
    [899,56,971,60],[911,61,982,64],[919,72,990,74],[922,88,994,90],
    [921,108,992,110],[915,132,985,134],[914,150,983,153],[920,168,989,171],
    [930,180,999,182],[945,186,1013,190],[960,190,1030,194],[976,200,1045,203],
    [985,213,1054,214],[990,230,1059,230],[992,249,1061,248],[992,264,1063,262]
  ]
  const paperRows=[]
  for(let i=0;i<paper.length-1;i++) {
    const a=paper[i],b=paper[i+1]
    const len=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1]))
    for(let j=0;j<len;j++)paperRows.push(a.map((n,k)=>n+(b[k]-n)*j/len))
  }
  function receipt(g,d){
    g.save()
    g.clip(path('M899 56Q926 56 970 59C995 59 997 93 990 117C980 151 977 181 1013 189C1059 189 1059 227 1062 261L993 262C992 231 991 194 946 187C907 181 911 145 919 115Q930 66 899 56Z'))
    const paperTone=g.createLinearGradient(0,55,0,264)
    for(const [p,c] of [[0,'#ffd781'],[.13,'#ffeeb4'],[.35,'#ffb951'],[.58,'#ffdd8a'],[.65,'#fff2bb'],[.77,'#ffdc7b'],[1,'#f9bc55']])paperTone.addColorStop(p,c)
    g.fillStyle=paperTone;g.fillRect(895,54,170,211)
    const first=d%12
    for(let j=0;j<24;j++){
      const n=j*12+first,k=Math.floor(n)
      if(k+1>=paperRows.length)break
      const f=n-k
      const [x,y,u,v]=paperRows[k].map((a,l)=>a+(paperRows[k+1][l]-a)*f)
      const row=(j-Math.floor(d/12)+100000)%8
      const rule=(a,b,c,w)=>line(g,x+a*(u-x),y+a*(v-y),x+b*(u-x),y+b*(v-y),c,w)
      const shade=y<160?'#75462b':'#95703e'
      if(row===1||row===4||row===6){
        rule(.16,.53-row*.022,shade,1.25)
        rule(.68,.82,shade,1.4)
      }else if(row===2){
        rule(.13,.83,'#ae581d',2)
      }else{
        rule(.16,.83-row*.032,'#644633',1.2)
      }
    }
    g.restore()
  }
  function stamp(g,lift,impact){
    // The fist grips a stationary sleeve. The ram and die travel inside it.
    g.save()
    g.clip(path('M1107 260L1151 254L1151 249L1155 248L1155 241L1177 241L1177 248L1180 248L1180 257L1217 261L1217 294L1207 296L1207 302L1115 299L1113 294L1107 290Z'))
    const panel=gradient(g,1105,255,1218,255,['#0b263e','#0a263b','#092235','#051b2f','#0d263a'])
    g.fillStyle=panel;g.fillRect(1105,238,116,67)
    for(const x of [1118,1120,1131,1148,1158,1169,1172,1195,1207,1210]){
      line(g,x,240,x-.8,303,'#000f1f63',1.7)
    }
    g.restore()
    g.save()
    g.clip(path('M1118 301L1206 302L1168 319L1133 320Z'))
    const shade=g.createLinearGradient(1160,300,1160,317)
    shade.addColorStop(0,'#ffdc8d')
    shade.addColorStop(1,'#ffe5a400')
    g.fillStyle=shade
    g.fillRect(1115,300,92,18)
    const fade=g.globalAlpha
    g.globalAlpha=fade*(.66-.019*lift)
    shape(g,'M1112 301L1166 309L1208 302L1208 294L1112 296Z','#542211')
    g.restore()
    const rod=gradient(g,1156,231,1177,231,['#fbe57b','#99390c','#ffba1f','#c37117','#341c10'])
    g.fillStyle=rod;g.fillRect(1157,229,18,28-lift)
    line(g,1156,231,1156,256-lift,'#0c1924',1.6)
    line(g,1176,230,1176,255-lift,'#041623',1.6)
    line(g,1165,232,1165,252-lift,'#ffde71',1.3)
    g.save();g.translate(0,-lift)
    shape(g,'M1116 296L1151 290L1204 294L1208 298L1170 305L1116 300Z','#541e13','#071628',2.3)
    shape(g,'M1117 296L1152 289L1206 295L1169 301Z','#8d3914','#e98b3b',1.2)
    shape(g,'M1130 283L1199 283L1199 295L1169 300L1130 295Z','#0e1c29','#0a0e1d',1.5)
    for(let i=0;i<3;i++) {
      const x=1139+i*23
      line(g,x,288,x,295,'#4e3b22',4)
      line(g,x-1,287,x-1,295,'#d09038',1.5)
    }
    const brass=gradient(g,1113,268,1215,272,['#a24a0b','#be6810','#ad5108','#ed9313','#6f340a','#c68226','#854107'])
    const top=gradient(g,1113,266,1212,263,['#9b641c','#ffbd40','#fff1a9','#e59920','#b0680d'])
    shape(g,'M1113 266L1153 260L1214 264L1214 283L1170 289L1113 285Z',brass,'#071524',2.7)
    shape(g,'M1114 266L1155 260L1213 264L1170 270Z',top,'#ffde8b',1.5)
    shape(g,'M1114 267L1114 284L1170 288L1213 282L1213 265M1170 270L1170 287',null,'#ffcd62',1.3)
    line(g,1172,271,1172,286,'#62300e',1.3)
    line(g,1115,266,1169,270,'#fff6bf',1.2)
    for (const x of [1122,1156,1205]){
      oval(g,x,276+(x===1156?4:0),1.38,1.6,'#51280e')
      oval(g,x-.4,275+(x===1156?4:0),.6,.72,'#ffbf51')
    }
    for(let i=0;i<13;i++){
      const x=1174+i*1.9,y=271+(i%4)
      line(g,x,y,x+.66,y+10-i%3,'#5125235e',.5)
    }
    const collar=gradient(g,1152,260,1177,260,['#703016','#bd7112','#ffbc38','#cd8115','#682d04','#ffdc69','#67320d'])
    oval(g,1165.2,264,16.1,2.55,'#261812ab')
    shape(g,'M1153 251Q1166 248 1177 251L1178 264Q1165 268 1152 264Z',collar,'#04172a',2)
    shape(g,'M1153 263L1154 252L1176 252',null,'#ffe293',1.22)
    g.restore()
    if(impact>.02){
      g.save()
      g.globalAlpha*=impact
      glow(g,1160,301,35,.88)
      for(let i=0;i<2;i++){
        g.save();g.translate(i?1208:1114,295)
        g.scale(i?1:-1,1)
        for(let j=0;j<3;j++){
          const a=Math.PI*(j*.18-.37),x=cos(a),y=sin(a),offset=8+17*(1-impact)
          line(g,offset*x,offset*y,(offset+7)*x,(offset+7)*y,'#ffe29a',1.8)
        }
        g.restore()
      }
      g.restore()
    }
  }
  function visor(g,t,phase,fx,impact){
    const live=fx && fx.active && Number.isFinite(fx.x+fx.y)
    const followX=live?Math.tanh((fx.x-1316)/155)*8:0
    const followY=live?Math.tanh((fx.y-151)/111)*6:0
    const check=ease((phase-.17)/.37)*(1-ease((phase-.77)/.22))
    const look=sin(t*1.12)*1.4-6*check+followX*(1-.56*check)
    const down=4.3*check+followY*(1-.56*check)+sin(t*1.03)*.78
    const blink=(p,at,duration)=>ease(1-Math.abs((p-at)/duration))
    const close=Math.min(1,blink(phase,.685,.044)*1.12+blink(t%6.1,1.1,.113)+blink(t%11.6,3.8,.112))
    const smiling=ease((phase-.711)/.07)*(1-ease((phase-.89)/.085))
    g.save()
    const face=path('M1248 122Q1248 116 1259 114C1285 107 1335 102 1360 103Q1377 103 1379 115C1385 135 1390 160 1389 175Q1389 185 1373 188C1345 195 1292 199 1269 193Q1259 191 1256 177Q1247 146 1248 122Z')
    const faceTone=gradient(g,1328,103,1301,194,['#012037','#042038','#072540','#031e37'])
    shape(g,face,faceTone)
    g.clip(face)
    for(const [x,y,r] of [[1286,154.4,1],[1346.4,149.5,1.05]]){
      g.save()
      g.translate(x+look,y+down)
      g.rotate(-.213)
      g.scale(r,r)
      const h=1.5+20.9*(1-close)*(1-.23*smiling)
      const w=9.9+1.8*close+.9*smiling
      g.save()
      g.scale(1.02, .48+h*.049)
      const light=g.createRadialGradient(0,0,0,0,0,36)
      light.addColorStop(0,'#ff8b27c4');light.addColorStop(.28,'#ff7b259c')
      light.addColorStop(.55,'#f7721d42');light.addColorStop(1,'#e7770c00')
      g.fillStyle=light;g.fillRect(-36,-36,72,72)
      g.restore()
      oval(g,0,0,w+.9,h+1,'#ffb14f9c')
      oval(g,0,0,w,h,impact>.5?'#fff4be':'#ffe59b','#ffdd87',.8)
      g.restore()
    }
    g.beginPath();g.moveTo(1308,181.3);g.bezierCurveTo(1313,187.4+smiling*3,1326.5,188.5+smiling*3,1332.6,179)
    g.lineWidth=3.45;g.strokeStyle='#ffde8c';g.stroke()
    oval(g,1260.8,128.6,.6,.8,'#c6ebf7af')
    g.restore()
  }
  function controls(g,phase,impact,t){
    const part=ease((phase-.02)/.648)*(1-ease((phase-.81)/.17))
    g.save();g.translate(1389,366);g.rotate(.049)
    line(g,0,0,88,0,'#041728',6)
    line(g,0,0,88*part,0,'#ff8023',3.8)
    line(g,0,-.7,88*part,-.7,'#ffdb6c',1.3)
    oval(g,88*part,0,3.2,4.1,'#ffb545','#183143',1.2)
    glow(g,88*part,0,9,.75)
    g.restore()
    const glowPhase=sin(t*1.8)*.5+.5
    glow(g,1443,18,30,.08+.22*glowPhase+impact*.77)
    glow(g,1544,300,48,.14+.5*part+impact*.44)
    glow(g,808,41,50,.1+.18*glowPhase)
    for(let i=0;i<4;i++){
      const x=1414.7+i*30.4
      const a=clamp(4*part-i)
      glow(g,x,299,16,a*.92)
    }
  }
  window.drawSort=(g,t,fx)=>{
    const clock=t/3.38,iter=Math.floor(clock),phase=clock-iter
    const hit=.67
    const impact=phase<hit ? 0 : (1-clamp((phase-hit)/.133))**2
    const lift=19.7*(1-ease((phase-.589)/.081)+ease((phase-.763)/.175))
      +1.5*ease((phase-hit)/.018)*(1-ease((phase-.688)/.023))
    const travel=(iter+ease(phase/.59))*132
    g.save()
    g.lineJoin='round';g.lineCap='round'
    machinery(g,travel)
    receipt(g,travel*.65)
    stamp(g,lift,impact)
    visor(g,t,phase,fx,impact)
    controls(g,phase,impact,t)
    g.restore()
  }
})();
