;(() => {
  const note = 'Venice Beach cleanup, Saturday at 8 am. Meet by the orange flag. We supply bags. Please bring your own gloves.'
  const bestPrompt = 'Use only this note. Write a short reminder with the time, meeting spot and what to bring.'
  const practicePrompt = bestPrompt + '\n\n' + note
  const beach = `<svg class="try-beach" viewBox="0 0 110 85" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="29" cy="30" r="13" fill="#ffcd65"/>
    <path d="M29 9V4M14 15l-4-4M7 30H2M43 15l4-4M51 30h5"/>
    <path d="M11 47q8 5 17 0 8 5 16 0 8 5 16 0M16 57q8 5 17 0 8 5 16 0"/>
    <path d="M28 74q31-27 75-7l-3 10H31" fill="#fffaf0" stroke="none"/>
    <path d="M23 73q37-26 80-6M42 77l9-2M75 72h5M68 63l3-54"/>
    <path d="M71 12C81 5 92 22 104 13L100 34C89 42 79 26 70 33Z" fill="#ff772d"/>
    <circle cx="71" cy="8" r="3" fill="#fffaf0"/>
  </svg>`
  const source = `<div class="try-note"><div><strong>Organizer’s note</strong><p>${note}</p></div>${beach}</div>`
  const lessons = [
    {
      title: 'Pick a prompt',
      intro: 'Which request will help an AI agent write an accurate reminder for volunteers?',
      choices: [
        [bestPrompt],
        ['Write a fun post about our beach cleanup. Add a few tips for first timers.', 'Extra tips could sound like official instructions. Try the prompt that limits the draft to the organizer’s facts.']
      ]
    },
    {
      title: 'Spot the mistake',
      intro: 'Even a specific prompt needs a fact check. Which line in this sample draft disagrees with the note?',
      choices: [
        ['Meet by the orange flag at Venice Beach on Saturday at 8 am.', 'The time and meeting spot both match. Check who supplies the equipment.'],
        ['We’ll have gloves for everyone.'],
        ['We’ll supply trash bags.', 'The organizer does supply bags. Check the other item volunteers need.']
      ]
    },
    {title: 'You caught it!'}
  ]
  const action = (label, name) => `<button type="button" class="try-${name}" data-action="${name}">${label}</button>`
  const exercise = (lesson) => `<p class="try-intro" id="try-intro">${lesson.intro}</p>
    ${source}
    <div class="try-options" role="group" aria-label="${lesson === lessons[0] ? 'Choose a prompt' : 'Choose a line in the practice draft'}">
      ${lesson.choices.map(([line], index) => `<button class="try-choice" type="button" data-index="${index}"><span class="try-letter" aria-hidden="true">${'ABC'[index]}</span><span>${line}</span></button>`).join('')}
    </div><p class="try-feedback" role="status"></p>`
  const finish = () => `<p class="try-intro" id="try-intro">The draft promised gloves. The organizer asked volunteers to bring their own.</p>
    <div class="try-note try-correct"><div><strong>Corrected reminder</strong>
      <p>Join the Venice Beach cleanup on Saturday at 8 am. Meet by the orange flag and bring your gloves. We’ll supply bags.</p>
    </div></div>
    <div class="try-tip"><img alt="" width="76" height="73"><p><strong>Try it again with your own notes.</strong> Give the agent a source and a clear job. Then check each claim before you share the draft.</p></div>
    <div class="try-actions">${action('Copy practice prompt', 'copy')}${action('Done', 'done')}</div>
    <p class="try-feedback" role="status"></p>`

  window.startLesson = () => {
    if (document.querySelector('dialog.try-dialog[open]')) return
    const opener = document.activeElement
    const dialog = document.createElement('dialog')
    dialog.className = 'try-dialog'
    dialog.setAttribute('aria-labelledby', 'try-title')
    dialog.setAttribute('aria-describedby', 'try-intro')
    dialog.innerHTML = `<div class="try-panel">
      <div class="try-top">
        <span class="try-count"></span>
        <div class="try-progress" aria-hidden="true"><i></i><i></i><i></i></div>
        <button type="button" class="try-close" data-action="close" aria-label="Close lesson">
          <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="m5.5 5.5 13 13m0-13-13 13"/></svg>
        </button>
      </div>
      <h2 class="try-title" tabindex="-1" autofocus id="try-title"></h2>
      <div class="try-content"></div>
    </div>`
    let step = 0
    const find = selector => dialog.querySelector(selector)
    const render = () => {
      const lesson = lessons[step]
      const count = `Step ${step + 1} of 3`
      find('.try-count').textContent = count
      dialog.querySelectorAll('.try-progress i').forEach((el, i) => el.classList.toggle('try-filled', i <= step))
      const title = find('.try-title')
      title.textContent = lesson.title
      title.setAttribute('aria-label', count + '. ' + lesson.title)
      find('.try-content').innerHTML = lesson.choices ? exercise(lesson) : finish()
      if (!lesson.choices) {
        find('.try-tip img').src = window.art('head')
        window.track?.('lesson_complete')
      }
      dialog.scrollTop = 0
      if (dialog.open) title.focus({preventScroll: true})
    }
    let outside = false
    dialog.addEventListener('pointerdown', event => { outside = event.target === dialog })
    dialog.addEventListener('click', async event => {
      if (outside && event.target === dialog) return dialog.close()
      const button = event.target.closest('button')
      if (!button) return
      const {action, index} = button.dataset
      if (action === 'close' || action === 'done') return dialog.close()
      if (action === 'copy') {
        try {
          const result = await window.copyText(practicePrompt, button)
          if (result === false) throw new Error()
        } catch {
          if (!dialog.open) return
          let fallback = find('.try-fallback')
          if (!fallback) {
            fallback = document.createElement('textarea')
            fallback.className = 'try-fallback'
            fallback.setAttribute('aria-label', 'Practice prompt')
            fallback.readOnly = true
            fallback.value = practicePrompt
            find('.try-content').append(fallback)
          }
          find('.try-feedback').textContent = 'Select and copy the practice prompt below.'
          fallback.focus()
          fallback.select()
        }
        return
      }
      if (index === undefined) return
      const [, hint] = lessons[step].choices[index]
      if (hint) {
        button.classList.add('try-retry')
        const feedback = find('.try-feedback')
        feedback.textContent = hint
        if (feedback.getBoundingClientRect().bottom > dialog.getBoundingClientRect().bottom) {
          feedback.scrollIntoView({block: 'nearest'})
        }
        return
      }
      ++step
      render()
    })
    dialog.addEventListener('close', () => {
      dialog.remove()
      if (!document.querySelector('.try-dialog[open]')) {
        document.documentElement.classList.remove('try-lock')
        if (opener?.isConnected) opener.focus({preventScroll: true})
      }
    }, {once: true})
    render()
    document.body.append(dialog)
    dialog.showModal()
    document.documentElement.classList.add('try-lock')
  }
})();
