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

const facilitySection = document.querySelector('#facilities');
const filters = document.querySelector('.filters');
const mobileToggle = document.querySelector('.mobile-toggle');
const mobileNav = document.querySelector('#mobile-nav');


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

function showRoute() {
  const legacy = {'#programme-football':'football','#programme-running':'athletics','#programme-languages':'language','#programme-martial-arts':'martial-arts'};
  if (Object.hasOwn(legacy,location.hash)) { location.replace(legacy[location.hash]+'.html'); return; }
  if (!location.hash.startsWith('#facility-')) return;
  const key = location.hash.slice(10);
  if (Object.hasOwn(facilities,key)) { selectFacility(key); facilitySection.scrollIntoView(); }
}
window.addEventListener('hashchange',showRoute);
showRoute();

function setupHeroMotion() {
  const video = document.querySelector('#hero-motion');
  const button = document.querySelector('#motion-toggle');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!video.canPlayType('video/mp4')) return;

  let enabled = false;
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
  video.addEventListener('pause', () => { video.classList.remove('has-frame'); updateControl(false); });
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
    enabled = false;
    video.classList.remove('has-frame');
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

setupHeroMotion();
