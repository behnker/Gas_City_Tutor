// Gas City theme: applies the saved theme before the first paint, and makes every .gc-theme-toggle work.
// Load it in <head>, before the stylesheets, as a plain script: <script src="gcds/theme.js"></script>
// (type="module", defer or async would run after the paint). It shares localStorage 'gascity:theme' with Free
// Router, whose older values 'daylight' and 'paper' mean light. Without a saved theme the page keeps its own.
(() => {
  const KEY = 'gascity:theme';
  const root = document.documentElement;
  const show = (saved) => { if (saved) root.dataset.theme = /^(light|daylight|paper)$/.test(saved) ? 'light' : 'dark'; };
  try { show(localStorage.getItem(KEY)); } catch { /* storage is blocked: the toggle still works for this visit */ }
  addEventListener('storage', (e) => { if (e.key === KEY) show(e.newValue); }); // changed in another tab
  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('.gc-theme-toggle')) return;
    show(root.dataset.theme === 'light' ? 'dark' : 'light');
    try { localStorage.setItem(KEY, root.dataset.theme); } catch { /* as above */ }
  });
})();
