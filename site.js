const stage = document.querySelector('.stage');
const play = document.querySelector('.reel-play');
const film = document.querySelector('.stage-film');
const motion = document.querySelector('.stage-motion');
const music = document.querySelector('.ambient-score');
const sound = document.querySelector('.stage-sound');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let backgroundEnabled = !reducedMotion.matches && !navigator.connection?.saveData;
let stageVisible = true;
let activeReel = null;

function playBackground() {
  if (!stageVisible || document.hidden || activeReel) return;
  if (!film.getAttribute('src')) film.src = film.dataset.src;
  film.play().catch(() => {
    motion.textContent = 'Play background';
  });
}

film.addEventListener('playing', () => {
  film.classList.add('is-visible');
  motion.textContent = 'Pause background';
});
film.addEventListener('pause', () => {
  motion.textContent = 'Play background';
});
film.addEventListener('error', () => {
  motion.hidden = true;
  film.classList.remove('is-visible');
});
motion.hidden = false;
function syncBackground() {
  if (backgroundEnabled && stageVisible && !document.hidden && !activeReel) playBackground();
  else film.pause();
}

motion.addEventListener('click', () => {
  backgroundEnabled = film.paused;
  syncBackground();
});
const stageObserver = new IntersectionObserver(([entry]) => {
  stageVisible = entry.isIntersecting;
  syncBackground();
});
stageObserver.observe(stage);
document.addEventListener('visibilitychange', syncBackground);
reducedMotion.addEventListener('change', (event) => {
  if (event.matches) {
    backgroundEnabled = false;
    syncBackground();
  }
});

sound.hidden = false;
music.addEventListener('playing', () => sound.setAttribute('aria-pressed', 'true'));
music.addEventListener('pause', () => sound.setAttribute('aria-pressed', 'false'));
music.addEventListener('error', () => {
  sound.setAttribute('aria-pressed', 'false');
  sound.disabled = true;
});
sound.addEventListener('click', () => {
  if (music.paused) {
    if (!music.getAttribute('src')) music.src = music.dataset.src;
    music.volume = .62;
    music.play().catch(() => sound.setAttribute('aria-pressed', 'false'));
  } else {
    music.pause();
  }
});

play.addEventListener('click', () => {
  if (activeReel) return;
  film.pause();
  music.pause();
  const player = document.createElement('iframe');
  player.title = 'Timotius Jeremy | Design in Motion showreel';
  player.src = 'https://www.youtube-nocookie.com/embed/B3zRo_n6jt4?autoplay=1';
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  player.allowFullscreen = true;
  const close = document.createElement('button');
  close.className = 'close-reel';
  close.type = 'button';
  close.textContent = 'Close showreel';
  close.addEventListener('click', () => {
    player.remove();
    close.remove();
    activeReel = null;
    stage.classList.remove('is-playing');
    syncBackground();
    play.focus();
  });
  activeReel = player;
  stage.classList.add('is-playing');
  stage.append(player, close);
  close.focus();
});

const viewfinder = stage.querySelector('.viewfinder');
const finePointer = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 701px)');
let pointerFrame = 0;
let pendingPointer = null;

function resetViewfinder() {
  if (pointerFrame) cancelAnimationFrame(pointerFrame);
  pointerFrame = 0;
  pendingPointer = null;
  stage.classList.remove('is-tracking');
  stage.style.removeProperty('--pan-x');
  stage.style.removeProperty('--pan-y');
  viewfinder.style.removeProperty('transform');
}

function placeViewfinder() {
  pointerFrame = 0;
  if (!pendingPointer || activeReel || reducedMotion.matches || !finePointer.matches) return;
  const rect = stage.getBoundingClientRect();
  const x = Math.min(rect.width, Math.max(0, pendingPointer.clientX - rect.left));
  const y = Math.min(rect.height, Math.max(0, pendingPointer.clientY - rect.top));
  if (!rect.width || !rect.height) return;
  stage.style.setProperty('--pan-x', `${((x / rect.width) - .5) * -32}px`);
  stage.style.setProperty('--pan-y', `${((y / rect.height) - .5) * -22}px`);
  viewfinder.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  stage.classList.add('is-tracking');
}

stage.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch' || activeReel || reducedMotion.matches || !finePointer.matches) return;
  if (event.target.closest('.hero-intro, .stage-bottom')) {
    resetViewfinder();
    return;
  }
  pendingPointer = {clientX: event.clientX, clientY: event.clientY};
  if (!pointerFrame) pointerFrame = requestAnimationFrame(placeViewfinder);
}, {passive: true});
stage.addEventListener('pointerleave', resetViewfinder);
stage.addEventListener('pointercancel', resetViewfinder);
play.addEventListener('click', resetViewfinder);
finePointer.addEventListener('change', resetViewfinder);
reducedMotion.addEventListener('change', resetViewfinder);

const filters = document.querySelector('.project-filters');
const buttons = [...filters.querySelectorAll('button')];
const projects = [...document.querySelectorAll('.project')];
const status = document.querySelector('#filter-status');
const archive = document.querySelector('.work-archive');
const archiveItems = [...archive.querySelectorAll('.archive-item')];

function filterProjects(active) {
  const category = active.dataset.filter;
  buttons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button === active));
  });
  let count = 0;
  for (const project of projects) {
    project.hidden = category !== 'all' && project.dataset.category !== category;
    if (!project.hidden) count++;
  }
  let archiveCount = 0;
  for (const item of archiveItems) {
    item.hidden = category !== 'all' && item.dataset.category !== category;
    if (!item.hidden) archiveCount++;
  }
  archive.hidden = archiveCount === 0;
  count += archiveCount;
  status.textContent = count === 1 ? 'Showing one project' : `Showing ${count} projects`;
}
filters.hidden = false;
buttons.forEach((button) => button.addEventListener('click', () => filterProjects(button)));

document.querySelector('.stage-caption a').addEventListener('click', () => {
  if (document.querySelector('#ai-battle').hidden) filterProjects(buttons[0]);
});

const cut = document.querySelector('.cut-video');
const cutControls = document.querySelector('.cut-controls');
const position = document.querySelector('#cut-position');
const time = document.querySelector('.cut-time');
let targetTime = 0;
let seekFrame;

function seekCut() {
  seekFrame = undefined;
  if (cut.readyState >= HTMLMediaElement.HAVE_METADATA) {
    cut.currentTime = Math.min(targetTime, Math.max(0, cut.duration - 0.05));
  }
}

cutControls.hidden = false;
cut.addEventListener('loadedmetadata', seekCut);
cut.addEventListener('error', () => {
  cut.hidden = true;
  cutControls.hidden = true;
});
position.addEventListener('input', () => {
  targetTime = Number(position.value);
  time.textContent = `${targetTime.toFixed(2)} s`;
  position.setAttribute('aria-valuetext', `${targetTime.toFixed(2)} seconds`);
  if (!cut.getAttribute('src')) {
    cut.preload = 'auto';
    cut.src = cut.dataset.src;
    cut.hidden = false;
    cut.load();
  }
  if (seekFrame === undefined) seekFrame = requestAnimationFrame(seekCut);
});
