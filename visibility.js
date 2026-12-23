// Shared by the homepage, archive, and generated project pages.
const portfolioVisibility = {
  section(id) {
    return siteConfig.sections[id] !== false &&
      (id !== 'toolkit' || siteConfig.sections.about !== false);
  },
  project(id) { return siteConfig.projects[id] !== false; },
  link(href) {
    const url = new URL(href, location.href);
    if (url.origin !== location.origin) return true;
    if (url.pathname.endsWith('/work.html')) return this.section('work');
    if (url.pathname.endsWith('/index.html') || url.pathname === location.pathname && url.hash) {
      const section = decodeURIComponent(url.hash.slice(1));
      if (section) return this.section(section === 'archive' ? 'work' : section);
    }
    return true;
  },
  applyLinks() {
    document.querySelectorAll('a[href]').forEach(link => {
      link.hidden = !this.link(link.getAttribute('href'));
    });
  },
};
document.querySelectorAll('[data-section]').forEach(element => {
  element.hidden = !portfolioVisibility.section(element.dataset.section);
});
document.querySelectorAll('[data-project]').forEach(element => {
  element.hidden = !portfolioVisibility.project(element.dataset.project);
});
portfolioVisibility.applyLinks();
