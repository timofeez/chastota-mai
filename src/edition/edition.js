document.getElementById('route-listen').addEventListener('click', () => mode(false));
document.getElementById('route-mix').addEventListener('click', () => $('music').click());
const fieldClips = [...document.querySelectorAll('.field-note audio')];
for (const clip of fieldClips) {
  clip.addEventListener('play', () => {
    stop(clip);
  });
  clip.closest('details').addEventListener('toggle', event => {
    if (!event.currentTarget.open) clip.pause();
  });
}
