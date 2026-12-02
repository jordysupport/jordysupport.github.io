const workflows = {
  permits: {name:'Build Fast Permits', kind:'Incoming permit request', record:'Interior remodel in North Port', detail:'Project address and contact supplied', preview:['Inquiry received','Staff check scope','Tracked permit project'], steps:[
    ['Intake','Inquiry received','A contractor submits the project address, permit type and contact details.'],
    ['Review','Scope reviewed','Staff check the request and identify the documents needed for the permit.'],
    ['Handoff','Project opened','The reviewed inquiry becomes a project the team can track in its dashboard.']]},
  quotes: {name:'Precision Cabinetry', kind:'Trade order', record:'120 linear feet of poplar', detail:'S4S · Surfaced on four sides', preview:['Cut list received','Apply profile pricing','Draft for shop review'], steps:[
    ['Select','Materials selected','A trade buyer chooses a profile and enters the length needed.','Poplar S4S · 120 linear feet'],
    ['Quote','Draft prepared','Configured prices and quantities populate a draft for review.','Draft quote · awaiting review'],
    ['Review','Quote checked','The shop reviews terms and availability before any release.','Shop review · release pending']]},
  news: {name:'SWFL Report', kind:'Newsroom intake', record:'County road closure advisory', detail:'Public notice with the source attached', preview:['Advisory received','Check the source','Eligible story queued'], steps:[
    ['Collect','Source captured','A public advisory enters the newsroom with its original source.','Public notice · source attached'],
    ['Check','Story reviewed','The workflow checks source evidence and holds stories that need another look.','Editorial review · source check'],
    ['Publish','Story scheduled','An eligible story moves into the publication queue.','Website queue · scheduled item']]}
};
let currentCase = 'permits';
const stepButtons = [...document.querySelectorAll('[data-step]')];
const caseButtons = [...document.querySelectorAll('[data-case], [data-signal-case]')];
const signalSteps = [...document.querySelectorAll('[data-signal-step]')];
const signalOwner = document.querySelector('[data-signal-owner]');
const signalKind = document.querySelector('[data-signal-kind]');
const signalRecord = document.querySelector('[data-signal-record]');
const signalDetail = document.querySelector('[data-signal-detail]');
const signalWire = document.querySelector('.signal-wire i');
function showStep(n) {
  const flow = workflows[currentCase];
  const [,title,description,record] = flow.steps[n];
  document.querySelector('.workflow-box .eyebrow').textContent = flow.name + ' / Sample workflow';
  stepButtons.forEach((button,i) => {button.textContent=flow.steps[i][0];button.setAttribute('aria-pressed',i===n);});
  document.querySelector('.step-number').textContent = '0'+(n+1);
  document.querySelector('.flow-output h3').textContent = title;
  document.querySelector('.flow-output p').textContent = description;
  document.querySelector('.workflow-box img').hidden = Boolean(record);
  const sample = document.querySelector('.sample-record');
  sample.hidden = !record;
  sample.querySelector('strong').textContent = record || '';
}
function selectWorkflow(key) {
  const changed = currentCase !== key;
  currentCase = key;
  const flow = workflows[key];
  caseButtons.forEach(button => {
    button.setAttribute('aria-pressed', (button.dataset.case || button.dataset.signalCase) === key);
  });
  signalOwner.textContent = flow.name;
  signalKind.textContent = flow.kind;
  signalRecord.textContent = flow.record;
  signalDetail.textContent = flow.detail;
  signalSteps.forEach((button, index) => {
    button.querySelector('strong').textContent = flow.preview[index];
  });
  if (changed && !document.hidden && !document.querySelector('dialog[open]') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    signalWire.getAnimations().forEach(animation => animation.cancel());
    signalWire.animate([{transform:'scaleX(0)'}, {transform:'scaleX(1)'}], {duration:550, easing:'cubic-bezier(.2,.65,.25,1)'});
  }
  showStep(0);
}
stepButtons.forEach((button, index) => button.addEventListener('click', () => showStep(index)));
caseButtons.forEach(button => button.addEventListener('click', () => selectWorkflow(button.dataset.case || button.dataset.signalCase)));
document.addEventListener('showcase:workflow', event => {
  const key = event.detail?.key;
  if (Object.hasOwn(workflows, key)) selectWorkflow(key);
});
signalSteps.forEach((button, index) => button.addEventListener('click', () => showStep(index)));
const software = document.getElementById('software');
document.querySelector('[data-inspect-map]').addEventListener('click', () => {
  software.querySelector('[data-tool="maps"]').click();
  software.querySelector('[data-layer="zone"]').click();
});
software.addEventListener('click', event => {
  const tool = event.target.closest('button[data-tool]');
  if (tool) {
    software.querySelectorAll('[data-tool]').forEach(button => button.setAttribute('aria-pressed', button === tool));
    software.querySelectorAll('[data-panel]').forEach(panel => {panel.hidden = panel.dataset.panel !== tool.dataset.tool;});
    if (tool.dataset.tool !== 'vale') software.querySelector('video').pause();
  }
  const layer = event.target.closest('button[data-layer]');
  if (layer) {
    software.querySelectorAll('[data-layer]').forEach(button => button.setAttribute('aria-pressed', button === layer));
    software.querySelectorAll('[data-reading]').forEach(reading => {reading.hidden = reading.dataset.reading !== layer.dataset.layer;});
  }
});
const videoVisibility = new IntersectionObserver(entries=>{
  entries.forEach(entry=>{ if(!entry.isIntersecting) entry.target.pause(); });
});
document.querySelectorAll('video').forEach(video=>videoVisibility.observe(video));
