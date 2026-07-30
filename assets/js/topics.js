(function () {
  'use strict';
  const sections = [...document.querySelectorAll('.topics-topic')];
  const links = [...document.querySelectorAll('.topics-nav a')];
  function highlight(id) { links.forEach(link => { if (link.hash === '#' + id) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); }); }

  // Group blocks: each theme shows one group's post list at a time. Without JavaScript every list stays visible.
  function selectGroup(topic, groupId) {
    topic.querySelectorAll('.topics-card').forEach(card => card.setAttribute('aria-current', card.dataset.group === groupId ? 'true' : 'false'));
    topic.querySelectorAll('.topics-group').forEach(group => { group.hidden = group.id !== groupId; });
  }
  sections.forEach(topic => {
    const cards = [...topic.querySelectorAll('.topics-card')];
    if (!cards.length) return;
    selectGroup(topic, cards[0].dataset.group);
    cards.forEach(card => card.addEventListener('click', event => {
      event.preventDefault();
      selectGroup(topic, card.dataset.group);
      history.replaceState(null, '', '#' + card.dataset.group);
      const list = document.getElementById(card.dataset.group);
      if (list && list.getBoundingClientRect().top > innerHeight * 0.8) list.scrollIntoView({block: 'start', behavior: 'smooth'});
    }));
  });

  function reveal() {
    let id; try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
    const target = document.getElementById(id);
    if (!target) return;
    const section = target.closest('.topics-topic');
    if (!section) return;
    section.open = true; highlight(section.id);
    if (target.classList.contains('topics-group')) selectGroup(section, target.id);
    requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
  }
  // Native details remain usable without JavaScript. On mobile start with the first theme.
  if (matchMedia('(max-width: 767px)').matches) sections.forEach((section, index) => { section.open = index === 0; });
  links.forEach(link => link.addEventListener('click', () => { const target = document.getElementById(link.hash.slice(1)); if (target) { target.open = true; highlight(target.id); } }));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => a.boundingClientRect.top-b.boundingClientRect.top); if (visible[0]) highlight(visible[0].target.id); }, {rootMargin:'-100px 0px -50% 0px'});
    sections.forEach(section => observer.observe(section));
  }
  addEventListener('hashchange', reveal);
  highlight(sections[0]?.id); reveal();
})();
