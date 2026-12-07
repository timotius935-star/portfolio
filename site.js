const stage = document.querySelector('.stage');
const play = document.querySelector('.reel-play');

play.addEventListener('click', () => {
  const existingPlayer = stage.querySelector('iframe');
  if (existingPlayer) return;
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
    const bounds = stage.getBoundingClientRect();
    stage.style.setProperty('--pan-x', `${(event.clientX - bounds.left - bounds.width / 2) / 55}px`);
    stage.style.setProperty('--pan-y', `${(event.clientY - bounds.top - bounds.height / 2) / 45}px`);
  });
  stage.addEventListener('pointerleave', () => {
    stage.style.setProperty('--pan-x', '0px');
    stage.style.setProperty('--pan-y', '0px');
  });
}
