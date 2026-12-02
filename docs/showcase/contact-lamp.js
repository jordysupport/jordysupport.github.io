// Slow filament swells, with two small, brief voltage dips. The lamp keeps
// glowing through both dips and the deeper, slower sag later in the cycle.
const intensity = [
  [0,.74],[1.05,.94],[1.33,.77],[1.66,.92],[2.59,.57],[3.32,.83],[4.14,.99],
  [5.89,.84],[7.2,.93],[8.04,.62],[8.78,.88],[9.69,.95],[10.03,.79],[10.31,.92],[11.56,.96],
  [12.82,.78],[13.50,.36],[14.23,.71],[15.33,.91],[17.94,.83],
  [19.18,.98],[20.71,.88],[21.48,.56],[22.49,.84],[24.1,.95],
  [26.43,.81],[27.71,.90],[28.65,.69],[30.30,.85],[32.17,.74]
];
const duration = intensity[intensity.length-1][0];

// The light pass is centered on the photographed filament. Its other lobes
// follow the left face of the piling and the pool of light on the dock boards.
// The portrait photograph shows a slightly larger fixture and a longer spill.
const desktopLamp = {x:1488, y:547, scaleX:1, scaleY:1};
const portraitLamp = {x:782, y:1172, scaleX:1.15, scaleY:1.10};
const shadows = [
  'radial-gradient(ellipse 10px 14px at 152px 50px, #562f17cd 0%, #69402097 55%, transparent 100%)',
  'radial-gradient(ellipse 31px 34px at 152px 53px, #84603c65 12%, transparent 100%)',
  'radial-gradient(ellipse 22px 77px at 176px 74px, #73523d7a 5%, #78503f48 53%, transparent 100%)',
  'radial-gradient(ellipse 123px 33px at 144px 194px, #78554377 0%, #88604d44 54%, transparent 100%)'
].join(',');
const highlights = [
  'radial-gradient(ellipse 14px 16px at 152px 50px, #fff1b8bd 0%, #ffc9637a 43%, transparent 98%)',
  'radial-gradient(ellipse 45px 40px at 152px 53px, #ffb45842 8%, #f3a44324 42%, transparent 100%)',
  'radial-gradient(ellipse 20px 67px at 176px 74px, #ffba6245 8%, transparent 100%)',
  'radial-gradient(ellipse 123px 33px at 144px 194px, #ffa55130 10%, transparent 100%)'
].join(',');

export function createContactLamp(plane) {
  function pass(name, background, blend, opacity) {
    const layer=document.createElement('span');
    layer.className='contact-lamp-'+name;
    layer.setAttribute('aria-hidden','true');
    Object.assign(layer.style,{
      position:'absolute',left:'0',top:'0',width:'292px',height:'235px',transformOrigin:'0 0',
      zIndex:'2',pointerEvents:'none',background,mixBlendMode:blend
    });
    layer.hidden=true;
    plane.append(layer);
    const frames=intensity.map(([time,level])=>({
      offset:time/duration,opacity:opacity(level),easing:'ease-in-out'
    }));
    const animation=layer.animate(frames,{duration:duration*1000,iterations:Infinity});
    animation.pause();
    return {layer,animation};
  }
  const passes=[
    pass('shade',shadows,'multiply',level=>(1-level)*1.16),
    pass('bloom',highlights,'screen',level=>level*level*.74)
  ];
  let running=false, placement;
  return (show,portrait=false)=>{
    const lamp=portrait?portraitLamp:desktopLamp;
    if(lamp!==placement) {
      placement=lamp;
      const x=lamp.x-152*lamp.scaleX, y=lamp.y-50*lamp.scaleY;
      for(const {layer} of passes) {
        layer.style.transform=`translate(${x}px, ${y}px) scale(${lamp.scaleX}, ${lamp.scaleY})`;
      }
    }
    const active=Boolean(show);
    if(active===running)return;
    running=active;
    for(const {layer,animation} of passes) {
      layer.hidden=!active;
      if(active)animation.play();
      else animation.pause();
    }
  };
}
