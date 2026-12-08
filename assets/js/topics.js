(function () {
  'use strict';
  const page = document.querySelector('.topics-page');
  if (!page) return;
  const topics = [...page.querySelectorAll('.topics-topic')];
  const nav = page.querySelector('.topics-nav');
  const menu = nav.querySelector('.topics-nav-menu');
  const branches = [...nav.querySelectorAll('.topics-nav-branch')];
  const links = [...nav.querySelectorAll('a')];
  const selectedLabel = nav.querySelector('.topics-nav-selected');
  const mobile = matchMedia('(max-width: 767px)');

  function firstGroup(topic) {
    return topic.querySelector('.topics-group')?.id || null;
  }
  function select(topic, groupId, allGroups) {
    if (!topic) return;
    topics.forEach(item => { item.hidden = item !== topic; });
    topic.open = true;
    topic.querySelectorAll('.topics-group').forEach(group => {
      group.hidden = !allGroups && group.id !== groupId;
    });
    topic.querySelectorAll('.topics-card').forEach(card => {
      card.setAttribute('aria-current', !allGroups && card.dataset.group === groupId ? 'true' : 'false');
    });
    branches.forEach(branch => { branch.open = branch.dataset.topic === topic.id; });
    const currentId = allGroups || !groupId ? topic.id : groupId;
    links.forEach(link => {
      if (link.getAttribute('href') === '#' + currentId) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const groupHeading = groupId && !allGroups ? document.getElementById('heading-' + groupId) : null;
    selectedLabel.textContent = (groupHeading || topic.querySelector('h2'))?.textContent.trim() || '';
    page.classList.add('is-enhanced');
  }
  function saveHash(id) {
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + encodeURIComponent(id));
  }
  function showHash(scroll) {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) { id = ''; }
    const target = id ? document.getElementById(id) : null;
    const topic = target?.closest('.topics-topic');
    if (topic) {
      const isGroup = target.classList.contains('topics-group');
      select(topic, isGroup ? id : null, !isGroup);
      if (scroll) requestAnimationFrame(() => topic.scrollIntoView({ block: 'start' }));
    } else {
      const first = topics[0];
      if (first) select(first, firstGroup(first), false);
    }
  }
  branches.forEach(branch => {
    branch.querySelector('summary').addEventListener('click', event => {
      event.preventDefault();
      if (branch.open) { branch.open = false; return; }
      const topic = document.getElementById(branch.dataset.topic);
      const groupId = topic && firstGroup(topic);
      select(topic, groupId, false);
      saveHash(groupId || branch.dataset.topic);
    });
  });
  links.forEach(link => link.addEventListener('click', event => {
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    const topic = target?.closest('.topics-topic');
    if (!topic) return;
    event.preventDefault();
    const isGroup = target.classList.contains('topics-group');
    select(topic, isGroup ? id : null, !isGroup);
    saveHash(id);
    if (mobile.matches) {
      menu.open = false;
      topic.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }));
  page.querySelectorAll('.topics-card').forEach(card => card.addEventListener('click', event => {
    const topic = card.closest('.topics-topic');
    if (!topic) return;
    event.preventDefault();
    select(topic, card.dataset.group, false);
    saveHash(card.dataset.group);
  }));
  addEventListener('popstate', () => showHash(false));
  addEventListener('hashchange', () => showHash(false));
  if (mobile.matches) menu.open = false;
  mobile.addEventListener('change', event => { menu.open = !event.matches; });
  showHash(Boolean(location.hash));
})();
