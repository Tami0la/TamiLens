(() => {
  const track = document.querySelector('#feature');
  const region = document.querySelector('.carousel');
  const [back, forward, toggle] = region.querySelectorAll('.controls button');
  const count = document.querySelector('#count');
  const slides = Array.from(track.children);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduced.matches;
  let timer, moving = false, touch;
  function update() {
    count.textContent = (slides.indexOf(track.firstElementChild) + 1) + ' / ' + slides.length;
    toggle.textContent = playing ? 'Pause' : 'Play';
    clearInterval(timer);
    if (playing) timer = setInterval(() => {
      if (!document.hidden && !viewer.open && !touch && !track.matches(':focus-within') && !(matchMedia('(hover: hover)').matches && track.matches(':hover'))) move(-1);
    }, 5000);
    const visible = Number(getComputedStyle(track).getPropertyValue('--visible'));
    slides.forEach(slide => {
      const offset = Array.prototype.indexOf.call(track.children, slide);
      slide.inert = offset >= visible;
      if (offset <= visible || offset === slides.length - 1) slide.firstChild.loading = 'eager';
    });
  }
  async function move(direction) {
    if (moving || slides.length < 2) return;
    moving = true;
    const distance = track.firstElementChild.getBoundingClientRect().width + 12;
    const right = direction < 0;
    if (right) track.prepend(track.lastElementChild);
    const frames = [{transform:'translateX(0)'}, {transform:'translateX(-'+distance+'px)'}];
    if (!reduced.matches) await track.animate(right ? frames.reverse() : frames,
      {duration:550,easing:'ease-in-out'}).finished;
    if (!right) track.append(track.firstElementChild);
    moving = false;
    update();
  }
  back.onclick = () => move(-1);
  forward.onclick = () => move(1);
  toggle.onclick = () => { playing = !playing; update(); };
  region.onkeydown = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const button = e.key === 'ArrowLeft' ? back : forward;
    button.focus({preventScroll:true});
    button.click();
  };
  track.ontouchstart = e => { touch = e.touches.length === 1 ? e.touches[0] : null; };
  track.ontouchcancel = () => { touch = null; };
  track.ontouchend = e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) {
      if (e.cancelable) e.preventDefault();
      move(dx > 0 ? -1 : 1);
    }
  };
  window.addEventListener('resize', update);
  viewer.addEventListener('close', update);
  update();
})();
