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
  const viewButtons = [...page.querySelectorAll('.topics-view-button')];
  const mobile = matchMedia('(max-width: 767px)');
  const viewStorageKey = 'gongsoonyee:topics:view';
  const allLink = nav.querySelector('.topics-nav-all');
  topics.forEach(topic => {
    const countLabel = topic.querySelector(':scope > summary .topics-count');
    if (countLabel) countLabel.dataset.total = countLabel.textContent;
  });

  function selectAll() {
    page.dataset.scope = 'all';
    topics.forEach(topic => {
      topic.hidden = false;
      topic.open = true;
      topic.querySelectorAll('.topics-group').forEach(group => { group.hidden = false; });
      topic.querySelectorAll('.topics-card').forEach(card => card.setAttribute('aria-current', 'false'));
      const countLabel = topic.querySelector(':scope > summary .topics-count');
      if (countLabel && countLabel.dataset.total) countLabel.textContent = countLabel.dataset.total;
    });
    branches.forEach(branch => { branch.open = false; });
    links.forEach(link => {
      if (link === allLink) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    selectedLabel.textContent = '전체 보기';
    page.classList.add('is-enhanced');
  }

  function setView(view, persist) {
    const nextView = view === 'card' ? 'card' : 'list';
    page.dataset.view = nextView;
    viewButtons.forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.view === nextView ? 'true' : 'false');
    });
    if (persist) {
      try { localStorage.setItem(viewStorageKey, nextView); } catch (_) { /* Storage may be unavailable. */ }
    }
  }

  function select(topic, groupId, allGroups) {
    if (!topic) return;
    page.dataset.scope = 'topic';
    topics.forEach(item => { item.hidden = item !== topic; });
    topic.open = true;
    const selectedGroup = !allGroups && groupId ? document.getElementById(groupId) : null;
    topic.querySelectorAll('.topics-group').forEach(group => {
      group.hidden = !allGroups && group.id !== groupId;
    });
    topic.querySelectorAll('.topics-card').forEach(card => {
      card.setAttribute('aria-current', !allGroups && card.dataset.group === groupId ? 'true' : 'false');
    });
    const count = selectedGroup
      ? selectedGroup.querySelectorAll('.topics-post-list > li').length
      : topic.querySelectorAll('.topics-post-list > li').length;
    const countLabel = topic.querySelector(':scope > summary .topics-count');
    if (countLabel) countLabel.textContent = count + '편';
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
      if (isGroup) setView('list', false);
      select(topic, isGroup ? id : null, !isGroup);
      if (scroll) requestAnimationFrame(() => topic.scrollIntoView({ block: 'start' }));
    } else {
      selectAll();
      if (scroll) requestAnimationFrame(() => page.querySelector('.topics-content').scrollIntoView({ block: 'start' }));
    }
  }
  branches.forEach(branch => {
    branch.querySelector('summary').addEventListener('click', event => {
      event.preventDefault();
      if (branch.open) { branch.open = false; return; }
      const topic = document.getElementById(branch.dataset.topic);
      select(topic, null, true);
      saveHash(branch.dataset.topic);
    });
  });
  links.forEach(link => link.addEventListener('click', event => {
    const id = link.getAttribute('href').slice(1);
    if (link === allLink) {
      event.preventDefault();
      selectAll();
      saveHash('all');
      if (mobile.matches) menu.open = false;
      page.querySelector('.topics-content').scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(id);
    const topic = target?.closest('.topics-topic');
    if (!topic) return;
    event.preventDefault();
    const isGroup = target.classList.contains('topics-group');
    if (isGroup) setView('list', true);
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
    setView('list', true);
    select(topic, card.dataset.group, false);
    saveHash(card.dataset.group);
  }));
  viewButtons.forEach(button => button.addEventListener('click', () => {
    setView(button.dataset.view, true);
    if (button.dataset.view === 'card' && page.dataset.scope === 'all') {
      selectAll();
    } else if (button.dataset.view === 'card') {
      const visibleTopic = topics.find(topic => !topic.hidden);
      if (visibleTopic) {
        select(visibleTopic, null, true);
        history.replaceState(null, '', '#' + encodeURIComponent(visibleTopic.id));
      }
    }
  }));
  addEventListener('popstate', () => showHash(false));
  addEventListener('hashchange', () => showHash(false));
  if (mobile.matches) menu.open = false;
  mobile.addEventListener('change', event => { menu.open = !event.matches; });
  let savedView = 'list';
  try { savedView = localStorage.getItem(viewStorageKey) || 'list'; } catch (_) { /* Use the default. */ }
  setView(savedView, false);
  showHash(Boolean(location.hash));
})();
