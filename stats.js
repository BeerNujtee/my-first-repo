/* เก็บสถิติการใช้เว็บ (ไม่เก็บชื่อ ไม่ใช้คุกกี้ ไม่เก็บข้อมูลส่วนตัวของนักเรียน)
   ใช้บริการฟรี GoatCounter (goatcounter.com) — ครูดูผลได้ที่หน้าแดชบอร์ดของ GoatCounter

   สิ่งที่นับ
   - การเข้าชมแต่ละหน้า และแต่ละเรื่องย่อย (เช่น /solution.html#u4)
   - การตอบแบบฝึก: ถูก / ยังไม่ถูก แยกรายข้อ   → ชื่อเหตุการณ์  ตอบถูก/solution/u4/ข้อ3  ตอบผิด/solution/u4/ข้อ3
   - การกดดูเฉลย / วิธีทำ แยกรายข้อ           → ชื่อเหตุการณ์  ดูเฉลย/solution/u4/ข้อ3
   - การกดเล่นคลิปสอน                        → ชื่อเหตุการณ์  เล่นคลิป/videos/shorts/solution-u4.mp4
   และแสดงจำนวนผู้เข้าชมทั้งเว็บที่ท้ายเมนูด้านซ้าย

   ⚙️ ตั้งค่า: เปลี่ยนรหัสด้านล่างให้ตรงกับชื่อเว็บที่สมัครไว้ใน GoatCounter (ส่วนหน้า .goatcounter.com) */
(function () {
  const GC_CODE = 'beer-chem';
  const BASE = 'https://' + GC_CODE + '.goatcounter.com';

  // ไม่นับตอนครูเปิดไฟล์ทดสอบในเครื่อง
  const local = location.protocol === 'file:' || /^(localhost|127\.|\[::1\])/.test(location.hostname);

  const UNIT = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  const UNIT_TH = { index: 'หน้าแรก', 'mole-lesson': 'โมล', solution: 'สารละลาย', stoichiometry: 'ปริมาณสัมพันธ์', mole: 'เครื่องคิดโมล', molecules: 'โมเลกุล 3 มิติ', shorts: 'คลิปสั้น' }[UNIT] || UNIT;

  /* ---------- ส่งข้อมูล (รอจน count.js โหลดเสร็จ) ---------- */
  const queue = [];
  function send(o) {
    if (local) { if (window.STATS_DEBUG) console.log('[stats]', o); return; }
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count(o);
    else queue.push(o);
  }
  window.goatcounter = { no_onload: true }; // นับหน้าเองด้านล่าง เพื่อให้นับแต่ละเรื่องย่อย (#u1, #u2 …) ได้
  if (!local) {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = BASE + '/count';
    s.onload = () => { while (queue.length) window.goatcounter.count(queue.shift()); };
    document.head.appendChild(s);
  }

  /* ---------- การเข้าชมหน้า / เรื่องย่อย ---------- */
  let lastPath = '';
  function pageview() {
    const h = /^#u\d+$/.test(location.hash) ? location.hash : '';
    const path = location.pathname + h;
    if (path === lastPath) return;
    lastPath = path;
    send({ path, title: document.title });
  }
  // หน้าบทเรียนเปลี่ยนชื่อแท็บหลังแสดงเรื่อง จึงรอให้หน้าโหลดเสร็จก่อน
  if (document.readyState === 'complete') pageview(); else window.addEventListener('load', pageview);
  window.addEventListener('hashchange', () => setTimeout(pageview, 0));

  /* ---------- แบบฝึก: ตอบถูก/ผิด และการดูเฉลย ---------- */
  function where(el) {
    const sec = el.closest('section.topic');
    const topic = sec ? sec.id : '-';
    const all = sec ? [...sec.querySelectorAll('.ex, .mcq')] : [];
    const n = all.indexOf(el) + 1;
    const label = sec ? (sec.querySelector('h2') || {}).textContent || '' : '';
    return { key: `${UNIT}/${topic}/ข้อ${n || '?'}`, desc: `${UNIT_TH} เรื่อง ${topic.replace('u', '')} ${label ? '(' + label.trim() + ') ' : ''}ข้อ ${n || '?'}` };
  }
  function event(kind, el) {
    const w = where(el);
    const th = { 'ตอบถูก': 'ตอบถูก', 'ตอบผิด': 'ตอบยังไม่ถูก', 'ดูเฉลย': 'ดูเฉลย' }[kind] || kind;
    send({ path: `${kind}/${w.key}`, title: `${th}: ${w.desc}`, event: true });
  }

  // ฟังที่ document จึงทำงานหลัง chem.js ตรวจคำตอบเสร็จแล้ว (อ่านผลจากสีกรอบ/ข้อความ)
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button'); if (!b) return;
    const act = b.dataset.act, box = b.closest('.ex');
    if (box && act === 'show') {
      const sol = box.querySelector('.sol');
      if (sol && !sol.hidden) event('ดูเฉลย', box);
    } else if (box && (act === 'check' || act === 'mcheck')) {
      if (![...box.querySelectorAll('input')].some(i => i.value.trim())) return; // ยังไม่ได้กรอก ไม่นับ
      const fb = box.querySelector('.fb');
      if (fb && fb.classList.contains('ok')) event('ตอบถูก', box);
      else if (fb && fb.classList.contains('bad') && !/อ่านตัวเลขไม่ได้/.test(fb.textContent)) event('ตอบผิด', box);
    } else if (b.classList.contains('opt')) {
      const q = b.closest('.mcq');
      if (q && q.dataset.done && !q.dataset.logged) { q.dataset.logged = 1; event(b.classList.contains('wrong') ? 'ตอบผิด' : 'ตอบถูก', q); }
    }
  });

  /* ---------- การเล่นคลิป (นับครั้งแรกที่กดเล่นของแต่ละคลิป) ---------- */
  const played = new Set();
  document.addEventListener('play', e => {
    const v = e.target; if (!v || v.tagName !== 'VIDEO') return;
    const src = (v.currentSrc || v.src || '').split('#')[0];
    const file = src.replace(location.origin, '').replace(/^.*?\/videos\//, 'videos/');
    if (!file || played.has(file)) return;
    played.add(file);
    send({ path: `เล่นคลิป/${file}`, title: `เล่นคลิป: ${file.split('/').pop()}`, event: true });
  }, true);

  /* ---------- ตัวนับผู้เข้าชมท้ายเมนู ---------- */
  function showCounter() {
    const foot = document.querySelector('.side-foot');
    if (!foot || local) return;
    fetch(BASE + '/counter/TOTAL.json').then(r => r.ok ? r.json() : null).then(d => {
      if (!d || !d.count) return;
      const el = document.createElement('div');
      el.className = 'visits';
      el.innerHTML = `<span aria-hidden="true">👀</span> ผู้เข้าชมทั้งหมด <b>${String(d.count).replace(/[^\d,\s.]/g, '')}</b> ครั้ง`;
      foot.after(el);
    }).catch(() => {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showCounter); else showCounter();
})();
