'use strict';

const facilities = {
  football: {
    name: 'Football turf',
    description: 'A dedicated pitch for coaching, small-sided games and a spot for families to watch from the touchline.',
  },
  running: {
    name: 'Running circuit',
    description: 'An outdoor circuit for a warm-up jog, a first sprint or practising steady laps with a training group.',
  },
  languages: {
    name: 'Language classroom',
    description: 'Shared tables, a digital display and a conversation corner give learners room to practise speaking with a partner.',
  },
  cafe: {
    name: 'Public café',
    description: 'A neighbourhood café planned for anyone who wants a coffee, a comfortable seat or time with friends. Walk-in visitors will be welcome.',
  },
};

const programmes = {
  football: {
    name: 'Football',
    description: 'Find your feet on the pitch. The planned football sessions bring individual ball work into team drills and small-sided games.',
    focus: ['First touch and close control', 'Passing, movement and communication', 'Putting skills into play on the turf'],
  },
  running: {
    name: 'Athletics',
    description: 'Get to know your stride. The running programme is designed around technique and confidence, from a first warm-up to running a full lap.',
    focus: ['Warm-ups and running form', 'Sprint starts and acceleration', 'Pacing and endurance on the circuit'],
  },
  languages: {
    name: 'World languages',
    description: 'Practise a language by using it. Learners will listen, speak and work together in an interactive classroom built around everyday conversation.',
    focus: ['Pair and small-group conversation', 'Listening and interactive activities', 'Cultural exchange with visiting instructors'],
  },
};

const dialog = document.querySelector('#programme-dialog');
const closeButton = dialog.querySelector('.dialog-close');
const facilitySection = document.querySelector('#facilities');
const filters = document.querySelector('.filters');
const mobileToggle = document.querySelector('.mobile-toggle');
const mobileNav = document.querySelector('#mobile-nav');
let previousFocus = null;

function setMenu(open) {
  mobileNav.hidden = !open;
  mobileToggle.setAttribute('aria-expanded', String(open));
  mobileToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobileToggle.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}

mobileToggle.addEventListener('click', () => setMenu(mobileNav.hidden));
mobileNav.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !mobileNav.hidden) {
    setMenu(false);
    mobileToggle.focus();
  }
});
window.matchMedia('(min-width: 651px)').addEventListener('change', () => setMenu(false));

filters.hidden = false;
filters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  filters.querySelectorAll('button').forEach((option) => {
    option.setAttribute('aria-pressed', String(option === button));
  });
  document.querySelectorAll('.program').forEach((card) => {
    card.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== card.dataset.category;
  });
});

function selectFacility(key) {
  const facility = facilities[key];
  const image = document.querySelector('#facility-image');
  image.src = 'assets/' + key + '.webp';
  image.alt = 'Concept rendering of the planned ' + facility.name.toLowerCase() + '.';
  document.querySelector('#facility-name').textContent = facility.name;
  document.querySelector('#facility-caption').textContent = facility.description;
  document.querySelector('#facility-cafe-link').hidden = key !== 'cafe';
  document.querySelectorAll('.facility-list [data-facility]').forEach((link) => {
    if (link.dataset.facility === key) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}

function openProgramme(key, trigger) {
  const programme = programmes[key];
  if (!dialog.open) previousFocus = trigger || document.activeElement;
  document.querySelector('#dialog-title').textContent = programme.name;
  document.querySelector('#dialog-copy').textContent = programme.description;
  document.querySelector('#dialog-image').src = document.querySelector('#programme-' + key + ' img').src;
  const focus = document.querySelector('#dialog-focus');
  focus.replaceChildren(...programme.focus.map((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    return li;
  }));
  const facilityLink = document.querySelector('#dialog-facility');
  facilityLink.href = '#facility-' + key;
  facilityLink.dataset.facility = key;
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('modal-open');
  closeButton.focus({preventScroll: true});
}

function closeProgramme() {
  if (dialog.open) dialog.close();
  document.body.classList.remove('modal-open');
}

function dismissProgramme() {
  if (history.state?.programme) history.back();
  else {
    history.replaceState(null, '', '#programmes');
    closeProgramme();
    document.querySelector('#programmes').scrollIntoView();
  }
}

function showRoute(isInitial = false) {
  const route = location.hash.slice(1);
  const programme = route.startsWith('programme-') && route.slice(10);
  if (programme && Object.hasOwn(programmes, programme)) {
    openProgramme(programme);
    return;
  }
  closeProgramme();
  const facility = route.startsWith('facility-') && route.slice(9);
  if (facility && Object.hasOwn(facilities, facility)) {
    selectFacility(facility);
    if (isInitial || !history.state?.stayInGallery) facilitySection.scrollIntoView();
  }
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('[data-open], [data-programme], [data-facility]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const programme = link.dataset.open || link.dataset.programme;
  const facility = link.dataset.facility;
  event.preventDefault();
  if (programme) {
    const hash = '#programme-' + programme;
    if (location.hash !== hash) history.pushState({programme: true}, '', hash);
    openProgramme(programme, link);
  } else if (facility) {
    const fromDialog = dialog.open;
    const stayInGallery = Boolean(link.closest('.facility-list'));
    closeProgramme();
    const hash = '#facility-' + facility;
    if (fromDialog) history.replaceState(null, '', hash);
    else if (location.hash !== hash) history.pushState({stayInGallery}, '', hash);
    selectFacility(facility);
    if (!stayInGallery) {
      facilitySection.scrollIntoView();
      document.querySelector('.facility-list [aria-current="true"]').focus({preventScroll: true});
    }
  }
});

dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  dismissProgramme();
});
dialog.addEventListener('close', () => {
  document.body.classList.remove('modal-open');
  if (location.hash.startsWith('#facility-')) return;
  if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({preventScroll: true});
});
closeButton.addEventListener('click', dismissProgramme);
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dismissProgramme();
});
window.addEventListener('hashchange', () => showRoute());
showRoute(true);

function setupHeroMotion() {
  const video = document.querySelector('#hero-motion');
  const button = document.querySelector('#motion-toggle');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!video.canPlayType('video/mp4')) return;

  let enabled = !preference.matches && !navigator.connection?.saveData;
  let inView = false;
  button.hidden = false;
  function updateControl(playing) {
    const action = playing ? 'Pause' : 'Play';
    button.setAttribute('aria-label', action + ' background motion');
    button.querySelector('span').textContent = action + ' motion';
    button.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
  }
  function syncPlayback() {
    if (!enabled || !inView || document.hidden) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.file;
    video.play().catch((error) => {
      if (error.name !== 'AbortError') updateControl(false);
    });
  }
  video.addEventListener('playing', () => {
    video.classList.add('has-frame');
    updateControl(true);
  });
  video.addEventListener('pause', () => updateControl(false));
  video.addEventListener('error', () => {
    button.hidden = true;
    video.classList.remove('has-frame');
  });
  button.addEventListener('click', () => {
    enabled = video.paused;
    inView = true;
    syncPlayback();
  });
  preference.addEventListener('change', () => {
    enabled = !preference.matches && !navigator.connection?.saveData;
    if (!enabled) video.classList.remove('has-frame');
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    }).observe(document.querySelector('.hero'));
  } else {
    inView = true;
    syncPlayback();
  }
}

function setupCafeFilm() {
  const video = document.querySelector('#cafe-film');
  const launch = document.querySelector('.film-launch');
  if (!video.canPlayType('video/mp4')) return;
  video.controls = false;
  launch.hidden = false;
  launch.addEventListener('click', async () => {
    video.controls = true;
    try {
      if (video.ended) video.currentTime = 0;
      await video.play();
      launch.hidden = true;
      video.focus({preventScroll: true});
    } catch {
      launch.hidden = true;
    }
  });
  video.addEventListener('ended', () => {
    video.controls = false;
    launch.hidden = false;
    if (document.activeElement === video) launch.focus({preventScroll: true});
  });
}
setupHeroMotion();
setupCafeFilm();
