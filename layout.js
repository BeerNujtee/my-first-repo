/* เปิด/ปิดเมนูด้านซ้ายบนมือถือ */
(function () {
  const body = document.body;
  const btn = document.querySelector('.menu-btn');
  const side = document.getElementById('side');
  if (!btn || !side) return;
  function set(open) {
    body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    if (open) side.querySelector('a, button').focus();
  }
  btn.addEventListener('click', () => set(!body.classList.contains('menu-open')));
  document.querySelectorAll('[data-close-menu]').forEach(el => el.addEventListener('click', () => { set(false); btn.focus(); }));
  side.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('menu-open')) { set(false); btn.focus(); } });
})();
