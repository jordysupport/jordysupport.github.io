// One physical surface travels with the plate, while its buttons remain in the
// accessible stage tree and can open the same project detail as the collection.
export function createPortfolioStage(stage) {
  const screen=document.createElement('section');
  screen.className='portfolio-stage';
  screen.setAttribute('aria-label','Select a website');
  screen.setAttribute('aria-hidden','true');
  screen.inert=true;
  screen.hidden=true;
  const mounting=document.createElement('div');
  mounting.className='portfolio-mount';
  screen.append(mounting);
  const thumbnails=[];
  for(const project of document.querySelectorAll('#collection .work-inspect[data-project]')) {
    const name=project.querySelector('.work-name').textContent.trim();
    const button=document.createElement('button');
    button.type='button';
    button.className='portfolio-frame';
    button.dataset.project=project.dataset.project;
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label','Explore '+name);
    const picture=document.createElement('span');
    picture.className='portfolio-print';
    const image=document.createElement('img');
    image.alt='';
    image.decoding='async';
    image.src=project.querySelector('img').src;
    picture.append(image);
    thumbnails.push(image);
    const label=document.createElement('span');
    label.className='portfolio-plaque';
    const lettering=document.createElement('span');
    const title=document.createElement('span');
    title.className='portfolio-name';
    title.textContent=name;
    const sector=document.createElement('span');
    sector.className='portfolio-sector';
    sector.textContent=project.querySelector('.work-category').textContent;
    lettering.append(title,sector);
    const affordance=document.createElement('span');
    affordance.className='portfolio-open';
    affordance.setAttribute('aria-hidden','true');
    affordance.textContent='+';
    label.append(lettering,affordance);
    button.append(picture,label);
    mounting.append(button);
  }
  stage.append(screen);
  const frames=[...mounting.children];
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let glassWidth=1;
  let columns=4;
  const finePointer=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  mounting.addEventListener('pointermove',event=>{
    if(!finePointer.matches)return;
    const frame=event.target.closest('.portfolio-frame');
    if(!frame)return;
    const box=frame.getBoundingClientRect();
    const x=(event.clientX-box.left)/box.width-.5;
    const y=(event.clientY-box.top)/box.height-.5;
    frame.style.setProperty('--tilt-x',(-y*5).toFixed(1)+'deg');
    frame.style.setProperty('--tilt-y',(x*5).toFixed(1)+'deg');
    frame.style.setProperty('--glint',((x+.5)*100).toFixed(1)+'%');
  });

  function layout(rect) {
    glassWidth=rect.w;
    columns=rect.layout==='landscape'?4:2;
    screen.style.width=rect.w+'px';
    screen.style.height=rect.h+'px';
    screen.dataset.layout=rect.layout;
    // In a portrait shot the physical monitor extends out of frame. Remount the
    // contact sheet on the visible portion of the glass, with a touch-size rim.
    const totalCrop=Math.max(0,rect.w-rect.visibleW);
    const leftCrop=rect.layout==='portrait'?totalCrop/2:0;
    screen.style.setProperty('--crop-left',leftCrop+'px');
    screen.style.setProperty('--crop-right',(totalCrop-leftCrop)+'px');
    const narrow=rect.layout!=='landscape';
    const inset=narrow?Math.max(9,Math.min(18,rect.visibleW*.034)):Math.max(8,Math.min(25,rect.w*.024));
    screen.style.setProperty('--inset',inset+'px');
    const gap=narrow?Math.max(6,Math.min(12,rect.visibleW*.022)):Math.max(5,Math.min(15,rect.w*.015));
    screen.style.setProperty('--gutter',gap+'px');
    const names=narrow?Math.max(11,Math.min(16,rect.visibleW*.033)):Math.max(10,Math.min(19,rect.w*.0182));
    screen.style.setProperty('--name-size',names+'px');
  }
  function projectFrames(matrix,active) {
    // Measure the apparent top edge against its width at the held camera pose.
    // This makes the projection reversible and equally paced on touch scroll.
    let magnification=1;
    if(matrix && !active && !reduced.matches) {
      const start=matrix.transformPoint({x:0,y:0});
      const end=matrix.transformPoint({x:glassWidth,y:0});
      magnification=Math.hypot(end.x/end.w-start.x/start.w,end.y/end.w-start.y/start.w)/glassWidth;
    }
    const projecting=magnification>.25 && magnification<.71;
    screen.toggleAttribute('data-projecting',projecting);
    if(!projecting)return;
    const rows=Math.ceil(frames.length/columns);
    const smooth=t=>{const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u);};
    frames.forEach((frame,i)=>{
      const across=(i%columns)/(columns-1);
      const order=(across+Math.floor(i/columns)/(rows-1))*.5;
      const begin=.25+.070*order, crest=.43+.074*order, end=.65+.060*order;
      const lift=smooth((magnification-begin)/(crest-begin))*(1-smooth((magnification-crest)/(end-crest)));
      frame.style.setProperty('--rise',lift.toFixed(3));
      frame.style.setProperty('--yaw',((across-.5)*10*lift).toFixed(2)+'deg');
    });
  }
  function draw(matrix,opacity,active) {
    screen.hidden=opacity<=0;
    projectFrames(screen.hidden?null:matrix,active);
    if(!screen.hidden) {
      screen.style.transform=matrix.toString();
      screen.style.opacity=String(opacity);
    }
    if(screen.inert===active) {
      screen.inert=!active;
      screen.setAttribute('aria-hidden',String(!active));
    }
  }
  return {layout,draw,thumbnails};
}
