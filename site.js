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

const iris = document.querySelector('.hero-iris');
const precisePointer = matchMedia('(hover: hover) and (pointer: fine)');
const lens = { x: 0, y: 0, radius: 0, ringX: 0, ringY: 0, ringRadius: 0 };
const target = { x: 0, y: 0, radius: 0 };
let irisFrame;
let irisIdle;
let lastPointer;

function animateIris() {
  irisFrame = undefined;
  if (reducedMotion.matches || activeReel || !stageVisible || document.hidden) {
    iris.classList.remove('is-active');
    lens.radius = lens.ringRadius = target.radius = 0;
    return;
  }

  lens.x += (target.x - lens.x) * .21;
  lens.y += (target.y - lens.y) * .21;
  lens.radius += (target.radius - lens.radius) * .19;
  lens.ringX += (target.x - lens.ringX) * .12;
  lens.ringY += (target.y - lens.ringY) * .12;
  lens.ringRadius += (target.radius - lens.ringRadius) * .13;
  iris.style.setProperty('--iris-x', `${lens.x}px`);
  iris.style.setProperty('--iris-y', `${lens.y}px`);
  iris.style.setProperty('--iris-radius', `${lens.radius}px`);
  iris.style.setProperty('--iris-ring-x', `${lens.ringX}px`);
  iris.style.setProperty('--iris-ring-y', `${lens.ringY}px`);
  iris.style.setProperty('--iris-ring-radius', `${lens.ringRadius}px`);

  if (precisePointer.matches) {
    const bounds = iris.getBoundingClientRect();
    stage.style.setProperty('--pan-x', `${(lens.x / bounds.width - .5) * 17}px`);
    stage.style.setProperty('--pan-y', `${(lens.y / bounds.height - .5) * 14}px`);
  }

  const offset = Math.max(
    Math.abs(lens.ringX - target.x), Math.abs(lens.ringY - target.y),
    Math.abs(lens.ringRadius - target.radius)
  );
  if (offset > .5) irisFrame = requestAnimationFrame(animateIris);
  else if (target.radius === 0) iris.classList.remove('is-active');
}

function scheduleIris() {
  if (irisFrame === undefined) irisFrame = requestAnimationFrame(animateIris);
}

function closeIris() {
  clearTimeout(irisIdle);
  lastPointer = undefined;
  target.radius = 0;
  scheduleIris();
}

function positionIris(event, touch = false) {
  if (reducedMotion.matches || activeReel || event.target.closest('button, a, input')) {
    closeIris();
    return;
  }
  const bounds = iris.getBoundingClientRect();
  const { clientX, clientY, timeStamp } = event;
  if (!bounds.width || clientY < bounds.top || clientY > bounds.bottom) return;
  const x = clientX - bounds.left;
  const y = clientY - bounds.top;
  const speed = lastPointer
    ? Math.hypot(x - lastPointer.x, y - lastPointer.y) / Math.max(8, timeStamp - lastPointer.time)
    : 0;

  if (!iris.classList.contains('is-active')) {
    lens.x = lens.ringX = x;
    lens.y = lens.ringY = y;
    iris.classList.add('is-active');
  }
  target.x = x;
  target.y = y;
  target.radius = touch ? Math.min(106, bounds.width * .28) : Math.min(180, 72 + speed * 42);
  lastPointer = { x, y, time: timeStamp };
  clearTimeout(irisIdle);
  irisIdle = setTimeout(closeIris, touch ? 1100 : 950);
  scheduleIris();
}

stage.addEventListener('pointermove', (event) => {
  if (precisePointer.matches && event.pointerType === 'mouse') positionIris(event);
});
stage.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'touch') positionIris(event, true);
});
stage.addEventListener('pointerleave', closeIris);
reducedMotion.addEventListener('change', closeIris);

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

const archive = document.querySelector('#archive');
const archiveGrid = archive.querySelector('.archive-grid');
const archiveCards = [...archiveGrid.querySelectorAll('.archive-card')];
const archiveFilters = archive.querySelector('.archive-filters');
const archiveButtons = [...archiveFilters.querySelectorAll('button')];
const archiveStatus = archive.querySelector('#archive-status');
archiveFilters.hidden = false;

archiveFilters.addEventListener('click', (event) => {
  const active = event.target.closest('[data-archive-filter]');
  if (!active) return;
  const kind = active.dataset.archiveFilter;
  archiveButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button === active));
  });
  let shown = 0;
  for (const card of archiveCards) {
    card.hidden = kind !== 'all' && card.dataset.kind !== kind;
    if (!card.hidden) shown++;
  }
  archiveStatus.textContent = `Showing ${shown} works`;
});

const preview = document.querySelector('.archive-dialog');
const previewTitle = preview.querySelector('#archive-preview-title');
const previewRole = preview.querySelector('.preview-role');
const previewMedia = preview.querySelector('.preview-media');
const previewClose = preview.querySelector('.preview-close');
const previewPrevious = preview.querySelector('.preview-prev');
const previewNext = preview.querySelector('.preview-next');
const previewCount = preview.querySelector('.preview-count');
let previewGroup = [];
let previewIndex = 0;
let previewAnchor;

function showArchiveWork(index) {
  if (!previewGroup[index]) return;
  previewIndex = index;
  const card = previewGroup[index];
  const title = card.querySelector('h3').textContent;
  const role = card.querySelector('p').textContent;
  const source = card.querySelector('a').href;

  previewMedia.querySelector('video')?.pause();
  const isVideo = card.dataset.kind === 'motion';
  const media = document.createElement(isVideo ? 'video' : 'img');
  media.src = source;
  if (isVideo) {
    media.controls = true;
    media.playsInline = true;
    media.preload = 'metadata';
    media.poster = card.querySelector('img').src;
    media.setAttribute('aria-label', title);
  } else {
    media.alt = title;
  }

  previewTitle.textContent = title;
  previewRole.textContent = role;
  previewCount.textContent = `${index + 1} of ${previewGroup.length}`;
  previewPrevious.disabled = index === 0;
  previewNext.disabled = index === previewGroup.length - 1;
  previewMedia.replaceChildren(media);
}

archiveGrid.addEventListener('click', (event) => {
  const link = event.target.closest('.archive-link');
  if (!link || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (typeof preview.showModal !== 'function') return;
  event.preventDefault();
  previewAnchor = link;
  previewGroup = archiveCards.filter((card) => !card.hidden);
  music.pause();
  film.pause();
  showArchiveWork(previewGroup.indexOf(link.closest('.archive-card')));
  preview.showModal();
});

previewClose.addEventListener('click', () => preview.close());
previewPrevious.addEventListener('click', () => showArchiveWork(previewIndex - 1));
previewNext.addEventListener('click', () => showArchiveWork(previewIndex + 1));
preview.addEventListener('close', () => {
  previewMedia.querySelector('video')?.pause();
  previewMedia.replaceChildren();
  previewAnchor?.focus();
});
