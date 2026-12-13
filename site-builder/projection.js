;(()=>{
// Locate details in the four panorama paintings despite object-fit cropping and changes in aspect ratio.
window.setupProjection=(stage,reduce)=>{
 const find=s=>stage.querySelector(s)
 const crt=find('.t-crt'),tuner=find('.t-tuner'),glass=find('.t-glass'),picture=find('.t-channel')
 const sites=JSON.parse(crt.dataset.deck)
 find('.ts-1').append(tuner)
 const art=[1,2,3,4].map(i=>find('.ts-'+i+' .t-art'))
 function projection(img,ref){
  const box={width:img.offsetWidth,height:img.offsetHeight,x:0,y:img.parentElement.offsetTop+(img.parentElement.offsetHeight-img.offsetHeight)/2},origin={x:0,y:0}
  const [x,y]=getComputedStyle(img).objectPosition.split(' ').map(n=>parseFloat(n)/100)
  const scale=Math.max(box.width/ref,box.height*img.naturalWidth/(img.naturalHeight*ref))
  const left=box.x-origin.x+(box.width-scale*ref)*x
  const top=box.y-origin.y+(box.height-scale*ref*img.naturalHeight/img.naturalWidth)*y
  return {scale,left,top}
 }
 function fit(){
  for(let [i,image] of art.entries()){
   if(!image.naturalWidth)continue
   const {scale,left,top}=projection(image,i===0?1600:950)
   const locate=(el,x,y,w,h)=>{
    el.style.left=(left+scale*x)+'px'
    el.style.top=(top+scale*y)+'px'
    if(w)el.style.width=w*scale+'px'
    if(h)el.style.height=h*scale+'px'
   }
   if(i===0){
    crt.style.transform='translate('+left+'px,'+top+'px) scale('+scale+')'
    const cx=Math.max(tuner.offsetWidth/2+12,Math.min(stage.clientWidth-12-tuner.offsetWidth/2,left+1174*scale))
    tuner.style.left=cx+'px'
    const isStacked=getComputedStyle(find('.ts-1')).alignItems==='end'
    const row=find('.ts-1 .t-copy')
    const bottom=isStacked?row.offsetTop:find('.t-bottom').offsetTop
    const min=stage.clientHeight<510?6:13
    tuner.style.top=Math.min(top+340*scale,bottom-min-tuner.offsetHeight/2)+'px'
   }
   if(i===1){
    locate(find('.t-glow'),829,159,96,96)
    const letters=[...stage.querySelectorAll('.t-letter')]
    const small=stage.clientWidth<=720||stage.clientWidth/stage.clientHeight<=1.07
    const gap=Math.max(letters[0].offsetWidth+8,scale*76)
    const cx=Math.min(stage.clientWidth-gap-36,Math.max(gap+36,left+610*scale))
    for(let [k,b] of letters.entries()){
     b.style.left=(small&&stage.clientHeight>520?Math.max(38,Math.min(stage.clientWidth-38,left+scale*[535,610,679][k])):cx+gap*(k-1))+'px'
     b.style.top=(top+scale*[164,172,177][k])+'px'
    }
   }
   if(i===2)locate(find('.t-scanner'),433,60,57,57)
   if(i===3)locate(find('.t-beam'),771,121,220,180)
  }
 }
 // Map a flat capture onto the four corners of the angled screen.
 const [tl,tr,br,bl]=[[1060,79],[1314,42],[1300,246],[1032,255]]
 const x1=tr[0]-br[0],x2=bl[0]-br[0],y1=tr[1]-br[1],y2=bl[1]-br[1]
 const x3=tl[0]-tr[0]+br[0]-bl[0],y3=tl[1]-tr[1]+br[1]-bl[1]
 const det=x1*y2-x2*y1,g=(x3*y2-x2*y3)/det,h=(x1*y3-x3*y1)/det
 const a=(tr[0]*(1+g)-tl[0])/800,b=(tr[1]*(1+g)-tl[1])/800
 const c=(bl[0]*(1+h)-tl[0])/535,d=(bl[1]*(1+h)-tl[1])/535
 glass.style.transform='matrix3d('+[a,b,0,g/800,c,d,0,h/535,0,0,1,0,...tl,0,1]+')'
 const observer=new ResizeObserver(fit)
 for(let image of art){observer.observe(image);image.addEventListener('load',fit)}
 observer.observe(stage);observer.observe(tuner);observer.observe(find('.ts-1 .t-copy'))
 fit()
 let tuned=0
 const tune=(i)=>{
  i=(i+sites.length)%sites.length
  if(tuned===i)return i
  const record=sites[i];tuned=i
  picture.src=window.art(record.id)
  glass.setAttribute('aria-label','Open '+record.name)
  find('.t-screen-title span:last-of-type').textContent=record.name
  find('.t-position').textContent=String(i+1).padStart(2,'0')+' / '+String(sites.length).padStart(2,'0')
  if(!reduce.matches)picture.animate([
    {filter:'brightness(4)',transform:'scaleY(.018)'},{filter:'brightness(1.5)',transform:'scaleY(1.02)',offset:.55},
    {filter:'brightness(1)',transform:'scaleY(1)'}
  ],{duration:320,easing:'ease-out'})
  return i
 }
 return {tune,destroy(){observer.disconnect();for(let img of art)img.removeEventListener('load',fit)}}
}
})()
