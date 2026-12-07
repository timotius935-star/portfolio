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

if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  stage.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches) return;
    const bounds = stage.getBoundingClientRect();
    stage.style.setProperty('--pan-x', `${(event.clientX - bounds.left - bounds.width / 2) / 55}px`);
    stage.style.setProperty('--pan-y', `${(event.clientY - bounds.top - bounds.height / 2) / 45}px`);
  });
  stage.addEventListener('pointerleave', () => {
    stage.style.setProperty('--pan-x', '0px');
    stage.style.setProperty('--pan-y', '0px');
  });
}

const filters = document.querySelector('.project-filters');
const buttons = [...filters.querySelectorAll('button')];
const projects = [...document.querySelectorAll('.project')];
const status = document.querySelector('#filter-status');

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
