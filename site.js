const theme = document.querySelector('.theme');
const root = document.documentElement;
theme.hidden = false;
theme.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
theme.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

const nav = document.querySelector('nav');
const compact = window.matchMedia('(max-width: 40rem)');
function positionTheme() {
  const contact = document.querySelector('.contact');
  if (compact.matches) contact.before(theme);
  else nav.append(theme);
}
compact.addEventListener('change', positionTheme);
positionTheme();

const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

function markSection() {
  const line = nav.getBoundingClientRect().bottom + 40;
  let current = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= line) current = i;
  });

  // Several short sections may share the last screen. Honor the requested one.
  if (window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) {
    const requested = links.findIndex(link => link.hash === location.hash);
    current = requested >= current ? requested : links.length - 1;
  }
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('hashchange', markSection);
window.addEventListener('resize', markSection);
window.addEventListener('load', markSection);
document.addEventListener('toggle', markSection, true);
markSection();

// Older browsers don't enforce exclusive groups on named details elements.
if (!('name' in document.createElement('details'))) {
  for (const panel of document.querySelectorAll('.resources details[name]')) {
    panel.addEventListener('toggle', () => {
      if (!panel.open) return;
      for (const other of panel.parentElement.querySelectorAll('details[open]')) {
        if (other !== panel) other.open = false;
      }
    });
  }
}

// Citations remain selectable when clipboard access is unavailable.
for (const citation of document.querySelectorAll('pre')) {
  const button = document.createElement('button');
  button.className = 'copy';
  button.type = 'button';
  button.textContent = 'Copy BibTeX';
  button.setAttribute('aria-live', 'polite');
  citation.after(button);
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(citation.textContent);
      button.textContent = 'Copied';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(citation);
      button.textContent = 'Selected — use Ctrl+C or ⌘C';
    }
    setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 3000);
  });
}
