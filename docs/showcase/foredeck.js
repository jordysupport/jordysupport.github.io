// Timber foredeck under the spyglass pedestal. The deck tapers at the stem,
// giving the opening camera a recognizable point of departure from the water.
export function addForedeck(T, boat) {
  const base = -2.695;
  const timber = document.createElement('canvas');
  timber.width = 1024;
  timber.height = 512;
  const ctx = timber.getContext('2d');
  const gradient = ctx.createLinearGradient(0,0,1024,512);
  gradient.addColorStop(0,'#977050');
  gradient.addColorStop(1,'#b58b61');
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,1024,512);
  let seed = 753;
  const random = () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for (let i=0; i<2300; i++) {
    const x=random()*1024, y=random()*512;
    const length=15+random()*170;
    ctx.strokeStyle=i%2?'rgba(49,29,18,.15)':'rgba(244,207,157,.22)';
    ctx.lineWidth=.32+random()*.6;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+length*.3,y+1,x+length*.6,y-1.7,x+length,y+.4);
    ctx.stroke();
  }
  for (let y=0; y<=512; y+=32) {
    ctx.fillStyle='#4b392d';ctx.fillRect(0,y,1024,2.2);
    ctx.fillStyle='#caa27c';ctx.fillRect(0,y+2.2,1024,1);
    for (let x=120+(y*13%210); x<1024; x+=395) {
      ctx.fillStyle='#4c3b30';ctx.fillRect(x,y,1.2,32);
      for (const side of [-1,1]) {
        ctx.fillStyle='#76553b';ctx.beginPath();ctx.arc(x+side*8,y+17,1.7,0,Math.PI*2);ctx.fill();
      }
    }
  }
  const texture=new T.CanvasTexture(timber);
  texture.colorSpace=T.SRGBColorSpace;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.anisotropy=4;
  const teak=new T.MeshStandardMaterial({map:texture,roughness:.67,metalness:.03,side:T.DoubleSide});
  const hull=new T.MeshStandardMaterial({color:0x163b3f,metalness:.10,roughness:.42,side:T.DoubleSide});
  const rail=new T.MeshStandardMaterial({color:0xc49b6c,roughness:.42,metalness:.15});
  const strips=[],uv=[],sideWalls=[],sideIndices=[],deckIndices=[];
  const edges=[[],[]];
  const steps=48;
  for(let i=0;i<=steps;i++) {
    const t=i/steps;
    const halfWidth=.055+2.82*Math.sin(Math.PI*.5*Math.min(1,t*1.28))**.72;
    const z=-5.6+12*t;
    for(const [k,sign] of [-1,1].entries()) {
      const x=halfWidth*sign;
      strips.push(x,base,z);uv.push((z+5.6)/9.4,(x+2.9)/5.8);
      sideWalls.push(x,base-.025,z,x*.8,base-1.33,z+.1);
      edges[k].push(new T.Vector3(x,base+.015,z));
    }
    if(i<steps) {
      const j=2*i;
      deckIndices.push(j,j+2,j+1,j+1,j+2,j+3);
      for (const off of [0,2]) {
        const s=i*4+off;
        sideIndices.push(s,s+1,s+4,s+1,s+4,s+5);
      }
    }
  }
  function geometry(verts,indices) {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setIndex(indices);geo.computeVertexNormals();return geo;
  }
  const deck=geometry(strips,deckIndices);
  deck.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  boat.add(new T.Mesh(deck,teak), new T.Mesh(geometry(sideWalls,sideIndices),hull));
  for(const edge of edges) {
    const guide=new T.CatmullRomCurve3(edge);
    boat.add(new T.Mesh(new T.TubeGeometry(guide,64,.052,8,false),rail));
  }
}
