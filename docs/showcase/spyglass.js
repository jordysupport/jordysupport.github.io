// The barrel is open along Z so the camera can actually travel through the iris.
export function buildSpyglass(T, mount) {
  const parent = new T.Group();
  const barrelScale = .84;
  parent.scale.set(barrelScale,barrelScale,1);
  mount.add(parent);
  const TAU = Math.PI * 2;
  function canvasMap(width, height, paint, color = false) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    paint(canvas.getContext('2d'), width, height);
    const texture = new T.CanvasTexture(canvas);
    if (color) texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }
  let seed = 71411;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const brassGrain = canvasMap(384, 384, (ctx, w, h) => {
    ctx.fillStyle = '#b2b2b2';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      const level = Math.floor(100 + 95 * noise());
      ctx.fillStyle = 'rgba(' + [level,level,level,.45].join(',') + ')';
      ctx.fillRect(noise() * w, noise() * h, 1 + noise() * 60, .5 + noise());
    }
  });
  brassGrain.wrapS = T.RepeatWrapping;
  brassGrain.repeat.set(3, 1);
  const hide = canvasMap(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 20500; i++) {
      const x = noise() * w, y = noise() * h, size = 1 + 2.1 * noise();
      const tone = Math.round(65 + noise() * 98);
      ctx.fillStyle = 'rgb(' + [tone,tone,tone].join(',') + ')';
      ctx.beginPath();ctx.ellipse(x,y,size,size*.66,noise()*.7,0,TAU);ctx.fill();
    }
  });
  hide.wrapS = T.RepeatWrapping;
  hide.repeat.set(4, 1);
  function wornFinish(isLeather) {
    const texture=canvasMap(768,384,(ctx,w,h)=>{
      ctx.fillStyle=isLeather?'#b9c3ae':'#f4e9cf';
      ctx.fillRect(0,0,w,h);
      // Translucent smears accumulate at different scales like handled leather and brass.
      for(let i=0;i<260;i++){
        const x=noise()*w, y=noise()*h, r=5+noise()*67;
        const g=ctx.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,isLeather?'rgba(46,65,58,.105)':'rgba(98,76,43,.077)');
        g.addColorStop(.56,isLeather?'rgba(76,84,64,.042)':'rgba(100,102,75,.036)');
        g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      for(let i=0;i<(isLeather?16500:8200);i++){
        const x=noise()*w, y=noise()*h, v=noise();
        ctx.fillStyle=v>.56?'rgba(255,242,210,.15)':'rgba(35,48,40,.13)';
        if(isLeather){
          ctx.beginPath();ctx.ellipse(x,y,.5+noise()*2,.65+noise(),.33,0,TAU);ctx.fill();
        }else ctx.fillRect(x,y,2+noise()*17,.43);
      }
      ctx.lineWidth=.8;
      for(let i=0;i<42;i++){
        const x=noise()*w,y=noise()*h;
        ctx.strokeStyle=isLeather?'rgba(42,44,38,.20)':'rgba(83,67,46,.18)';
        ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+5,y+1.5,x+8+noise()*20,y+noise()*4);ctx.stroke();
      }
    },true);
    texture.wrapS=T.RepeatWrapping;
    texture.repeat.x=isLeather?2:1;
    return texture;
  }
  const brass = new T.MeshStandardMaterial({
    color:0xcda976, map:wornFinish(false), metalness:.78, roughness:.47, roughnessMap:brassGrain,
    bumpMap:brassGrain, bumpScale:.004,
  });
  const gold = brass.clone();gold.color.setHex(0xf3cf97);gold.roughness=.30;
  const bronze = brass.clone();bronze.color.setHex(0x956743);bronze.roughness=.50;
  const gunmetal = new T.MeshStandardMaterial({color:0x27363a,metalness:.75,roughness:.40});
  const bore = new T.MeshStandardMaterial({color:0x111d1c,metalness:.34,roughness:.68,side:T.DoubleSide});
  const leather = new T.MeshStandardMaterial({color:0x516c5c,map:wornFinish(true),metalness:.02,roughness:.65,bumpMap:hide,bumpScale:.059});
  const thread = new T.MeshStandardMaterial({color:0xb2a181,roughness:.86});
  function add(group, geometry, material, z = 0) {
    const part = new T.Mesh(geometry,material);
    part.position.z=z;group.add(part);return part;
  }
  function shell(profile, material) {
    const geo = new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),128);
    const part=add(parent,geo,material);
    part.rotation.x=Math.PI/2;
    return part;
  }
  function bead(radius, wire, z, material) {
    return add(parent,new T.TorusGeometry(radius,wire,10,144),material,z);
  }
  function wall(radius, inner, z0, z1, material) {
    const taper=Math.min(.035,(z1-z0)/6);
    shell([[inner,z0],[radius-taper,z0],[radius,z0+taper],[radius,z1-taper],
      [radius-taper,z1],[inner,z1],[inner,z0]],material);
  }

  // Three draw tubes, each terminating in its own stop collar.
  wall(.58,.50,-5.16,-3.64,brass);
  wall(.73,.57,-3.73,-2.50,bronze);
  wall(.88,.70,-2.60,-1.45,brass);
  [[.65,-5.19,-4.94],[.79,-3.85,-3.62],[.95,-2.72,-2.49]].forEach(([r,z0,z1])=>{
    wall(r,r-.14,z0,z1,gold);
    bead(r,.022,z0+.04,bronze);bead(r,.015,z1-.03,bronze);
  });
  wall(.59,.42,-5.33,-5.10,gunmetal);
  shell([[.84,-1.68],[1.00,-1.68],[1.07,-1.55],[1.17,-.18],[1.28,-.08],
    [1.30,.06],[1.12,.09],[.84,-1.68]],bronze);
  shell([[1.047,-1.52],[1.082,-1.53],[1.102,-1.49],[1.196,-.27],
    [1.20,-.20],[1.17,-.18],[1.047,-1.52]],leather);
  bead(1.078,.035,-1.53,gold);bead(1.193,.03,-.22,gold);
  // Double saddle stitching follows the leather's rolled edges.
  const stitchGeometry = new T.BoxGeometry(.038,.012,.014);
  const stitchCount = 88;
  const stitches = new T.InstancedMesh(stitchGeometry,thread,2*stitchCount);
  const dummy = new T.Object3D();
  for (let i=0;i<stitchCount*2;i++) {
    const front = i>=stitchCount, angle = (i%stitchCount)/stitchCount*TAU;
    const r = front?1.198:1.102;
    dummy.position.set(r*Math.cos(angle),r*Math.sin(angle),front?-.29:-1.45);
    dummy.rotation.set(0,0,angle+Math.PI/2);
    dummy.updateMatrix();stitches.setMatrixAt(i,dummy.matrix);
  }
  parent.add(stitches);
  // Cast cradle and trunnion bearings land on a bolted swivel foot on the gunwale.
  const yoke = new T.Shape();
  yoke.moveTo(-1.31,-.12);
  yoke.bezierCurveTo(-1.32,.09,-1.07,.10,-1.06,-.12);
  yoke.bezierCurveTo(-1.01,-.86,-.61,-1.28,0,-1.29);
  yoke.bezierCurveTo(.61,-1.28,1.01,-.86,1.06,-.12);
  yoke.bezierCurveTo(1.07,.10,1.32,.09,1.31,-.12);
  yoke.bezierCurveTo(1.27,-1.12,.69,-1.58,0,-1.60);
  yoke.bezierCurveTo(-.69,-1.58,-1.27,-1.12,-1.31,-.12);
  add(parent,new T.ExtrudeGeometry(yoke,{
    depth:.17,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.033,bevelThickness:.032,
  }),brass,-1.10);
  const horizontal = (r, height, material, x) => {
    const part=add(parent,new T.CylinderGeometry(r,r,height,48),material,-1.015);
    part.rotation.z=Math.PI/2;part.position.x=x;return part;
  };
  for(const side of [-1,1]){
    horizontal(.17,.26,bronze,1.20*side);
    horizontal(.146,.08,gold,1.36*side);
    horizontal(.074,.035,gunmetal,1.410*side);
  }
  const pedestal=(a,b,height,y,material)=>{
    const part=add(parent,new T.CylinderGeometry(a,b,height,64),material,-1.015);
    part.position.y=y;
  };
  pedestal(.15,.16,.25,-1.62,bronze);
  pedestal(.24,.22,.12,-1.76,gold);
  const stemExtension=2.692*(1/barrelScale-1);
  pedestal(.118,.16,.65+stemExtension,-2.11-stemExtension*.5,brass);
  pedestal(.17,.29,.17,-2.46-stemExtension,bronze);
  pedestal(.29,.43,.095,-2.58-stemExtension,brass);
  pedestal(.43,.44,.07,-2.657-stemExtension,gold);
  const bolts=new T.InstancedMesh(new T.CylinderGeometry(.044,.046,.035,6),gunmetal,4);
  for(let i=0;i<4;i++){
    const a=TAU*(i+.5)/4;
    dummy.rotation.set(0,a,0);
    dummy.position.set(.335*Math.cos(a),-2.584-stemExtension,-1.015+.335*Math.sin(a));
    dummy.updateMatrix();bolts.setMatrixAt(i,dummy.matrix);
  }
  parent.add(bolts);
  wall(1.288,1.11,-.135,.22,bronze);
  const millCount=164;
  const mill = new T.InstancedMesh(new T.BoxGeometry(.019,.032,.226),brass,millCount);
  for(let i=0;i<millCount;i++){
    const a=TAU*i/millCount;
    dummy.position.set(1.29*Math.cos(a),1.29*Math.sin(a),.043);
    dummy.rotation.set(0,0,a-Math.PI/2);dummy.updateMatrix();
    mill.setMatrixAt(i,dummy.matrix);
  }
  const clutch = new T.Group();
  parent.add(clutch);clutch.add(mill);
  // Three inlaid witness marks travel around the milled ring during focusing.
  for(let i=0;i<3;i++){
    const a=i*TAU/3;
    const mark=add(clutch,new T.BoxGeometry(.064,.018,.19),gunmetal,.043);
    mark.position.x=1.315*Math.cos(a);mark.position.y=1.315*Math.sin(a);
    mark.rotation.z=a-Math.PI/2;
    const inlay=add(clutch,new T.BoxGeometry(.022,.012,.154),gold,.043);
    inlay.position.x=1.328*Math.cos(a);inlay.position.y=1.328*Math.sin(a);
    inlay.rotation.z=mark.rotation.z;
  }
  bead(1.302,.028,-.094,gold);bead(1.301,.024,.179,gold);
  shell([[1.12,.15],[1.27,.16],[1.285,.37],[1.417,.57],[1.428,.69],
    [1.414,.76],[1.337,.803],[1.145,.79],[1.103,.748],[1.088,.66],
    [1.115,.59],[1.12,.15]],brass);
  bead(1.417,.021,.695,gold);
  bead(1.125,.022,.74,gunmetal);
  shell([[.51,-4.98],[.84,-1.63],[1.13,-.16],[1.131,.56],[1.115,.57],
    [1.095,-.14],[.81,-1.64],[.49,-4.98],[.51,-4.98]],bore);
  for(const [r,z] of [[1.09,.48],[1.07,.33],[1.04,.02],[.90,-1.26],[.71,-2.53],[.56,-3.72]]) {
    bead(r,.023,z,gunmetal);
  }

  // The measured advances keep the baseline readable around the rim. The two
  // retaining screws occupy the horizontal axis, outside both inscriptions.
  const engraving=canvasMap(1536,1536,(ctx,w,h)=>{
    const mid=w/2,radius=mid*.88;
    ctx.translate(mid,h/2);
    ctx.font='600 48px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';
    function engrave(text,center,reverse){
      const glyphs=[...text], tracking=7;
      const widths=glyphs.map(c=>ctx.measureText(c).width+tracking);
      let cursor=-widths.reduce((sum,v)=>sum+v,0)/2;
      glyphs.forEach((c,i)=>{
        const a=center+(cursor+widths[i]/2)/radius*(reverse?-1:1);
        ctx.save();ctx.rotate(a);ctx.translate(0,-radius);if(reverse)ctx.rotate(Math.PI);
        ctx.fillStyle='#dac193';ctx.fillText(c,.6,1.6);
        ctx.fillStyle='#3a2a20';ctx.fillText(c,0,0);ctx.restore();
        cursor+=widths[i];
      });
    }
    engrave('SOUTHWEST FLORIDA',0,false);
    engrave('JORDY SUPPORT',Math.PI,true);
    ctx.strokeStyle='#906b47';ctx.lineWidth=1.8;
    for(const r of [.815,.936]){
      ctx.beginPath();ctx.arc(0,0,mid*r,0,TAU);ctx.stroke();
    }
  },true);
  add(parent,new T.PlaneGeometry(2.85,2.85),new T.MeshBasicMaterial({
    map:engraving,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,
  }),.804);
  for(const x of [-1.255,1.255]){
    const screw=add(parent,new T.CylinderGeometry(.036,.036,.009,24),bronze,.804);
    screw.rotation.x=Math.PI/2;screw.position.x=x;
    const slot=add(parent,new T.BoxGeometry(.045,.006,.003),gunmetal,.813);
    slot.position.x=x;slot.rotation.z=x*.24;
  }

  // A flocked inner sleeve prevents the polished tubes from reflecting back into the optic.
  const flock=new T.MeshStandardMaterial({color:0x172b2e,metalness:.05,roughness:.94,side:T.DoubleSide});
  shell([[.401,-5.29],[.469,-4.91],[.55,-3.66],[.67,-2.51],[.775,-1.61],
    [1.012,-.14],[1.076,.58]],flock);

  // A two-start helical focusing thread recedes down the stepped optical bore.
  // The thread is proud of the dark baffle, with a narrow burnished cutting edge.
  const helicoid=new T.Group();
  parent.add(helicoid);
  const sleeveProfile=[
    [.58,1.076],[-.14,1.012],[-1.61,.775],[-2.51,.67],[-3.66,.55],[-4.91,.469],[-5.29,.401],
  ];
  function boreRadius(z){
    for(let i=1;i<sleeveProfile.length;i++){
      const [za,ra]=sleeveProfile[i-1],[zb,rb]=sleeveProfile[i];
      if(z>=zb)return T.MathUtils.lerp(ra,rb,(za-z)/(za-zb));
    }
    return sleeveProfile.at(-1)[1];
  }
  function threadPath(start,depth,material,width,offset){
    const points=[],spans=840;
    for(let j=0;j<=spans;j++){
      const t=j/spans,z=.515-5.69*t+offset,r=boreRadius(z)-depth;
      const a=start+TAU*8.5*t;
      points.push(new T.Vector3(r*Math.cos(a),r*Math.sin(a),z));
    }
    add(helicoid,new T.TubeGeometry(new T.CatmullRomCurve3(points),spans,width,5,false),material);
  }
  for(const start of [0,Math.PI]){
    threadPath(start,.031,gunmetal,.027,0);
    threadPath(start,.051,bronze,.010,.011);
  }
  // Two retaining rings frame the passage and register against the focus carriage.
  for(const z of [-.41,-2.74]){
    const r=boreRadius(z)-.035;
    add(helicoid,new T.TorusGeometry(r,.022,8,128),bronze,z);
    for(let i=0;i<3;i++){
      const a=i*TAU/3+.4;
      const tab=add(helicoid,new T.BoxGeometry(.065,.026,.12),gold,z);
      tab.position.x=(r-.013)*Math.cos(a);tab.position.y=(r-.013)*Math.sin(a);
      tab.rotation.z=a+Math.PI/2;
    }
  }

  // Each inner cutting edge is a rotating straight line through a fixed hinge.
  // Its intersections with the adjacent two blades give the corners of the aperture.
  // Only the exposed metal between those intersections and the rim is tessellated.
  // That surface is continuous even when an oblique view looks along the diaphragm.
  const wheel = new T.Group();parent.add(wheel);
  const bladeCount=8, pinRadius=1.23, clearRadius=1.126, rows=18, columns=10;
  const positions=new Float32Array((rows+1)*(columns+1)*3), uv=[], indices=[];
  for(let row=0;row<=rows;row++){
    for(let col=0;col<=columns;col++){
      uv.push(row/rows,col/columns);
      if(row===rows || col===columns)continue;
      const a=row*(columns+1)+col, b=a+columns+1;
      indices.push(a,b,b+1,a,b+1,a+1);
    }
  }
  const leaf=new T.BufferGeometry();
  const leafPoints=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
  leaf.setAttribute('position',leafPoints);
  leaf.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  leaf.setIndex(indices);
  leaf.boundingSphere=new T.Sphere(new T.Vector3(),1.16);
  // Duplicate the leading seam and the iris edge to form an actual blade lip.
  const perimeter=[];
  for(let i=0;i<=columns;i++)perimeter.push(i);
  for(let i=1;i<=rows;i++)perimeter.push(i*(columns+1)+columns);
  const bevelPoints=new T.BufferAttribute(new Float32Array(perimeter.length*2*3),3).setUsage(T.DynamicDrawUsage);
  const bevel=new T.BufferGeometry(), bevelIndices=[];
  for(let i=0;i<perimeter.length-1;i++){
    const a=i*2;bevelIndices.push(a,a+1,a+3,a,a+3,a+2);
  }
  bevel.setAttribute('position',bevelPoints);bevel.setIndex(bevelIndices);bevel.boundingSphere=leaf.boundingSphere;
  const bladeEdge=new T.MeshStandardMaterial({color:0x92a69b,metalness:.77,roughness:.35,side:T.DoubleSide});
  for(let i=0;i<bladeCount;i++){
    const material=new T.MeshStandardMaterial({
      color:[0x32515a,0x47616b,0x353f51,0x58706d][i%4],metalness:.72,roughness:.38,side:T.DoubleSide,
    });
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec2 leafUv;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\n leafUv=uv;');
      shader.fragmentShader='varying vec2 leafUv;\n'+shader.fragmentShader.replace(
        '#include <color_fragment>', `#include <color_fragment>
          float rolled = smoothstep(.02,.73,leafUv.y);
          float burnish = .07*sin(leafUv.x*10.+leafUv.y*2.7)-.12*smoothstep(.83,.94,leafUv.y);
          float edge = 1.-smoothstep(.006,.023,leafUv.y);
          diffuseColor.rgb=mix(diffuseColor.rgb*(.69+.32*rolled+burnish),vec3(.54,.62,.58),edge*.79);`);
    };
    add(wheel,leaf,material,.582).rotation.z=TAU*i/bladeCount;
    add(wheel,bevel,bladeEdge,.582).rotation.z=TAU*i/bladeCount;
  }
  let lastPhase=-1;
  function openLeaves(phase){
    if(Math.abs(phase-lastPhase)<.0001)return;
    lastPhase=phase;
    const swing=.038+phase*1.19;
    const apothem=pinRadius*Math.sin(swing);
    wheel.visible=apothem<clearRadius-.002;
    if(!wheel.visible)return;
    for(let row=0;row<=rows;row++){
      const t=row/rows;
      // The visible seam sweeps back toward the fixed circumferential pin.
      const seam=Math.PI/2-swing;
      const sweep=seam*(1.-Math.pow(t,.78))+.10*t;
      for(let col=0;col<=columns;col++){
        const u=col/columns, sector=(u-.5)*TAU/bladeCount;
        const inner=Math.min(clearRadius,apothem/Math.cos(sector));
        const r=inner+(clearRadius-inner)*t;
        const a=sweep+sector;
        const z=.022*u+.020*Math.sin(u*Math.PI)*Math.sin(t*Math.PI);
        leafPoints.setXYZ(row*(columns+1)+col,r*Math.cos(a),r*Math.sin(a),z);
      }
    }
    leafPoints.needsUpdate=true;
    leaf.computeVertexNormals();
    perimeter.forEach((index,i)=>{
      const x=leafPoints.getX(index),y=leafPoints.getY(index),z=leafPoints.getZ(index);
      bevelPoints.setXYZ(i*2,x,y,z);
      bevelPoints.setXYZ(i*2+1,x,y,z-.028);
    });
    bevelPoints.needsUpdate=true;bevel.computeVertexNormals();
  }
  // A coated, slightly domed optic catches the warm horizon across its face.
  const glassMaterial=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.FrontSide,
    uniforms:{
      openness:{value:0},
      horizonMap:{value:new T.TextureLoader().load('media/mangrove-passage.webp')},
    },
    vertexShader:`varying vec2 lensP;varying vec3 reflected;varying float incidence;
      void main(){lensP=position.xy / 1.10;
        vec3 p=position;p.z+=.115*(1.-dot(lensP,lensP));
        vec4 world=modelMatrix*vec4(p,1.);
        vec3 ray=normalize(world.xyz-cameraPosition);
        vec3 normal=normalize(mat3(modelMatrix)*vec3(.416*lensP,1.));
        reflected=reflect(ray,normal);incidence=1.-abs(dot(normal,-ray));
        vec4 mv=viewMatrix*world;
        gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying vec2 lensP;varying vec3 reflected;varying float incidence;
      uniform float openness;uniform sampler2D horizonMap;
      void main(){
        vec2 p=lensP;float r=length(p);
        vec3 ray=normalize(reflected);
        vec2 st=vec2(fract(.64+atan(ray.x,ray.z)*.21),clamp(.448+asin(ray.y)*.66,0.005,.995));
        vec3 reflection=texture2D(horizonMap,st).rgb;
        float rim=pow(r,3.);
        float crest=exp(-abs(length(p+vec2(.18,-.13))-.96)*45.);
        float coat=clamp(.34+.4*p.y+.20*p.x,0.,1.);
        vec3 dye=mix(vec3(.025,.095,.26),vec3(.035,.42,.49),coat);
        vec3 tint=dye + reflection*vec3(.38,.47,.69);
        tint+=vec3(.10,.42,.51)*crest;
        float alpha=(.24+.15*rim+.31*incidence+.18*crest)*(1.-.76*openness);
        gl_FragColor=vec4(tint,alpha);}`,
  });
  // Concentric vertices make the optical curvature visible at a glancing angle.
  const dome=new T.RingGeometry(.0001,1.10,96,16);
  const optic=add(parent,dome,glassMaterial,.623);
  optic.renderOrder=1;
  // A rear element gives the opening its blue optical depth during the reveal.
  // Both elements clear ahead of the camera before it enters the barrel.
  const rearGlass=glassMaterial.clone();
  rearGlass.uniforms.horizonMap.value=glassMaterial.uniforms.horizonMap.value;
  const innerGlass=add(parent,new T.RingGeometry(.0001,.986,96,16),rearGlass,-.118);
  innerGlass.rotation.z=.31;
  function update(openProgress,time=0,twist=0){
    const p=T.MathUtils.clamp(openProgress,0,1);
    const phase=p*p*(3-2*p);
    openLeaves(phase);
    const rotation=Number.isFinite(twist)?twist:0;
    wheel.rotation.z=phase*1.25+rotation*.72+.019*Math.sin(time*.00035);
    clutch.rotation.z=rotation+phase*.62;
    helicoid.rotation.z=rotation*.68+phase*.46;
    glassMaterial.uniforms.openness.value=phase;
    rearGlass.uniforms.openness.value=T.MathUtils.clamp(phase*1.28,0,1);
    innerGlass.visible=phase<.88;
    optic.visible=phase<.984;
  }
  update(0);
  return update;
}
