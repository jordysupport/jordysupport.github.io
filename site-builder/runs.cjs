const {svg}=require('./pages.cjs')
const desks=[
  {
    label:'Permit intake', icon:'clipboard-list', company:'Build Fast Permits', kind:'Sample request',
    brief:'North Port, FL · Contact on file',
    field:'Project scope', options:['Kitchen remodel','New home','Roof replacement'],
    attached:'Project address included', test:'Remove the address to test an incomplete request.'
  },
  {
    label:'Shop quoting', icon:'ruler', company:'Precision Cabinetry', kind:'Sample cut list',
    brief:'Poplar · Surfaced on four sides',
    field:'Length in linear feet', attached:'Use sample rate of $2.50 per foot', test:'Change the length or remove the sample rate.'
  },
  {
    label:'News publishing', icon:'newspaper', company:'SWFL Report', kind:'Sample advisory',
    brief:'County notice · Road closed from 10 am',
    field:'Closure time in draft', options:['10 am','8 am','2 pm'],
    attached:'Original notice attached', test:'Change the time to test a conflict with the source.'
  }
]
module.exports=()=>`<div class="runs">
  <div class="r-modes" role="group" aria-label="Choose a sample workflow">
    ${desks.map((d,i)=>`<button type="button" data-r-mode="${i}" aria-pressed="${i===0}">${svg(d.icon)}<span>${d.label.replace(' ','<br> ')}</span></button>`).join('')}
  </div>
  <div class="r-desk">
    <div class="r-inputs">
      ${desks.map((d,i)=>`<div class="r-record" data-r-record="${i}" ${i?'hidden':''}>
        <div class="r-kicker">${svg('paperclip')}${d.kind}</div>
        <strong class="r-business">${d.company}</strong>
        <p>${d.brief}</p>
        <label class="r-field">${d.field}
          ${d.options?`<select data-r-value>${d.options.map(o=>`<option>${o}</option>`).join('')}</select>`:'<input type="number" data-r-value value="120" min="1" max="9999" step="1" inputmode="numeric" required>'}
        </label>
        <label class="r-switch"><input data-r-attached type="checkbox" checked><span>${d.attached}</span></label>
        <p class="r-hint">${d.test}</p>
      </div>`).join('')}
    </div>
    <div class="r-report">
      <div class="r-summary"><span class="r-kicker">${svg('workflow')}Run log</span><span class="r-status"></span></div>
      <ol class="r-trace">
        ${[1,2,3].map(n=>`<li><span class="r-mark" aria-hidden="true"><b>${n}</b>${svg('check')}${svg('triangle-alert')}</span><div><strong></strong><p></p></div></li>`).join('')}
      </ol>
      <div class="r-actions">
        <button type="button" class="r-next"><span></span>${['play','wrench','user-check','rotate-ccw'].map(svg).join('')}</button>
        <span>Simulation only. No live changes.</span>
      </div>
      <div class="r-sr" role="status" aria-atomic="true"></div>
    </div>
  </div>
</div>`
