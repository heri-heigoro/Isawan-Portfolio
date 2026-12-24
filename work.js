const filters = document.querySelectorAll('[data-filter]');
const entries = document.querySelectorAll('.archive-entry');
const count = document.querySelector('#work-count');
function filterWork(button, changed = false) {
  if (changed && button.getAttribute("aria-pressed") === "true") return;
  if (changed) stopArchivePreview();
  const category = button.dataset.filter;
  let total = 0;
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  entries.forEach(entry => {
    const show = portfolioVisibility.project(entry.dataset.project) &&
      (category === 'all' || entry.dataset.categories.split(' ').includes(category));
    entry.hidden = !show;
    if (show) total++;
  });
  count.textContent = `${total} ${total === 1 ? 'project' : 'projects'}`;
  portfolioMotion.filter(entries, count, changed);
}
filters.forEach(button => button.addEventListener('click', () => filterWork(button, true)));
filterWork(document.querySelector('[data-filter="all"]'));

// Archive videos are silent local excerpts. Show a real still first, fetch only on deliberate hover.
const archiveHover = matchMedia('(hover: hover) and (pointer: fine)');
const archiveReduced = matchMedia('(prefers-reduced-motion: reduce)');
let archiveActive = null;
function stopArchivePreview() {
  if (!archiveActive) return;
  const { link, video } = archiveActive;
  archiveActive = null;
  video.pause();
  video.removeAttribute('src');
  video.load();
  video.remove();
  link.classList.remove('is-playing');
}
function startArchivePreview(entry, link) {
  if (!archiveHover.matches || portfolioMotion.paused ||
      navigator.connection?.saveData || document.hidden || entry.hidden) return;
  if (archiveActive?.link === link) return;
  stopArchivePreview();
  const video = document.createElement('video');
  video.className = 'archive-hover-video';
  video.muted = true; video.defaultMuted = true; video.playsInline = true; video.loop = true;
  video.preload = 'none'; video.setAttribute('aria-hidden','true');
  video.setAttribute('disablepictureinpicture','');
  video.src = entry.dataset.archivePreview + '.mp4?v=20261224-finalcuts2';
  archiveActive = { link, video };
  video.addEventListener('playing', () => {
    if (archiveActive?.video === video) link.classList.add('is-playing');
  });
  video.addEventListener('error', () => { if (archiveActive?.video === video) stopArchivePreview(); });
  link.append(video);
  video.play().catch(() => { if (archiveActive?.video === video) stopArchivePreview(); });
}
for (const entry of entries) {
  const link = entry.querySelector('.archive-cover-link');
  if (!link || !entry.dataset.archivePreview || entry.dataset.archivePreviewDisabled === "true") continue;
  link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') startArchivePreview(entry,link); });
  link.addEventListener('pointerleave', () => { if (archiveActive?.link === link) stopArchivePreview(); });
}
for (const item of [archiveHover, archiveReduced]) item.addEventListener('change', stopArchivePreview);
document.addEventListener('motionchange', stopArchivePreview);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopArchivePreview(); });
window.addEventListener('blur', stopArchivePreview);
