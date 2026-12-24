/* Pointing model adapted from ../portfolio/app.js; all values are illustrative. */
const angle = document.querySelector('#pointing-angle');
function updateLab() {
  const a = Number(angle.value);
  const power = Math.round(Math.cos(a * Math.PI / 180) * 100);
  const battery = Math.round(82 - a * .5);
  const comms = Math.round(Math.max(25, Math.min(99, battery - Math.max(0, a - 20) * 1.1)));
  const state = comms >= 65 ? 'NOMINAL' : comms >= 45 ? 'NOISY' : 'DEGRADED';
  document.querySelector('#angle-value').value = `${String(a).padStart(2, '0')}°`;
  for (const [key, value] of Object.entries({power, battery, comms})) {
    document.querySelector(`#${key}-value`).textContent = key === 'comms' ? state : `${value}%`;
    document.querySelector(`#${key}-meter`).value = value;
    document.querySelector(`#${key}-meter`).textContent = `${value}%`;
  }
  document.querySelector('#satellite').style.setProperty('--tilt', `${a}deg`);
  document.querySelector('#lab-status').textContent = `SYSTEM ${state}`;
  document.querySelector('#lab-explanation').textContent = a < 15
    ? 'Nearly aligned. Solar input is strong and the communications link is healthy.'
    : a < 35 ? 'Less sunlight reaches the arrays. In this model, battery reserves fall and the link becomes less reliable.'
    : 'A large pointing error reduces power. In this model, lower battery reserves degrade the communications link.';
}
if (angle) {
  angle.addEventListener('input', updateLab);
  updateLab();
}

let paused = portfolioMotion.paused;
const compact = matchMedia('(max-width: 760px)');
const panel = document.querySelector('#project-panel');
const art = panel.querySelector('.project-art');
const previewLink = document.createElement('a');
previewLink.className = 'preview-link';
art.removeAttribute('aria-hidden');
art.append(previewLink);
const previewToggle = document.createElement('button');
previewToggle.className = 'preview-toggle mono';
previewToggle.hidden = true;
art.append(previewToggle);
const projectReduced = matchMedia('(prefers-reduced-motion: reduce)');
let video, inView = false, stopped = false, manual = false;
projectReduced.addEventListener('change', syncPreview);
function syncPreview() {
  if (!video) return;
  const run = !stopped && (manual || (!paused && !navigator.connection?.saveData));
  previewToggle.textContent = run ? 'Ⅱ Pause' : '▷ Play';
  previewToggle.setAttribute('aria-label', run ? 'Pause preview' : 'Play preview');
  if (!run || !inView || document.hidden || panel.hidden) return video.pause();
  const current = video;
  current.play().catch(error => {
    if (current === video && error.name === 'NotAllowedError') {
      stopped = true;
      syncPreview();
    }
  });
}
previewToggle.onclick = () => {
  manual = video.paused;
  stopped = !manual;
  syncPreview();
};
new IntersectionObserver(([entry]) => {
  inView = entry.intersectionRatio >= .2;
  syncPreview();
}, {threshold: .2}).observe(art);
document.addEventListener('visibilitychange', syncPreview);

function showPreview(button) {
  const {preview, cover, page} = button.dataset;
  const name = button.querySelector('strong').textContent;
  panel.querySelector('.case-link').href = previewLink.href = page;
  previewLink.setAttribute('aria-label', 'View ' + name);
  video?.pause();
  video = null;
  manual = false;
  stopped = false;
  previewToggle.hidden = true;
  const old = previewLink.lastElementChild;
  // Keep the previous frame only during the transition, even on slow networks.
  if (old) setTimeout(() => old.remove(), paused ? 0 : 450);
  previewLink.replaceChildren(...(old ? [old] : []));
  if (!preview && !cover) return previewLink.replaceChildren();
  const image = new Image();
  image.alt = '';
  image.referrerPolicy = 'no-referrer';
  image.onload = () => {
    if (image !== previewLink.lastElementChild) return;
    if (old && !paused && !preview) image.animate([{opacity:0},{opacity:1}],350);
    if (preview) {
      previewToggle.hidden = false;
      video = document.createElement('video');
      video.muted = video.loop = video.playsInline = true;
      video.preload = 'none';
      video.src = preview + '.mp4?v=20261224-finalcuts2';
      video.poster = image.src;
      video.onerror = event => {
        if (video !== event.target) return;
        previewToggle.hidden = true;
        video.replaceWith(image);
        video = null;
      };
      image.replaceWith(video);
      if (old && !paused) video.animate([{opacity:0},{opacity:1}],350);
      syncPreview();
    }
  };
  image.onerror = () => {
    if (image === previewLink.lastElementChild) previewLink.replaceChildren();
  };
  previewLink.append(image);
  image.src = preview ? preview + '.jpg?v=20261224-finalcuts' : cover;
}

const missionButtons = [...document.querySelectorAll('.mission')];
let selected;
function placePanel() {
  if (!selected) return;
  if (compact.matches) {
    if (selected.nextElementSibling !== panel) selected.after(panel);
  }
  else {
    if (panel.parentNode.matches('.mission-list')) document.querySelector('.work-layout').append(panel);
    panel.hidden = false;
  }
  for (const item of missionButtons) {
    const active = selected === item && !panel.hidden;
    item.classList.toggle('active', active);
    item.removeAttribute(compact.matches ? 'aria-pressed' : 'aria-expanded');
    item.setAttribute(compact.matches ? 'aria-expanded' : 'aria-pressed', String(active));
    item.querySelector('.mission-plus').textContent = active ? '−' : '+';
  }
  syncPreview();
}
compact.addEventListener('change', placePanel);
missionButtons.forEach(button => button.addEventListener('click', () => {
  if (!portfolioVisibility.project(button.dataset.project)) return;
  const initial = !selected;
  const same = selected === button;
  const before = button.getBoundingClientRect().top;
  selected = button;
  panel.hidden = compact.matches && same && !panel.hidden;
  placePanel();
  if (compact.matches && !initial && !panel.hidden) {
    const top = button.getBoundingClientRect().top;
    const target = Math.max(8, Math.min(before, innerHeight * .22));
    window.scrollBy({top: top - target, behavior:'instant'});
  }
  if (same) return;
  showPreview(button);
  if (!initial && !paused) panel.querySelector('.project-description').animate(
    [{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
    {duration:340,easing:'ease-out'});
  const project = projects[button.dataset.project];
  document.querySelectorAll('.mission').forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
    item.querySelector('.mission-plus').textContent = active ? '−' : '+';
  });
  for (const key of ['category', 'title', 'summary', 'notes', 'role', 'ownership']) document.querySelector(`#project-${key}`).textContent = project[key];
  for (const key of ['role', 'ownership']) document.querySelector('#project-' + key).hidden = !project[key];
  document.querySelector('#project-details').open = false;
  document.querySelector('.project-art').dataset.art = button.dataset.project;
  document.querySelector('.art-label').textContent = project.label;
  const link = document.querySelector('#project-link');
  link.hidden = !project.link || !portfolioVisibility.link(project.link);
  if (project.link) {
    link.href = project.link;
    link.textContent = project.linkText;
    if (project.link.startsWith('#')) link.removeAttribute('target'); else link.target = '_blank';
  } else {
    link.removeAttribute('href');
    link.removeAttribute('target');
    link.textContent = '';
  }
}));
const firstMission = missionButtons.find(button => !button.hidden);
if (firstMission) firstMission.click();
else document.querySelector('.work-layout').hidden = true;
portfolioVisibility.applyLinks();
// Reapply the dynamic project link's empty-link state after shared navigation.
const selectedLink = document.querySelector('#project-link');
if (!selectedLink.hasAttribute('href')) selectedLink.hidden = true;
function updateTime() {
  document.querySelector('#local-time').textContent = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Bangkok', hour:'2-digit', minute:'2-digit', hour12:false}).format(new Date());
}
updateTime(); setInterval(updateTime, 60000);

// Locally rendered procedural planet: no images, WebGL, or network required.
const canvas = document.querySelector('#planet');
const ctx = canvas.getContext('2d');
let rotation = .4, dragging = false, lastX = 0;
let width = 1, height = 1, frame = 0, lastTime = 0, visible = true;
let speed = 0, lastMove = 0, offsetX = 0, offsetY = 0, aimX = 0, aimY = 0;
function syncMotion() {
  paused = portfolioMotion.paused;
  manual = false;
  syncPreview();
  if (paused) {
    speed = offsetX = offsetY = aimX = aimY = 0;
    draw();
  }
}
function draw() {
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  const cx = width * .51 + offsetX, cy = height * .51 + offsetY, r = Math.min(width * .235, height * .32);
  for (let i = 0; i < 100; i++) {
    const x = ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1 * width;
    const y = ((Math.sin(i * 311.7) * 9673.124) % 1 + 1) % 1 * height;
    ctx.fillStyle = `rgba(183,196,208,${.12 + (i % 4) * .1})`; ctx.fillRect(x, y, i % 13 === 0 ? 2 : 1, 1);
  }
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.36);
  const glow = ctx.createRadialGradient(0, 0, r * .8, 0, 0, r * 1.9);
  glow.addColorStop(0, '#a6764822'); glow.addColorStop(1, '#080b1000');
  ctx.fillStyle = glow; ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4);
  function rings(front) {
    for (let i = 0; i < 70; i++) {
      const radius = r * (1.4 + i * .012);
      ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * .29, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
      ctx.strokeStyle = `rgba(${i % 7 < 3 ? '215,165,109' : '114,133,145'},${i > 30 && i < 37 ? .07 : .18 + (i % 5) * .07})`;
      ctx.lineWidth = Math.max(.6, r * .004); ctx.stroke();
    }
  }
  rings(false);
  const sphere = ctx.createRadialGradient(-r * .45, -r * .5, r * .03, r * .1, r * .1, r * 1.1);
  sphere.addColorStop(0, '#b7b1a1'); sphere.addColorStop(.4, '#777d78'); sphere.addColorStop(.72, '#303b3d'); sphere.addColorStop(1, '#090e15');
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = sphere; ctx.fill();
  ctx.save(); ctx.clip();
  for (let row = -26; row <= 26; row++) {
    const lat = row / 27 * Math.PI / 2;
    for (let col = 0; col < 105; col++) {
      const lon = col / 105 * Math.PI * 2 + rotation;
      const z = Math.cos(lat) * Math.cos(lon);
      if (z < 0) continue;
      const x = Math.cos(lat) * Math.sin(lon) * r, y = Math.sin(lat) * r;
      const pattern = Math.sin(col * .35 + row * .19) + Math.cos(row * .7 - col * .12);
      ctx.fillStyle = `rgba(225,209,172,${(pattern > .3 ? .48 : .12) * z})`;
      ctx.beginPath(); ctx.arc(x, y, Math.max(.55, r * .005 * z), 0, Math.PI * 2); ctx.fill();
    }
  }
  const shade = ctx.createLinearGradient(-r, -r, r, r * .5); shade.addColorStop(0, '#03070b00'); shade.addColorStop(.5, '#03070b15'); shade.addColorStop(1, '#03070bef');
  ctx.fillStyle = shade; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); rings(true); ctx.restore();
}
function tick(time) {
  frame = 0;
  if (!paused && visible && !document.hidden) {
    const dt = Math.min(time - lastTime || 16, 40);
    if (!dragging) {
      rotation += dt * (.00012 + speed);
      speed *= Math.exp(-dt / 280);
    }
    offsetX += (aimX - offsetX) * (1 - Math.exp(-dt / 150));
    offsetY += (aimY - offsetY) * (1 - Math.exp(-dt / 150));
    draw(); lastTime = time; frame = requestAnimationFrame(tick);
  }
}
function schedule() { if (!frame && !paused && visible && !document.hidden) frame = requestAnimationFrame(tick); }
function resize() { const box = canvas.getBoundingClientRect(); width = box.width; height = box.height; const dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); ctx?.setTransform(dpr, 0, 0, dpr, 0, 0); draw(); }
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); }).observe(canvas);
canvas.addEventListener('pointerdown', event => { if (!event.isPrimary || event.button !== 0) return; dragging = true; speed = 0; lastMove = event.timeStamp; lastX = event.clientX; canvas.setPointerCapture(event.pointerId); });
canvas.addEventListener('pointermove', event => {
  if (!dragging) {
    if (!paused && event.pointerType === 'mouse') {
      aimX = (event.offsetX / width - .5) * 22;
      aimY = (event.offsetY / height - .5) * 16;
    }
    return;
  }
  const delta = (event.clientX - lastX) * .009;
  rotation += delta;
  speed = paused ? 0 : Math.max(-.006, Math.min(.006, delta / Math.max(8, event.timeStamp - lastMove)));
  lastMove = event.timeStamp;
  lastX = event.clientX;
  if (paused) draw();
});
canvas.addEventListener('pointerleave', () => { aimX = aimY = 0; });
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, event => {
  if (dragging && (type !== 'pointerup' || event.timeStamp - lastMove > 90)) speed = 0;
  dragging = false;
});
canvas.addEventListener('keydown', event => { if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return; event.preventDefault(); rotation += event.key === 'ArrowLeft' ? -.18 : .18; draw(); });
document.addEventListener('motionchange', () => {
  syncMotion();
  schedule();
});
document.addEventListener('visibilitychange', schedule);
syncMotion(); resize(); schedule();

window.addEventListener('scroll', () => document.body.classList.add('exploring'), {once:true});
