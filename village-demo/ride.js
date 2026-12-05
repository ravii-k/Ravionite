import { lane, drawLandscape } from './landscape.js';
import { drawCart } from './cart.js';
import { setupSound } from './sound.js';

const trail = document.querySelector('#trail');
const section = document.querySelector('.ride');
const enter = document.querySelector('#enter-workshop');
const directory = document.querySelector('#directory-link');
const where = document.querySelector('#location');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

// The same article is an ordinary anchor destination until dialog support is available.
function setupWorkshop(stop) {
  const card = document.querySelector('#workshop');
  const back = document.querySelector('#return-trail');
  const dialog = document.createElement('dialog');
  if (!dialog.showModal) return () => { location.hash = 'workshop'; };

  let opener;
  dialog.setAttribute('aria-labelledby', 'workshop-title');
  card.before(dialog);
  dialog.append(card);
  back.hidden = false;

  function show(trigger) {
    if (dialog.open) return;
    opener = trigger;
    stop();
    dialog.showModal();
    document.querySelector('#workshop-title').focus();
  }
  function open(trigger) {
    if (location.hash !== '#workshop') history.pushState({ villageWorkshop: true }, '', '#workshop');
    show(trigger);
  }
  function dismiss() {
    // Preserve the ride and make Back/Forward work for the directory entry.
    if (history.state?.villageWorkshop) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      dialog.close();
    }
  }
  function sync() {
    if (location.hash === '#workshop') show(directory);
    else if (dialog.open) dialog.close();
  }
  for (const link of [directory, enter]) {
    link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(link);
    });
  }
  back.addEventListener('click', event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener('close', () => { if (!dialog.open) opener?.focus({ preventScroll: true }); });
  window.addEventListener('hashchange', sync);
  sync();
  return open;
}

function startRide(ctx) {
  const terrain = document.createElement('canvas');
  const density = Math.min(devicePixelRatio || 1, 2);
  terrain.width = 1200 * density;
  terrain.height = 600 * density;
  const ground = terrain.getContext('2d');
  ground.scale(density, density);
  drawLandscape(ground);

  const pins = [
    [document.querySelector('#banyan-label'), 180, 272],
    [document.querySelector('#awning-label'), 937, 132],
  ];
  const keys = new Map();
  const pointers = new Map();
  let progress = 0, offset = 0, phase = 0;
  let frame = 0, previousTime = 0;

  function stop() {
    keys.clear();
    pointers.clear();
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }

  function paint(moving = false) {
    const w = trail.clientWidth, h = trail.clientHeight;
    if (!w || !h) return;
    const point = lane(progress);
    // Wide screens see the entire route. A narrow window follows the team along it.
    const visibleWidth = clamp(w / 0.91, 430, 1200);
    const scale = Math.max(w / visibleWidth, h / 600);
    const worldW = w / scale, worldH = h / scale;
    const teamAnchor = .56 - .12 * progress;
    const left = clamp(point.x - worldW * teamAnchor, 0, 1200 - worldW);
    const follow = clamp((1200 - worldW) / 750, 0, 1);
    const centerY = 267 + follow * (point.y - 94 - 267);
    const top = clamp(centerY - worldH / 2, 0, 600 - worldH);
    ctx.setTransform(density * scale, 0, 0, density * scale, -left * density * scale, -top * density * scale);
    ctx.drawImage(terrain, 0, 0, 1200, 600);
    // Project the team along the local tangent, keeping hooves and uprights vertical.
    const behind = lane(progress - .015), ahead = lane(progress + .015);
    const grade = (ahead.y - behind.y) / (ahead.x - behind.x);
    ctx.save();
    ctx.translate(point.x, point.y + offset * 27);
    ctx.transform(1.18, grade * .43 + offset * .055, 0, 1.18, 0, 0);
    drawCart(ctx, 0, 0, reduced.matches ? 0 : phase, moving && !reduced.matches);
    ctx.restore();
    for (const [label, x, y] of pins) {
      const screenX = (x - left) * scale, screenY = (y - top) * scale;
      label.hidden = screenX < 52 || screenX > w - 52 || screenY < 24 || screenY > h;
      label.style.left = screenX + 'px';
      label.style.top = screenY + 'px';
    }
    trail.dataset.progress = progress.toFixed(4);
    trail.dataset.offset = offset.toFixed(4);
    const arrived = progress >= .95;
    enter.hidden = !arrived;
    const status = arrived ? 'At the workshop' : progress < .075 ? 'At the banyan chaupal' : 'Along the field lane';
    if (where.textContent !== status) where.textContent = status;
  }

  function tick(time) {
    frame = 0;
    const dt = previousTime ? Math.min((time - previousTime) / 1000, .06) : 0;
    previousTime = time;
    const held = new Set([...keys.values(), ...pointers.values()]);
    const advance = Number(held.has('forward')) - Number(held.has('back'));
    const steer = Number(held.has('right')) - Number(held.has('left'));
    const next = clamp(progress + advance * dt * .115, 0, 1);
    const side = clamp(offset + steer * dt * 1.55, -1, 1);
    const distance = (next - progress) * 625;
    const moving = next !== progress || side !== offset;
    phase += distance * .069 + Math.abs(side - offset) * 1.8;
    progress = next;
    offset = side;
    paint(moving);
    if (held.size) frame = requestAnimationFrame(tick);
    else previousTime = 0;
  }
  function wake() { if (!frame) frame = requestAnimationFrame(tick); }

  const open = setupWorkshop(stop);
  const actions = new Map([
    ['ArrowUp','forward'], ['w','forward'], ['ArrowDown','back'], ['s','back'],
    ['ArrowLeft','left'], ['a','left'], ['ArrowRight','right'], ['d','right'],
  ]);
  const normalized = key => key.length === 1 ? key.toLowerCase() : key;
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || document.querySelector('dialog[open]')) return;
    if (event.target !== document.body && event.target !== trail) return;
    const key = normalized(event.key);
    if ((key === 'Enter' || key === 'e') && !enter.hidden && !event.repeat) {
      event.preventDefault();
      open(trail);
    } else if (actions.has(key)) {
      event.preventDefault();
      keys.set(key, actions.get(key));
      wake();
    }
  });
  window.addEventListener('keyup', event => keys.delete(normalized(event.key)));
  trail.addEventListener('blur', stop);
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

  for (const button of document.querySelectorAll('[data-drive]')) {
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, button.dataset.drive);
      wake();
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, event => pointers.delete(event.pointerId));
    }
    // Tab, switch access, and screen-reader activation can move in small steps.
    button.addEventListener('click', event => {
      if (event.detail !== 0) return;
      const action = button.dataset.drive;
      if (action === 'forward' || action === 'back') progress = clamp(progress + (action === 'forward' ? .05 : -.05), 0, 1);
      else offset = clamp(offset + (action === 'right' ? .2 : -.2), -1, 1);
      paint();
    });
  }

  function resize() {
    trail.width = Math.round(trail.clientWidth * density);
    trail.height = Math.round(trail.clientHeight * density);
    paint();
  }
  section.hidden = false;
  resize();
  window.addEventListener('resize', resize);
  reduced.addEventListener?.('change', () => paint());
}

const ctx = trail.getContext('2d');
if (ctx) {
  startRide(ctx);
  const sound = document.querySelector('#sound');
  setupSound(sound);
  sound.hidden = false;
}
