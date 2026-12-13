;(() => {
  window.initRuns = container => {
    const desk = container.querySelector('.runs')
    if (!desk) return
    const all = s => Array.from(desk.querySelectorAll(s))
    const one = s => desk.querySelector(s)
    const modes = all('[data-r-mode]')
    const records = all('[data-r-record]')
    const field = i => records[i].querySelector('[data-r-value]')
    const included = i => records[i].querySelector('[data-r-attached]')
    const trace = all('.r-trace li')
    const next = one('.r-next')
    const status = one('.r-sr')
    const stages = ['Ready', 'On hold', 'Your review', 'Complete']
    const money = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'})
    let mode = 0
    const states = ['ready', 'ready', 'ready']
    const reset = i => {
      const input = field(i)
      if (i === 1) input.value = '120'
      else input.selectedIndex = 0
      included(i).checked = true
      states[i] = 'ready'
    }
    const sample = () => {
      const input = field(mode)
      const v = input.value
      const missing = !included(mode).checked
      if (mode === 0) {
        const scope = [
          'Review the kitchen layout and scope of work.',
          'Review the site plan and proposed home.',
          'Review the roof area and proposed materials.'
        ][input.selectedIndex]
        return {
          first: ['Inquiry received', v + ' in North Port, Florida.'],
          check: ['Check project details', 'Look for the address, contact and scope.'],
          hold: missing && ['Address missing', 'Staff need the project location before review.', 'Restore address'],
          result: ['Details complete', 'Address, contact and scope are on file.'],
          human: ['Staff review', scope],
          finish: ['Project opened', v + ' added to the sample project list for document follow up.'],
          action: ['Check request', 'Confirm scope']
        }
      }
      if (mode === 1) {
        const n = input.valueAsNumber
        const valid = input.validity.valid && Number.isInteger(n)
        const total = valid ? money.format(n * 2.5) : ''
        return {
          first: ['Cut list received', valid ? 'Poplar S4S · ' + n + ' linear feet' : 'Poplar S4S · Length needed'],
          check: ['Calculate materials', 'Check the length and look up the sample rate.'],
          hold: !valid ? ['Check the length', 'Use a whole number from 1 to 9,999 feet.', 'Use 120 feet'] :
            missing && ['Rate missing', 'No price was assumed for this profile.', 'Restore rate'],
          result: ['Draft subtotal ' + total, n + ' ft × $2.50 per foot. Sample pricing only.'],
          human: ['Shop review', 'Check stock and terms before any quote goes out.'],
          finish: ['Review recorded', total + ' in materials. The draft stays with the shop until release.'],
          action: ['Build quote', 'Mark reviewed']
        }
      }
      return {
        first: ['Draft received', 'The draft says the road closes at ' + v + '.'],
        check: ['Check source', 'Compare the draft with the original advisory.'],
        hold: missing ? ['Source missing', 'The desk needs the original notice to check the story.', 'Attach notice'] :
          v !== '10 am' && ['Times disagree', 'The draft says ' + v + '. The notice says 10 am. Hold the story.', 'Use 10 am'],
        result: ['Source matches', 'Both the notice and the draft say 10 am.'],
        human: ['Editor review', 'Confirm the closure time before queuing this item.'],
        finish: ['Story queued', 'The 10 am closure is in the sample queue. Nothing was published.'],
        action: ['Check source', 'Queue story']
      }
    }
    function paint(announce = true) {
      const state = states[mode]
      const data = sample()
      const stage = ['ready', 'hold', 'review', 'done'].indexOf(state)
      const copy = [
        data.first,
        stage === 0 ? data.check : stage === 1 ? data.hold : data.result,
        stage === 3 ? data.finish : data.human
      ]
      const action = stage === 0 ? data.action[0] : stage === 1 ? data.hold[2] : stage === 2 ? data.action[1] : 'Reset sample'
      desk.dataset.runStage = state
      one('.r-status').textContent = stages[stage]
      next.querySelector('span').textContent = action
      modes.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === mode))
        records[i].hidden = i !== mode
      })
      trace.forEach((row, i) => {
        const flag = i === 0 || stage === 3 || (i === 1 && stage === 2) ? 'done' :
          i === 1 && stage === 1 ? 'hold' : i === 1 || stage === 2 ? 'next' : 'later'
        row.dataset.rState = flag
        if (flag === 'hold' || flag === 'next') row.setAttribute('aria-current', 'step')
        else row.removeAttribute('aria-current')
        row.querySelector('strong').textContent = copy[i][0]
        row.querySelector('p').textContent = copy[i][1]
      })
      if (announce) {
        const lines = stage === 0 ? [copy[0]] : stage === 2 ? copy.slice(1) : [copy[stage === 1 ? 1 : 2]]
        status.textContent = [stages[stage], ...lines.flat(), action].join('. ')
      }
    }
    modes.forEach((button, i) => {
      reset(i)
      button.onclick = () => { mode = i; paint() }
      field(i).oninput = included(i).oninput = () => {
        states[i] = 'ready'
        paint()
      }
    })
    next.onclick = () => {
      const current = states[mode]
      if (current === 'done') reset(mode)
      else if (current === 'review') states[mode] = 'done'
      else {
        if (current === 'hold') {
          if (mode === 1 && !field(mode).validity.valid) field(mode).value = '120'
          else if (!included(mode).checked) included(mode).checked = true
          else if (mode === 2) field(mode).selectedIndex = 0
        }
        states[mode] = sample().hold ? 'hold' : 'review'
      }
      paint()
    }
    paint(false)
  }
})();
