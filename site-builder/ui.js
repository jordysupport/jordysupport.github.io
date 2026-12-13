;(() => {
'use strict'
const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>Array.from(p.querySelectorAll(s))
const file=window.preview
const asset=k=>file?file.assets[k]:'/assets/'+k
window.art=k=>asset(k+'.webp')
const localize=s=>file?s.replace(/(href|src|srcset)="\/assets\/([^"]+)"/g,(_,a,k)=>a+'="'+asset(k)+'"').replace(/href="\/(?!\/)/g,'href="#/'):s
const href=p=>file?'#'+p:p
let here=location.pathname
const main=$('#main'), nav=$('#nav'), finder=$('#finder'), search=$('#term'), results=$('#results')
const eventNames=['lesson_complete','prompt_copy','download','contact_open','inquiry_draft','guide_complete','signup_start','demo_open','project_visit','preview_project','try_automation','explore_software','play_film']
window.track=name=>{
 if(!eventNames.includes(name))return
 window.dispatchEvent(new CustomEvent('jordysupport:action',{detail:{name,path:here}}))
}
window.copyText=async(text,button)=>{
 if(button.disabled)return
 let copied=false
 try{await navigator.clipboard.writeText(text);copied=true}catch{
   const area=document.createElement('textarea')
   area.value=text;area.readOnly=true;area.style.cssText='position:fixed;left:0;top:0;opacity:0'
   ;(button.closest('dialog')||document.body).append(area);area.select()
   try{copied=document.execCommand('copy')}catch{}
   area.remove();button.focus()
 }
 if(copied){
  const old=button.innerHTML;button.textContent='Copied';button.disabled=true
  setTimeout(()=>{button.innerHTML=old;button.disabled=false},1600)
 }else if(!button.closest('.try-dialog'))window.prompt('Select the text and copy it.',text)
 return copied
}
let done=new Set()
try{done=new Set(JSON.parse(localStorage.getItem('js-guide-progress')||'[]'))}catch{}
function progress(){
 all('[data-finish]').forEach(b=>{let complete=done.has(b.dataset.finish);b.setAttribute('aria-pressed',String(complete));$('span',b).textContent=complete?'Completed':'Mark complete'})
 let rows=all('[data-guide]'),n=0
 for(let r of rows){const isDone=done.has(r.dataset.guide);n+=Number(isDone);r.classList.toggle('done',isDone)}
 if($('#meter')){$('#meter').value=n;$('#progress-count').textContent=n+' of '+rows.length+' guides complete'}
}
function menus(keep){
 for(let t of all('.nav-trigger'))if(t!==keep){t.setAttribute('aria-expanded','false');t.nextElementSibling.hidden=true}
}
function closeNav(){menus();nav.classList.remove('open');$('#open-nav').setAttribute('aria-expanded','false')}
function runSearch(){
 const key=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
 const picks=['/getting-started/','/prompting/prompt-builder/','/playbooks/','/downloads/','/consulting/','/resources/glossary/']
 const scored=window.indexData.map(x=>{
   let title=(x.title+' '+x.section+' '+x.path.replaceAll('-',' ')).toLowerCase(),body=(x.desc+' '+x.keywords).toLowerCase()
   return [x,key.length?key.reduce((sum,k)=>sum+(x.aliases.split(' ').includes(k)?17:title.includes(k)?10:body.includes(k)?1:-500),0):picks.includes(x.path)?10-picks.indexOf(x.path):-1]
 }).filter(([,s])=>s>0).sort((a,b)=>b[1]-a[1])
 results.replaceChildren()
 for(const [{path,title,section}] of scored){
  const el=document.createElement('a'),small=document.createElement('small')
  el.href=href(path);el.textContent=title;small.textContent=section;el.append(small);results.append(el)
 }
 if(!scored.length)results.innerHTML='<p>No results yet. Try a shorter phrase or browse the <a href="'+href('/learn/')+'">full guide list</a>.</p>'
}
function showSearch(){closeNav();search.value='';runSearch();finder.showModal();search.focus()}
search.addEventListener('input',runSearch)
finder.addEventListener('click',e=>{if(e.target===finder||e.target.closest('a,[data-close]'))finder.close()})
document.addEventListener('keydown',e=>{
 let input=e.target.closest('input,textarea,select,[contenteditable]')
 if(!input&&!$('.tour')&&!$('dialog[open]')&&(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))){e.preventDefault();showSearch();return}
 if(finder.open){
  if(e.key==='Escape'){e.preventDefault();finder.close();return}
  let items=all('a',results),i=items.indexOf(document.activeElement)
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const index=i+(e.key==='ArrowDown'?1:-1);(index<0?search:items[index%items.length])?.focus()}
  if(e.key==='Enter'&&e.target===search){e.preventDefault();items[0]?.click()}
 }else if(e.key==='Escape'&&!$('dialog[open]')){
  const open=$('.nav-trigger[aria-expanded=true]')
  if(open){menus();open.focus()}else if(nav.classList.contains('open')){closeNav();$('#open-nav').focus()}
 }
})
document.addEventListener('focusin',e=>{if(!e.target.closest('.mast'))closeNav();else if(!e.target.closest('.menu'))menus()})
const presets=[
 ['Compare three print shops for an event','We need 120 posters delivered by Friday','A cost table and one recommendation'],
 ['Write a reminder for our beach cleanup','Volunteers should bring gloves and meet at the orange flag at 8 am','A friendly text message under 160 characters'],
 ['Plan a community workshop','We have 90 minutes, two speakers, and one room','A running order with a time for each activity']
]
function updateBuilder(){
 const box=$('.builder');if(!box)return
 const [task,context,format]=all('textarea',box).map(el=>el.value.trim().replace(/[.!?]+$/,''))
 for(let item of all('textarea',box)){item.style.height='auto';item.style.height=(item.scrollHeight+4)+'px'}
 const out=$('#prompt-text')
 out.textContent=task?[task+'.',context&&context+'.',format&&'Give me '+format.charAt(0).toLowerCase()+format.slice(1)+'.','Use only the information I provide. Ask me for any facts or source material you need before you begin.'].filter(Boolean).join(' '):'Describe a task to start building your prompt.'
 $('[data-copy="prompt-text"]').disabled=!task
}
document.addEventListener('input',e=>{if(e.target.closest('.builder')){all('[data-preset]').forEach(b=>b.setAttribute('aria-pressed','false'));updateBuilder()}})
function draft(form){
 const f=new FormData(form)
 const subject='Project inquiry | '+f.get('service')
 const body='Hi Jordy,\n\nI’m interested in '+f.get('service').toLowerCase()+'.\n\nHow it works today\n'+f.get('current').trim()+'\n\nWhat I’d like to change\n'+f.get('goal').trim()+'\n\nCould we talk about scope and pricing?'
 return {subject,body}
}
document.addEventListener('submit',e=>{
 if(e.target.id==='inquiry'){
  e.preventDefault();const {subject,body}=draft(e.target)
  track('inquiry_draft')
  location.href='mailto:jordy@jordysupport.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
 }
 if(e.target.classList.contains('signup-form')){
  e.preventDefault()
  track('signup_start')
  const form=e.target
  const status=form.parentElement.querySelector('.signup-status')||$('.signup-status',form)
  const button=form.querySelector('.signup-button')
  const fail="That didn't go through. Check the address and try again."
  if(button)button.disabled=true
  fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}})
   .then(r=>{if(!r.ok)throw new Error('Request failed');return r.json()})
   .then(d=>{
    if(d&&(d.status==='success'||d.subscription)){
     const inp=form.querySelector('.signup-input')
     if(inp)inp.value=''
     if(status)status.textContent='Done. Check your email to confirm your subscription.'
    }else if(status)status.textContent=fail
   })
   .catch(()=>{if(status)status.textContent=fail})
   .finally(()=>{if(status)status.hidden=false;if(button)button.disabled=false})
 }
})
document.addEventListener('click',async e=>{
 const a=e.target.closest('a'),b=e.target.closest('button')
 if(a){
  closeNav()
  if(a.hasAttribute('download'))track('download')
  if(a.protocol==='mailto:')track('contact_open')
  if(a.closest('.t-projects,.t-software,.t-cinema'))track('project_visit')
  if(file&&a.getAttribute('href').startsWith('#')&&!a.getAttribute('href').startsWith('#/')){
    e.preventDefault();const t=document.getElementById(a.hash.slice(1));t?.scrollIntoView();t?.focus({preventScroll:true});return
  }
  if(file&&a.hash===location.hash&&a.hash.startsWith('#/'))window.scrollTo(0,0)
  return
 }
 if(!e.target.closest('.mast'))closeNav()
 if(!b)return
 if(b.id==='open-nav'){$('#open-nav').setAttribute('aria-expanded',String(nav.classList.toggle('open')));menus();if(nav.classList.contains('open'))$('.nav-trigger',nav).focus();return}
 if(b.matches('.nav-trigger')){menus(b);const opening=b.nextElementSibling.hidden;b.nextElementSibling.hidden=!opening;b.setAttribute('aria-expanded',String(opening));return}
 if(b.id==='search')showSearch()
 if(b.matches('[data-top]')){window.scrollTo(0,0);$('.mast .brand').focus({preventScroll:true})}
 if(b.matches('[data-lesson]')){track('demo_open');window.startLesson()}
 if(b.matches('[data-clear],[data-preset]')){
   const values=presets[b.dataset.preset]||['','','']
   all('.builder textarea').forEach((el,i)=>el.value=values[i])
   all('[data-preset]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
   updateBuilder();if(b.hasAttribute('data-clear'))$('.builder textarea').focus()
 }
 if(b.hasAttribute('data-copy-code')){const pre=b.closest('.md-codeblock')?.querySelector('pre');if(pre){const ok=await copyText(pre.textContent,b);if(ok)track('prompt_copy')}}
 if(b.dataset.copy){const ok=await copyText(document.getElementById(b.dataset.copy).textContent,b);if(ok)track('prompt_copy')}
 if(b.hasAttribute('data-draft')){
  const f=b.form;if(!f.reportValidity())return
  const {subject,body}=draft(f);await copyText(subject+'\n\n'+body,b)
 }
 if(b.dataset.finish){
  let p=b.dataset.finish
  if(done.has(p))done.delete(p);else{done.add(p);track('guide_complete')}
  try{localStorage.setItem('js-guide-progress',JSON.stringify([...done]))}catch{}
  progress()
 }
})
let previousWidth=innerWidth
window.addEventListener('resize',()=>{if(previousWidth!==innerWidth){previousWidth=innerWidth;updateBuilder();closeNav()}})
window.addEventListener('pageshow',progress)
document.fonts.ready.then(updateBuilder)
let leaveTour
function render(first){
 if(leaveTour){leaveTour();leaveTour=null}
 let part
 if(file){
  const [p,anchor]=location.hash.slice(1).split('#')
  here=Object.hasOwn(file.pages,p)?p:'/';part=anchor||(!p.startsWith('/')?p:'')
  main.innerHTML=localize(file.pages[here])
  const info=window.indexData.find(x=>x.path===here)
  document.title=info.title+' | Jordy Support'
  $('meta[name=description]').content=info.desc
  $('dialog[open]')?.close()
  if(!first){main.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}
 }
 closeNav()
 for(let a of all('.mast nav a')){a.removeAttribute('aria-current');if(a.getAttribute('href')===href(here))a.setAttribute('aria-current','page')}
 updateBuilder();progress()
 if($('.tour'))leaveTour=window.initTour($('.tour'),part||location.hash.slice(1))
 else if($('.hero .landscape')){leaveTour=window.initLivingShore($('.hero'));if(part)requestAnimationFrame(()=>document.getElementById(part)?.scrollIntoView({behavior:'instant'}))}
 else if(part)requestAnimationFrame(()=>document.getElementById(part)?.scrollIntoView({behavior:'instant'}))
}
if(file){window.addEventListener('hashchange',()=>render(false));history.scrollRestoration='manual'}
render(true)
})()
