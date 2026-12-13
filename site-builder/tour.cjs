const fs=require('fs')
const {esc,svg,img,add,external}=require('./pages.cjs')
const sites=Object.entries(require('./cases.json'))
const stages=[
 ['Dock','Southwest Florida','The studio','after dark.','Visit eight websites, run a sample job, and follow a short film from script to screen.','Enter the studio','arrow-right','waves'],
 ['Websites','The design desk','Eight sites.','Eight stories.','Walk through a kitchen, build a catering menu, or find a trail along the Gulf. See what each site lets someone do.','Browse all eight','panels-top-left','monitor'],
 ['Automation','The sorting room','Pick an','envelope.','Try a permit request, a cabinet quote, or a news update. Leave out a detail and see where the work stops.','Run a sample','play','workflow'],
 ['Software','The chart room','Read the','coast.','Check a point on Charlotte Harbor, watch VALE respond to music, or follow a website lead through TUSK.','Explore the tools','map','compass'],
 ['Video','The screening room','From script','to screen.','An unused quote becomes a 14-second film. Watch the finished Short and see how it was made.','Play the film','circle-play','film'],
 ['Contact','First light','What could','we build?','Show us a website that needs work, or tell us about a task that keeps repeating. We’ll start there.','Work with us','arrow-up-right','mail']
]
const el=(name,label,extra='')=>`<button class="t-circle" aria-label="${label}" ${extra}>${svg(name)}</button>`
const go=(i,label)=>`<button class="t-cta" data-to="${i}">${label} ${svg('arrow-right')}</button>`
const enter=(i,label,icon)=>`<button class="t-cta" data-open-room="${i}">${label} ${svg(icon)}</button>`
function monitor(){
 const deck=sites.map(([id,s])=>({id,name:s.name.replace(' & Millworks','')}))
 return `<div class="t-crt" data-deck="${esc(JSON.stringify(deck))}">
 <button class="t-glass" data-open-room="1" aria-label="Open Cruz Developments"><img class="t-channel" src="/assets/cruz.webp" alt=""></button></div>
 <div class="t-tuner">
 ${el('chevron-left','Previous site on the monitor','data-tune="-1"')}
 <button class="t-screen-title" data-open-room="1"><span class="t-position">01 / 08</span><span aria-live="polite">Cruz Developments</span> ${svg('arrow-up-right')}</button>
 ${el('chevron-right','Next site on the monitor','data-tune="1"')}
 </div>`
}
function envelopes(){
 return [['Permit intake','clipboard-list'],['Shop quote','ruler'],['News update','newspaper']].map(([name,icon],k)=>`<button class="t-letter" data-open-room="2" data-letter="${k}" aria-label="${name}"><span>${svg(icon)}</span><strong>${name}</strong></button>`).join('')
}
function chapter([name,eyebrow,line1,line2,para,action,ico,mark],i){
 const heading=i?'h2':'h1'
 return `<section class="t-scene ts-${i}" data-scene="${i}" ${i?'inert aria-hidden="true"':''}>
 <div class="t-camera"><div class="t-view">${img('scene-'+i,'','t-art',i<2)}</div>${i===3?'<i aria-hidden="true" class="t-scanner"></i>':i===4?'<i aria-hidden="true" class="t-beam"></i>':i===2?'<i aria-hidden="true" class="t-glow"></i>':''}${i===1?monitor():i===2?envelopes():''}</div><div class="t-shade"></div>
 <div class="t-copy"><div class="t-label">${svg(mark)}${eyebrow}</div>
 <${heading}><span class="t-line">${line1}</span><br><em>${line2}</em></${heading}>
 <p>${para}</p><div class="t-controls">${!i?go(1,action):i===5?`<a class="t-cta" href="/consulting/">${action} ${svg(ico)}</a>`:enter(i,action,ico)}
 ${!i?`<button class="t-watch" aria-pressed="false">${svg('circle-play')}${svg('circle-stop')}<span>Play tour</span></button>`:i===5?`<button class="t-scroll-cue" data-to="0">${svg('rotate-ccw')}Replay</button>`:`<button class="t-scroll-cue" data-to="${i+1}">Next room ${svg('arrow-down')}</button>`}</div></div>
 ${i===1||i===2||i===5?'':`<button class="t-hotspot" ${i?`data-open-room="${i}"`:'data-to="1"'} aria-label="${action} from the illustration"><span>${svg(i===4?'play':i===0?'arrow-right':'plus')}</span><strong>${action}</strong></button>`}
 </section>`
}
function projects(){
 return `<div class="t-browser"><div class="t-sites" aria-label="Choose a website">${sites.map(([id,s],i)=>`<button data-project="${i}" aria-pressed="${!i}">${img(id,'')}<span>${esc(s.name.replace(' & Millworks',''))}</span></button>`).join('')}</div>
 <div class="t-case-area">
 <div class="t-devices"><div class="t-case-count"><button aria-label="Previous website" data-cycle="-1">${svg('chevron-left')}</button><span>1 / 8</span><button aria-label="Next website" data-cycle="1">${svg('chevron-right')}</button></div>
 <div><button data-device="desktop" aria-pressed="true">${svg('monitor')}Desktop</button><button data-device="phone" aria-pressed="false">${svg('smartphone')}Phone</button></div></div>
 <div class="t-projects" aria-live="polite">${sites.map(([id,s],i)=>`<article class="t-project" ${i?'hidden':''}>
 <button class="t-shot" aria-label="Enlarge ${esc(s.name)} preview" data-enlarge>${img(id,s.name+' desktop view','t-wide') }${img(id+'-phone',s.name+' mobile view','t-phone')}<span>${svg('maximize-2')}</span></button>
 <div class="t-case-text"><div class="t-kicker">${esc(s.sector)}</div><h3>${esc(s.name)}</h3><h4>${esc(s.hook)}</h4><p>${esc(s.problem)}</p><p>${esc(s.solution)}</p>
 <p class="t-tip">${svg('mouse-pointer-2')}<span>${esc(s.explore)}</span></p><div class="t-go">${id==='jordy'?`<a class="btn small" href="${s.deepUrl}">${s.action} ${svg('arrow-right')}</a>`:external(s.deepUrl,s.action,'btn small')}${external(s.url,'Live site')}</div></div></article>`).join('')}</div></div></div>`
}
const more=(uri,text)=>external(uri,text,'textlink')
function chart(){
 let points=require('./survey-points.json')
 const outline=fs.readFileSync('harbor.svg','utf8').replace(/^.*?<svg/s,'<svg').replace('<svg ','<svg aria-hidden="true" ')
 return `<div class="t-geo"><div class="t-map"><div class="t-chart">${outline}
 ${points.map((pt,i)=>`<button class="t-pin" style="left:${pt.x/6.4}%;top:${pt.y/4.2}%" aria-pressed="${!i}" aria-label="${i+1}. ${esc(pt.name)}" data-station="${i}">${i+1}</button>`).join('')}<span class="t-north">${svg('navigation-2')}N</span></div>
 <div class="t-stations">${points.map((pt,i)=>`<button data-station="${i}" aria-pressed="${!i}">${i+1}. ${esc(pt.name)}</button>`).join('')}</div></div>
 <div class="t-facts"><span class="t-kicker">FloodCheck · Sample lookup</span><div aria-live="polite">${points.map((p,i)=>`<div class="t-place" ${i?'hidden':''}><h3>${esc(p.name)}</h3><p class="t-lat">${(+p.lat).toFixed(4)}° N &nbsp; ${Math.abs(p.lon).toFixed(4)}° W</p>
 <dl><div><dt>FEMA map</dt><dd>${esc([p.zone,p.subtype].filter(Boolean).join(' · ')||'No result')}</dd></div><div><dt>USGS elevation</dt><dd>${Number.isFinite(p.elevationFt)?p.elevationFt+' ft':'Unavailable'}</dd></div></dl>
 <div class="t-refs">${p.femaUrl?more(p.femaUrl,'FEMA record'):''}${p.usgsUrl?more(p.usgsUrl,'USGS record'):''}</div></div>`).join('')}</div>
 <p>Pick a marker to compare public map records. Storm surge is a separate modeled scenario. ${more('https://www.nhc.noaa.gov/nationalsurge/','NOAA surge maps')}</p>
 <small>Saved examples · December 2026. For demonstration only. Check official maps for decisions about property or safety.</small>
 ${more('https://floodcheck.us/','FloodCheck')}</div></div>`
}
const player=(url,title,poster)=>`<div class="t-player"><video controls playsinline preload="none" poster="${poster}" data-video="${url}" aria-label="${title}"></video><p class="t-video-note" hidden>Connect to the internet to play the original. ${more(url,'Open the video')}</p></div>`
function tools(){
 return `<div class="t-software"><div class="t-tabs">${['FloodCheck','VALE','TUSK'].map((n,i)=>`<button aria-pressed="${!i}" data-tool="${i}">${n}</button>`).join('')}</div>
 <section class="t-tool">${chart()}</section><section class="t-tool" hidden><div class="t-feature">${player('/assets/vale-demo/vale-cosmos-demo-silent.mp4','VALE COSMOS silent demo','/assets/vale-demo/vale-cosmos-hero.webp')}<div><span class="t-kicker">Voice interface · Windows</span><h3>VALE</h3><p>Hold Right Ctrl to speak, then let go to hear a reply. The desktop can show captions, playback controls, and a field of particles that moves with the music.</p><p>This silent screen recording shows COSMOS, one of the four visual modes.</p><a href="/vale/" class="btn small">Explore VALE ${svg('arrow-right')}</a></div></div></section>
 <section class="t-tool" hidden><div class="t-feature"><figure>${img('tusk','TUSK web studio software')}<div class="t-pipe">${['Lead','Review','Proposal','Invoice'].map((s,i)=>`<button data-flow="${i}" aria-pressed="${!i}">${s}</button>`).join('')}</div></figure><div><span class="t-kicker">TUSK · Example lead</span><h3>From lead to invoice</h3><p>Follow a fictional studio through a website sale. Choose a stage to inspect the record.</p>
 <div class="t-flow" aria-live="polite">${[['First call','A kayak outfitter wants more visitors to find its rental hours on a phone. Save the request and the date for a follow up.'],['Site review','The hours are buried in a brochure. Attach the review to the lead and sketch a mobile layout that puts the schedule beside the booking link.'],['Proposal','Keep the mockup, scope, and estimate with the conversation so the next call starts with the same plan.'],['Invoice','When the agreed work is complete, prepare the invoice from the same project record. Check the amount and recipient before sending.']].map(([t,d],i)=>`<div ${i?'hidden':''}><strong>${t}</strong><p>${d}</p></div>`).join('')}</div>
 ${more('https://tuskcrm.com/','Visit TUSK')}</div></div></section></div>`
}
function video(){
 const cuts=[['Script','A scheduled job checks the quote history and selects an unused passage. It prepares the script, title, and description together.'],['Presenter','The job pairs the words with a voice and presenter. For this Short, HeyGen rendered the performance from those directions.'],['Review','The system waits for a finished file and checks the media before upload. An uncertain result is flagged for a person to inspect.'],['Release','After YouTube confirms the upload, the system records the receipt, marks the quote as used, and shares the watch link with the team.']]
 return `<div class="t-cinema">${player('/showcase/media/aristotle.mp4','Aristotle on the Fear You Avoid','/showcase/media/content-aristotle-poster.webp')}
 <div><span class="t-kicker">Philosophers Daily Encouragement</span><h3>Aristotle on the Fear You Avoid</h3><p>The finished Short runs for 14 seconds. Follow the job that produced it.</p><div class="t-cuts">${cuts.map(([name,d],i)=>`<details name="filmstep" ${!i?'open':''}><summary><span>0${i+1}</span>${name} ${svg('plus')}</summary><p>${d}</p></details>`).join('')}</div>${more('https://youtube.com/shorts/97Rx21HOkn0','Watch on YouTube')}</div></div>`
}
function tour(){
 return `<div class="tour">
 <div class="t-window" tabindex="0" role="region" aria-label="Studio tour. Scroll or use arrow keys to explore.">
 <div class="t-film">
 ${stages.map((_,i)=>`<div aria-hidden="true" class="t-stop" style="top:${i*100/6}%"></div>`).join('')}
 <div class="t-stage">${stages.map(chapter).join('')}<svg class="t-iris" aria-hidden="true" fill="none" stroke="#ffdfa0"><g><circle r="1" stroke-width="2.2" vector-effect="non-scaling-stroke"/><circle r=".985" stroke-opacity=".7" stroke-width="1" vector-effect="non-scaling-stroke"/><circle r=".973" stroke-width="6" stroke-dasharray="1.6 11" vector-effect="non-scaling-stroke"/></g></svg></div>
 </div></div>
 <div class="t-timer-bar" aria-hidden="true"><i class="t-timer"></i></div><header class="t-top"><a class="t-logo" href="/" aria-label="JordySupport home">${svg('sunset')}<span>JordySupport</span></a><div class="t-utils">
 <button class="t-freeze t-circle" title="Pause animation" aria-label="Pause animation" aria-pressed="false">${svg('pause')}${svg('play')}</button>
 <button class="t-sound" aria-label="Sound off, coastal ambience" aria-pressed="false">${svg('volume-x')}${svg('volume-2')}<span>Sound off</span></button>
 <button class="t-directory" data-open-room="1">${svg('layout-grid')}<span>Site index</span></button>${el('x','Exit tour','data-exit-tour')}</div></header>
 <div class="t-bottom"><div class="t-chapter"><span class="t-no">01</span><span>/ 06</span><span class="t-at" role="status" aria-live="polite" aria-atomic="true">Dock room, 1 of 6</span></div>
 <nav aria-label="Tour chapters" class="t-trail"><div class="t-wire"><i></i></div>${stages.map(([name],i)=>`<button aria-label="${name}" data-to="${i}" ${i===0?'aria-current="step"':''}><i></i><span>${name}</span></button>`).join('')}</nav>
 <div class="t-arrows">${el('arrow-left','Previous room','data-delta="-1" disabled')}${el('arrow-right','Next room','data-delta="1"')}</div></div>
 <dialog class="t-panel" aria-labelledby="t-title"><div class="t-bar"><h2 id="t-title"></h2>${el('x','Return to tour','data-exit-panel')}</div><div class="t-pane"></div></dialog>
 <dialog class="t-zoom" aria-label="Full website capture"><div>${el('x','Close enlarged view','data-exit-zoom')}</div></dialog>
 <template id="room-1">${projects()}</template><template id="room-2">${require('./runs.cjs')()}</template><template id="room-3">${tools()}</template><template id="room-4">${video()}</template>
 </div>`
}
add('/showcase/','The studio after dark','Tour eight websites, test three sample automations, inspect a map of Charlotte Harbor, and watch a published Short come together.',tour(),'Studio')
