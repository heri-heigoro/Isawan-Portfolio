const root = document.querySelector('#gallery');
const escapeHtml = value => String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
async function loadGallery() {
  try {
    const response = await fetch(root.dataset.manifest, {cache:'no-store'});
    if (!response.ok) throw new Error('Could not read gallery manifest');
    const album = await response.json();
    // Keep the descriptive page title authored in HTML for search and accessibility.
    if (!album.media?.length) {
      root.innerHTML = '<p class="gallery-empty">Your project album is ready. Add files to this project’s media folder and list them in gallery.json to display them here.</p>';
      return;
    }
    root.innerHTML = album.media.map(item => {
      const caption = escapeHtml(item.caption);
      const src = escapeHtml(item.src);
      const sourceLink = /^https:\/\/drive\.google\.com\/file\/d\/[\w-]+/.test(item.sourceLink || '')
        ? `<a class="drive-source" href="${escapeHtml(item.sourceLink)}" target="_blank" rel="noopener noreferrer">Open original in Google Drive ↗</a>` : '';
      if (item.type === 'drive') {
        const id = item.src.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/)?.[1];
        return id ? `<figure><iframe src="https://drive.google.com/file/d/${id}/preview" title="${escapeHtml(item.caption || album.title+' video')}" loading="lazy" allow="fullscreen; encrypted-media" allowfullscreen></iframe><figcaption>${caption} <a class="drive-source" href="https://drive.google.com/file/d/${id}/view" target="_blank" rel="noopener noreferrer">Open in Google Drive ↗</a></figcaption></figure>` : '';
      }
      if (item.type === 'youtube') {
        const id = item.src.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]+)/)?.[1];
        return id ? `<figure><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${escapeHtml(item.caption || album.title+' video')}" loading="lazy" allowfullscreen></iframe>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>` : '';
      }
      if (item.type === 'video') return `<figure><video controls preload="metadata"${album.silent?' muted playsinline':''} src="${src}"${item.poster?` poster="${escapeHtml(item.poster)}"`:''}></video>${caption || sourceLink?`<figcaption>${caption}${sourceLink}</figcaption>`:''}</figure>`;
      return `<figure><a href="${src}" target="_blank"><img src="${src}" alt="${escapeHtml(item.alt || item.caption || album.title)}" loading="lazy"></a>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;
    }).join('');
    portfolioMotion.watch(root.querySelectorAll('figure'));
  } catch {
    root.innerHTML = '<p class="gallery-empty">This album needs a local web server to load its gallery manifest.</p>';
  }
}
loadGallery();

// One silent project reel; no automatic playback in the album below.
const reel = document.querySelector('.detail-reel video');
if (reel) {
  const toggle = document.querySelector('.detail-reel button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, stopped = false, manual = false;
  reel.muted = true;
  function label() {
    toggle.textContent = reel.paused ? 'Play preview' : 'Pause preview';
    toggle.setAttribute('aria-label', toggle.textContent);
  }
  function syncReel() {
    const allowed = manual || (!portfolioMotion.paused && !navigator.connection?.saveData);
    if (!visible || document.hidden || stopped || !allowed) {reel.pause(); label(); return;}
    reel.play().catch(() => {label();});
  }
  toggle.addEventListener('click', () => {
    manual = reel.paused; stopped = !manual; syncReel();
  });
  reel.addEventListener('play', label);
  reel.addEventListener('pause', label);
  reel.addEventListener('error', () => {toggle.hidden = true;});
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .15; syncReel();
  }, {threshold:.15}).observe(reel);
  document.addEventListener('visibilitychange', syncReel);
  document.addEventListener('motionchange', () => {manual = false; syncReel();});
  reduced.addEventListener('change', syncReel);
  root.addEventListener('play', event => {if (event.target.matches('video')) {stopped = true; reel.pause();}}, true);
  label();
}
