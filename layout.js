/* เมนูด้านซ้าย: เปิด/ปิดบนมือถือ · เปิด/ปิดเมนูย่อย · ไฮไลต์หัวข้อที่กำลังอ่าน */
(function () {
  const body = document.body;
  const btn = document.querySelector('.menu-btn');
  const side = document.getElementById('side');
  if (!side) return;

  function set(open) {
    body.classList.toggle('menu-open', open);
    if (btn) btn.setAttribute('aria-expanded', String(open));
    if (open) side.querySelector('a, button').focus();
  }
  if (btn) btn.addEventListener('click', () => set(!body.classList.contains('menu-open')));
  document.querySelectorAll('[data-close-menu]').forEach(el => el.addEventListener('click', () => { set(false); if (btn) btn.focus(); }));
  side.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('menu-open')) { set(false); if (btn) btn.focus(); } });

  // ปุ่มลูกศรเปิด/ปิดรายการหัวข้อย่อย
  side.querySelectorAll('.sub-toggle').forEach(t => t.addEventListener('click', () => {
    const list = document.getElementById(t.getAttribute('aria-controls'));
    const open = t.getAttribute('aria-expanded') !== 'true';
    t.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
  }));

  // ไฮไลต์หัวข้อย่อยตามส่วนที่นักเรียนกำลังอ่าน
  const subLinks = [...side.querySelectorAll('ul.sub a[href^="#"]')];
  if (!subLinks.length || !('IntersectionObserver' in window)) return;
  function mark(id) { subLinks.forEach(a => a.classList.toggle('here', a.getAttribute('href') === '#' + id)); }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) mark(e.target.id); });
  }, { rootMargin: '-20% 0px -70% 0px' });
  function watch() { document.querySelectorAll('section.topic[id]').forEach(s => io.observe(s)); }
  if (document.querySelector('section.topic')) watch();
  else new MutationObserver((m, mo) => { if (document.querySelector('section.topic')) { mo.disconnect(); watch(); } })
    .observe(document.getElementById('topics') || body, { childList: true, subtree: true });
})();
