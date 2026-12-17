/* หน้า คลิปสอนสั้น: แท็บเลือกบท + ฟีดคลิปแนวตั้ง เล่นอัตโนมัติเฉพาะคลิปที่อยู่กลางจอ (เปิดเสียงเมื่อผู้ใช้แตะ) */
(function () {
  const S = window.SHORTS, tabs = document.getElementById('tabs'), feed = document.getElementById('feed');
  const units = [...new Set(S.list.map(c => c.unit))];
  const q = new URLSearchParams(location.search);
  let cur = units.includes(q.get('unit')) ? q.get('unit') : units[0];

  function draw() {
    tabs.innerHTML = units.map(u => `<button type="button" role="tab" aria-selected="${u === cur}" data-u="${u}">${S.units[u].name}</button>`).join('');
    feed.innerHTML = S.list.filter(c => c.unit === cur).map(c => `<article class="short" id="${c.unit}-${c.id}">
      <div class="short-frame"><video playsinline loop preload="none" controls src="${c.src}" data-src="${c.src}"></video></div>
      <div class="short-meta"><span class="n">${c.n}</span><div><b>${c.title}</b><a href="${c.lesson}">อ่านใบความรู้ และทำแบบฝึกเรื่องนี้ →</a></div></div>
    </article>`).join('');
    feed.querySelectorAll('video').forEach(v => { v.preload = 'metadata'; v.src = v.dataset.src + '#t=2'; io.observe(v); });
  }
  // เล่นคลิปที่เห็นเกินครึ่ง หยุดคลิปอื่น
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && e.intersectionRatio > .6) { feed.querySelectorAll('video').forEach(o => o !== v && o.pause()); v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: [0, .6, 1] });
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    cur = b.dataset.u; history.replaceState(null, '', '?unit=' + cur); draw(); window.scrollTo({ top: feed.offsetTop - 80 });
  });
  draw();
  if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
})();
