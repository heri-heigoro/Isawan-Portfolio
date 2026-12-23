const filters = document.querySelectorAll('[data-filter]');
const entries = document.querySelectorAll('.archive-entry');
const count = document.querySelector('#work-count');
function filterWork(button, changed = false) {
  if (changed && button.getAttribute("aria-pressed") === "true") return;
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
