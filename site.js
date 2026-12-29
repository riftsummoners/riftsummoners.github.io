// Set this to true when the game is in the play/ folder. Until then the button says it's coming.
const READY = false;

if (!READY) {
  const soon = document.createElement('p');
  soon.className = 'soon';
  soon.textContent = 'Coming soon';
  document.querySelector('.title .play').replaceWith(soon);
}
