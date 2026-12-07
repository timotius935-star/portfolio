const stage = document.querySelector('.stage');
const play = document.querySelector('.reel-play');
const film = document.querySelector('.stage-film');
const motion = document.querySelector('.stage-motion');
const music = document.querySelector('.ambient-score');
const sound = document.querySelector('.stage-sound');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function playBackground() {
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
motion.addEventListener('click', () => {
  if (film.paused) playBackground();
  else film.pause();
});
if (!reducedMotion.matches && !navigator.connection?.saveData) playBackground();
reducedMotion.addEventListener('change', (event) => {
  if (event.matches) film.pause();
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
  if (stage.querySelector('iframe')) return;
  film.pause();
  music.pause();
  const player = document.createElement('iframe');
  player.title = 'Timotius Jeremy | Design in Motion showreel';
  player.src = 'https://www.youtube-nocookie.com/embed/B3zRo_n6jt4?autoplay=1';
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  player.allowFullscreen = true;
  stage.classList.add('is-playing');
  stage.append(player);
  player.focus();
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
