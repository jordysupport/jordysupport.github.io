(() => {
  const projects = {
    cruz: [
      'A homeowner can start with an empty lot or a house they already love. Cruz walks through custom builds and remodeling separately, with room-by-room photography to help someone describe what they have in mind.',
      'An interactive 3D example home lets visitors turn the model and see how the rooms connect before discussing their own plans.'
    ],
    precision: [
      'A contractor with a cut list and a homeowner planning built-ins need different things from the same Port Charlotte shop. The site shows what Precision makes, from custom cabinets and stair parts to CNC-cut panels.',
      'Trade customers can also look up flat-pack cabinets, surfaced lumber and moulding profiles, then bring the shop their dimensions or a sample to match.'
    ],
    pansy: [
      'Chef Pansy Richardson’s Caribbean catering menu helps someone planning a gathering work out what to serve. Guests can browse dishes such as jerk chicken, oxtails and escovitch snapper, then select the ones they want to ask about.',
      'The selections carry into a food request, giving Pansy a starting point for the conversation about portions, availability and the event.'
    ],
    cruman: [
      'An uncomfortable room, a system that stopped running and a planned replacement lead to different conversations. Cruman Air’s site gives each a starting point and explains what matters in a home or a commercial property.',
      'The service form asks what help the visitor needs and leaves room to describe the symptom, the property or an airflow concern in their own words.'
    ],
    permits: [
      'Florida builders, tradespeople and owner-builders can see how a permit request moves from initial intake to issuance, and understand the difference between the service fee and local government fees.',
      'The inquiry collects the city or county, project scope and desired submission date, so the team knows which jurisdiction and schedule to discuss.'
    ],
    swfl: [
      'A regional newsroom turns public notices into local reading. A utility interruption, a meeting change and a school announcement each get their own story, with the place and timing visible up front.',
      'Readers can search the report or follow a community. A separate discovery map makes local parks, beaches and other places browseable by location.'
    ],
    tusk: [
      'TUSK follows the work of a web studio from finding a local business to invoicing a client. Its product site explains the handoff between territory search, website report cards, homepage mockups and outreach.',
      'A walkthrough follows one lead through the pipeline, showing where a website assessment and visual preview fit into the first conversation.'
    ],
    jordy: [
      'Jordy Support’s learning library teaches people to give an AI agent a useful task and inspect the result. A newcomer can start with meeting notes, while an experienced user can jump to prompt design and workflow planning.',
      'Free playbooks and downloads give readers something they can try in their own tools, then adapt for the next time the same job comes around.'
    ]
  };
  const workflows = {
    precision: ['quotes', 'Explore cabinet quoting'],
    permits: ['permits', 'Explore permit intake'],
    swfl: ['news', 'Explore the publishing workflow']
  };
  const dialog = document.getElementById('collection');
  const index = dialog.querySelector('.collection-index');
  const sheet = dialog.querySelector('.project-sheet');
  const title = sheet.querySelector('#project-title');
  const image = sheet.querySelector('.project-capture img');
  const visit = sheet.querySelector('.project-visit');
  const related = sheet.querySelector('.project-related');
  const back = sheet.querySelector('.project-back');
  const close = sheet.querySelector('.project-close');
  const cards = new Map(
    Array.from(index.querySelectorAll('.work')).map(card => [card.querySelector('a').id, card])
  );
  let current = null;
  let returnFocus = null;
  let indexScroll = 0;
  let fromIndex = false;
  let returnUrl = null;
  let leavingHistory = false;

  function show(key, trigger, options = {}) {
    const card = cards.get(key);
    if (!card || !projects[key]) return false;
    const external = card.querySelector('a');
    const name = card.querySelector('.work-name').textContent;
    const thumbnail = card.querySelector('img');
    const [copy, feature] = projects[key];
    if (!current) indexScroll = dialog.open ? dialog.scrollTop : 0;
    current = key;
    fromIndex = options.fromIndex ?? Boolean(trigger && index.contains(trigger));
    returnFocus = trigger || (fromIndex ? card.querySelector('button') : null);
    returnUrl = options.returnUrl ?? null;
    if (options.push) {
      returnUrl = location.href;
      history.pushState({ showcaseProject: key, fromIndex, returnUrl }, '', '#' + key);
    }
    title.textContent = name;
    sheet.querySelector('.project-category').textContent = card.querySelector('.work-category').textContent;
    sheet.querySelector('.project-copy').textContent = copy;
    sheet.querySelector('.project-feature').textContent = feature;
    image.src = thumbnail.src;
    image.alt = name + ' homepage';
    visit.href = external.href;
    visit.querySelector('span').textContent = 'Visit ' + name;
    visit.setAttribute('aria-label', 'Visit ' + name + ' (opens in a new tab)');
    const workflow = workflows[key];
    related.hidden = !workflow;
    if (workflow) {
      related.dataset.showWorkflow = workflow[0];
      related.querySelector('span').textContent = workflow[1];
    } else {
      delete related.dataset.showWorkflow;
    }
    back.hidden = !fromIndex;
    close.setAttribute('aria-label', fromIndex ? 'Close project details and return to site index' : 'Close project details');
    index.hidden = true;
    sheet.hidden = false;
    dialog.setAttribute('aria-labelledby', title.id);
    dialog.classList.add('showing-project');
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    title.focus({ preventScroll: true });
    return true;
  }

  function reset() {
    current = null;
    returnUrl = null;
    leavingHistory = false;
    sheet.hidden = true;
    index.hidden = false;
    dialog.classList.remove('showing-project');
    dialog.setAttribute('aria-labelledby', 'collection-heading');
  }

  function finish() {
    const target = returnFocus;
    const keepIndex = fromIndex;
    reset();
    if (keepIndex) {
      dialog.scrollTop = indexScroll;
    } else if (dialog.open) dialog.close();
    if (target?.isConnected) {
      target.focus({ preventScroll: true });
      // Fragment traversal can reset focus after the popstate listener completes.
      requestAnimationFrame(() => {
        if (!current && document.activeElement === document.body) target.focus({ preventScroll: true });
      });
    }
  }

  function dismiss() {
    if (!current || leavingHistory) return;
    if (returnUrl && history.state?.showcaseProject === current) {
      leavingHistory = true;
      history.back();
    } else {
      // A copied legacy link has no prior local project entry to return through.
      if (location.hash.slice(1) === current) history.replaceState(null, '', '#collection');
      finish();
    }
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-project]');
    if (trigger && cards.has(trigger.dataset.project)) {
      event.preventDefault();
      show(trigger.dataset.project, trigger, { push: true });
    }
  });
  dialog.addEventListener('click', event => {
    if (current && (event.target === dialog || event.target.closest('[data-project-dismiss]'))) {
      event.stopPropagation();
      dismiss();
    }
  });
  dialog.addEventListener('cancel', event => {
    if (!current) return;
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape' && current) {
      event.preventDefault();
      dismiss();
    }
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) reset();
  });
  // The tour restores old project hashes by focusing the original external link.
  index.addEventListener('focusin', event => {
    const key = event.target.id;
    if (!current && cards.has(key) && location.hash === '#' + key) {
      show(key, cards.get(key).querySelector('button'), { fromIndex: true });
    }
  });
  window.addEventListener('popstate', event => {
    if (current && location.href === returnUrl) {
      event.stopImmediatePropagation();
      finish();
      return;
    }
    const state = event.state;
    if (!cards.has(state?.showcaseProject)) return;
    event.stopImmediatePropagation();
    const key = state.showcaseProject;
    const trigger = state.fromIndex
      ? cards.get(key).querySelector('button')
      : document.querySelector('[data-project="' + key + '"]:not(.work-inspect)');
    show(key, trigger, { fromIndex: state.fromIndex, returnUrl: state.returnUrl });
  }, true);
  window.showcaseProjects = {
    open(key, trigger) { return show(key, trigger, { push: true }); },
    dismissForNavigation() {
      if (!current) return;
      reset();
      if (dialog.open) dialog.close();
    }
  };
})();
