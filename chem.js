/* ชุดเครื่องมือร่วมสำหรับหน้าบทเรียน (โมล · สารละลาย · ปริมาณสัมพันธ์)
   แสดงแฟกเตอร์เปลี่ยนหน่วย ตัวอย่างที่ลองทำเองได้ และแบบฝึกตรวจคำตอบทันที
   ทำงานในเบราว์เซอร์ล้วน ๆ ไม่ต้องล็อกอิน ไม่เก็บข้อมูลนักเรียน */
(function () {
  const NA = 6.02e23, AMU = 1.66e-24;
  const SUPM = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const sup = n => String(n).split('').map(c => SUPM[c]).join('');
  function fmt(v) {
    if (v === 0) return '0';
    const a = Math.abs(v);
    if (a >= 1e5 || a < 1e-3) {
      let e = Math.floor(Math.log10(a)); let m = +(v / Math.pow(10, e)).toPrecision(4);
      if (Math.abs(m) >= 10) { m = +(m / 10).toPrecision(4); e++; }
      return m + '×10' + sup(e);
    }
    return String(+v.toPrecision(4));
  }
  const KD = {
    mol: 'mol', atom: 'atom', molecule: 'molecule', ion: 'ion', fu: 'หน่วยสูตร', g: 'g', L: 'L', amu: 'a.m.u.',
    cm3: 'cm³', dm3: 'dm³', kg: 'kg', mg: 'mg', ug: 'µg', mk: 'mol/kg', C: '°C', Ls: 'L', mLs: 'mL', Lg: 'L'
  };
  const kindOf = u => u.split('|')[0], spOf = u => u.split('|')[1] || '';
  const ut = u => (KD[kindOf(u)] || kindOf(u)) + (spOf(u) ? ' ' + spOf(u) : '');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const F = (nv, nu, dv, du, nd, dd) => ({ n: { v: nv, u: nu, d: nd }, d: { v: dv, u: du, d: dd } });
  const vd = x => x.d || fmt(x.v);

  /* ตัดหน่วยที่ซ้ำกันบน–ล่าง: คืนชุดตำแหน่งที่ถูกขีดฆ่า */
  function cancelMap(nums, dens) {
    const xn = nums.map(() => false), xd = dens.map(() => false);
    nums.forEach((u, i) => {
      const j = dens.findIndex((d, k) => !xd[k] && d === u);
      if (j >= 0) { xn[i] = true; xd[j] = true; }
    });
    return { xn, xd };
  }
  const uSpan = (u, x) => `<span class="u${x ? ' x' : ''}">${ut(u)}</span>`;
  function fracHTML(f, cn, cd) {
    return `<span class="frac"><span>${vd(f.n)} ${uSpan(f.n.u, cn)}</span><span>${vd(f.d)} ${uSpan(f.d.u, cd)}</span></span>`;
  }
  /* โซ่แฟกเตอร์: ปริมาณที่ให้ × แฟกเตอร์ … = คำตอบ */
  function chainHTML(g, fs, target, ans) {
    const nums = [g.u, ...fs.map(f => f.n.u)], dens = fs.map(f => f.d.u);
    const { xn, xd } = cancelMap(nums, dens);
    let h = `<div class="chain"><span>${g.d || fmt(g.v)} ${uSpan(g.u, xn[0])}</span>`;
    fs.forEach((f, i) => { h += `<span class="op">×</span>` + fracHTML(f, xn[i + 1], xd[i]); });
    h += `<span class="op">=</span><span class="ans">${fmt(ans)} ${uSpan(target)}</span></div>`;
    return h;
  }
  /* โซ่แฟกเตอร์แบบอัตราส่วน (ตัวละลาย / สารละลาย) */
  function chainRatio(p) {
    const g = p.given;
    const nums = [g.u, ...p.fs.map(f => f.n.u)], dens = [g.du, ...p.fs.map(f => f.d.u)];
    const { xn, xd } = cancelMap(nums, dens);
    let h = `<div class="chain"><span class="frac"><span>${fmt(g.v)} ${uSpan(g.u, xn[0])}</span><span>${fmt(g.dv)} ${uSpan(g.du, xd[0])}</span></span>`;
    p.fs.forEach((f, i) => { h += `<span class="op">×</span>` + fracHTML(f, xn[i + 1], xd[i + 1]); });
    const base = p.fs.reduce((v, f) => v * f.n.v / f.d.v, g.v / g.dv);
    h += `<span class="op">=</span><span class="ans">${fmt(base)} <span class="u">${ut(p.to)}/${ut(p.toD)}</span></span>`;
    if (p.mult) h += `<span class="op">× ${p.mult === 100 ? '100' : p.mult}</span><span class="op">=</span><span class="ans">${fmt(base * p.mult)} ${p.au || ''}</span>`;
    return h + '</div>';
  }

  /* ---------- กล่องลองทำ: กรอกคำตอบ → ตรวจ → ดูวิธีทำ ---------- */
  let uid = 0;
  function tryBox(label, q, ans, unitText, solHTML, note, tol) {
    const id = 'try' + (++uid);
    return `<div class="ex try" id="${id}" data-ans="${ans}"${tol ? ` data-tol="${tol}"` : ''}><div class="eyebrow">${label}</div><div class="q">${q}</div>
      <div class="tryrow"><input type="text" inputmode="decimal" autocomplete="off" placeholder="คำตอบ เช่น 3.01×10^23" aria-label="คำตอบ"><span class="unit">${unitText}</span>
      <button type="button" class="btn small" data-act="check">ตรวจคำตอบ</button><button type="button" class="btn small secondary" data-act="show">ดูวิธีทำ</button></div>
      <div class="fb" aria-live="polite"></div>
      <div class="sol" hidden><div class="scroll">${solHTML}</div>${note ? `<p class="note">${note}</p>` : ''}</div></div>`;
  }
  const walk = (v, fs) => fs.reduce((x, f) => x * f.n.v / f.d.v, v);
  const ex = (q, g, fs, to, o = {}) => {
    const G = { v: g[0], u: g[1], d: g[2] }, FS = fs.map(a => F(...a)), A = walk(G.v, FS);
    return tryBox(o.label || 'ตัวอย่าง · ลองคิดก่อน แล้วกดดูวิธีทำ', q, A, ut(to), chainHTML(G, FS, to, A), o.note);
  };
  const exR = (q, gr, fs, to, toD, o = {}) => {
    const p = { given: { v: gr[0], u: gr[1], dv: gr[2], du: gr[3] }, fs: fs.map(a => F(...a)), to, toD, mult: o.mult, au: o.au };
    const A = walk(gr[0] / gr[2], p.fs) * (o.mult || 1);
    return tryBox(o.label || 'ตัวอย่าง · ลองคิดก่อน แล้วกดดูวิธีทำ', q, A, o.au || `${ut(to)}/${ut(toD)}`, chainRatio(p), o.note);
  };
  const practice = (q, g, fs, to, note) => ex(q, g, fs, to, { label: 'แบบฝึก', note });

  /* ---------- ใบงาน: โจทย์หลายขั้น เฉลยเป็นโซ่แฟกเตอร์หลายชุด ---------- */
  /* chain([ปริมาณ, หน่วย, ข้อความแสดง], [[เศษ, หน่วย, ส่วน, หน่วย], …], หน่วยคำตอบ) → { a: คำตอบ, h: HTML } */
  const chain = (g, fs, to) => {
    const G = { v: g[0], u: g[1], d: g[2] }, FS = fs.map(a => F(...a)), A = walk(G.v, FS);
    return { a: A, h: chainHTML(G, FS, to, A) };
  };
  /* กล่องกรอกคำตอบตัวเลข พร้อมเฉลยที่เขียนเอง (o.tol = ค่าคลาดเคลื่อนที่ยอมรับ) */
  const tryX = (label, q, ans, unitText, solHTML, o = {}) => tryBox(label, q, ans, unitText, solHTML, o.note, o.tol);
  /* โจทย์ที่ตอบเป็นข้อความ/สมการ: คิดเองก่อน แล้วกดดูเฉลย */
  const reveal = (label, q, solHTML) => `<div class="ex"><div class="eyebrow">${label}</div><div class="q">${q}</div>
      <div class="tryrow"><button type="button" class="btn small secondary" data-act="show">ดูเฉลย</button></div>
      <div class="sol" hidden>${solHTML}</div></div>`;
  /* ดุลสมการ: เติมเลขสัมประสิทธิ์หน้าสาร (ใส่ 1 ด้วย) แล้วตรวจ
     sides = [[สารตั้งต้น…], [ผลิตภัณฑ์…]] · coefs = สัมประสิทธิ์ตามลำดับ · arrow = ข้อความบนลูกศร */
  function bal(label, sides, coefs, o = {}) {
    let k = 0;
    const cell = sp => `<span class="sp"><input type="text" inputmode="numeric" autocomplete="off" data-ans="${coefs[k++]}" data-tol="0.001" aria-label="สัมประสิทธิ์หน้า ${esc(sp.replace(/<[^>]+>/g, ''))}">${sp}</span>`;
    const lhs = sides[0].map(cell).join('<span class="op">+</span>');
    const arrow = `<span class="op arr">${o.over ? `<small>${o.over}</small>` : ''}→</span>`;
    const rhs = sides[1].map(cell).join('<span class="op">+</span>');
    k = 0;
    const plain = side => side.map(sp => { const c = coefs[k++]; return (c === 1 ? '' : c) + sp; }).join(' + ');
    const ans = plain(sides[0]) + ` → ` + plain(sides[1]);
    return `<div class="ex multi bal"><div class="eyebrow">${label}</div>${o.q ? `<div class="q">${o.q}</div>` : ''}
      <div class="baleq">${lhs}${arrow}${rhs}</div>
      <div class="tryrow"><button type="button" class="btn small" data-act="mcheck">ตรวจคำตอบ</button><button type="button" class="btn small secondary" data-act="show">ดูเฉลย</button></div>
      <div class="fb" aria-live="polite"></div>
      <div class="sol" hidden><div class="formula">${ans}</div>${o.note ? `<p class="note">${o.note}</p>` : ''}</div></div>`;
  }

  /* แบบฝึกหลายช่อง (เช่น หาโมลก่อน แล้วหามวล) */
  function multi(q, cells, result, hint) {
    const id = 'try' + (++uid);
    return `<div class="ex multi" id="${id}"><div class="eyebrow">แบบฝึก · คิดทีละขั้น</div><div class="q">${q}</div>
      <div class="scroll"><table class="ef"><tr><th>ปริมาณที่คำนวณ</th><th>คำตอบ</th><th>หน่วย</th></tr>
      ${cells.map((c, j) => `<tr><td style="text-align:left">${c[0]}</td><td><input type="text" inputmode="decimal" autocomplete="off" data-ans="${c[1]}" data-tol="${c[3] ?? ''}" aria-label="${esc(c[0])}"></td><td>${c[2] || '–'}</td></tr>`).join('')}</table></div>
      <div class="tryrow"><button type="button" class="btn small" data-act="mcheck">ตรวจคำตอบ</button><button type="button" class="btn small secondary" data-act="show">ดูเฉลย</button></div>
      <div class="fb" aria-live="polite"></div>
      <div class="sol" hidden><p class="note">${hint}</p><ol class="stord">${cells.map(c => `<li>${c[0]} = <b>${fmt(c[1])}</b> ${c[2] || ''}</li>`).join('')}</ol><p><b>สรุป</b> ${result}</p></div></div>`;
  }

  /* ปรนัยพร้อมเฉลย */
  function mcq(list) {
    return `<div class="mcqs">${list.map((m, i) => `<div class="mcq" data-a="${m.a}"><div class="q"><b>ข้อ ${i + 1}.</b> ${m.q}</div>
      <div class="opts">${m.o.map((t, k) => `<button type="button" class="opt" data-k="${k}"><b>${'กขคง'[k]}</b> <span>${t}</span></button>`).join('')}</div>
      <div class="explain" hidden></div><template>${m.e}</template></div>`).join('')}</div>`;
  }

  const ICONS = { atom: '⚛️', scale: '⚖️', flask: '🧪', gas: '💨', formula: '📐', drop: '💧', vol: '🧫', therm: '🌡️' };
  const card = (ic, h, body) => `<div class="card lesson"><h3><span class="ic" aria-hidden="true">${ICONS[ic] || '📘'}</span>${h}</h3>${body}</div>`;

  /* อ่านตัวเลขที่นักเรียนพิมพ์: 3.01e23 · 3.01x10^23 · 3.01×10²³ · 1,000 · −0.5 */
  const SUPR = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
  function parseNum(s) {
    let t = String(s || '').trim().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, c => SUPR[c]).replace(/[−–]/g, '-').replace(/,/g, '').replace(/\s+/g, '');
    t = t.replace(/(?:[x×*])10\^?([+-]?\d+)/i, 'e$1');
    if (/^10\^-?\d+$/.test(t)) t = "1e" + t.slice(3);
    if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return NaN;
    return parseFloat(t);
  }
  const close = (v, a, tol) => isFinite(v) && Math.abs(v - a) <= (tol || Math.max(Math.abs(a) * 0.02, 1e-9));

  function bind(root) {
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const box = b.closest('.ex'), act = b.dataset.act;
      if (act === 'show' && box) { const s = box.querySelector('.sol'); s.hidden = !s.hidden; b.dataset.l = b.dataset.l || b.textContent; b.textContent = s.hidden ? b.dataset.l : 'ซ่อนเฉลย'; return; }
      if (act === 'check' && box) {
        const inp = box.querySelector('input'), fb = box.querySelector('.fb'), v = parseNum(inp.value), a = +box.dataset.ans;
        if (!inp.value.trim()) { fb.className = 'fb'; fb.textContent = 'พิมพ์คำตอบก่อน (ตัวเลข)'; return; }
        if (!isFinite(v)) { fb.className = 'fb bad'; fb.textContent = 'อ่านตัวเลขไม่ได้ ลองพิมพ์แบบ 3.01×10^23 หรือ 3.01e23'; return; }
        const ok = close(v, a, box.dataset.tol ? +box.dataset.tol : 0);
        fb.className = 'fb ' + (ok ? 'ok' : 'bad');
        fb.textContent = ok ? '✓ ถูกต้อง เก่งมาก!' : '✗ ยังไม่ถูก ลองตรวจว่าหน่วยตัดกันครบหรือไม่ แล้วลองใหม่ หรือกดดูวิธีทำ';
        inp.classList.toggle('ok', ok); inp.classList.toggle('bad', !ok);
        return;
      }
      if (act === 'mcheck' && box) {
        let right = 0, n = 0;
        box.querySelectorAll('input[data-ans]').forEach(inp => {
          n++; const v = parseNum(inp.value), a = +inp.dataset.ans, tol = inp.dataset.tol ? +inp.dataset.tol : 0;
          const ok = close(v, a, tol || Math.max(Math.abs(a) * 0.02, 0.005)); if (ok) right++;
          inp.classList.toggle('ok', ok); inp.classList.toggle('bad', !ok);
        });
        const fb = box.querySelector('.fb'); fb.className = 'fb ' + (right === n ? 'ok' : 'bad');
        fb.textContent = right === n ? '✓ ถูกต้องทุกช่อง' : `ถูก ${right} จาก ${n} ช่อง · ช่องกรอบแดงยังไม่ถูก`;
        return;
      }
      if (b.classList.contains('opt')) {
        const q = b.closest('.mcq'); if (q.dataset.done) return;
        const a = +q.dataset.a, k = +b.dataset.k; q.dataset.done = 1;
        q.querySelectorAll('.opt').forEach(o => { o.disabled = true; if (+o.dataset.k === a) o.classList.add('right'); });
        if (k !== a) b.classList.add('wrong');
        const ex2 = q.querySelector('.explain'); ex2.hidden = false;
        ex2.innerHTML = (k === a ? '<b>✓ ถูกต้อง</b> · ' : '<b>✗ ยังไม่ถูก</b> · ') + q.querySelector('template').innerHTML;
      }
    });
    root.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
      const box = e.target.closest('.ex'); const b = box && box.querySelector('[data-act="check"],[data-act="mcheck"]'); if (b) b.click();
    });
  }

  /* สร้างหน้า: สารบัญ + แสดงทีละเรื่อง (แต่ละเรื่องมีลิงก์ของตัวเอง เช่น solution.html#u4) */
  function render(topics) {
    const toc = document.getElementById('toc'), main = document.getElementById('topics');
    const tocCard = toc.closest('section'), n = topics.length, baseTitle = document.title;
    toc.innerHTML = topics.map((t, i) => `<a href="#${t.id}"><span class="n">${i + 1}</span><span>${t.title}</span></a>`).join('');
    const pageLink = (t, i, cls, label) => t ? `<a class="${cls}" href="#${t.id}"><small>${label}</small><span>${i + 1}. ${t.title}</span></a>` : '<span></span>';
    // คลิปสอนสั้นแนวตั้ง (ถ้ามี) จาก shorts.js
    const unitKey = { 'mole-lesson': 'mole', solution: 'solution', stoichiometry: 'stoich' }[location.pathname.split('/').pop().replace('.html', '')];
    const shorts = t => window.SHORTS && unitKey ? window.SHORTS.findAll(unitKey, t.id) : [];
    const shortCard = (c, many) => c ? `<div class="card lesson video vertical"><h3><span class="ic" aria-hidden="true">📱</span>คลิปสอนสั้น${many ? ' · ' + c.title : ''}</h3><video controls playsinline preload="metadata" src="${c.src}#t=2"></video><p class="hint" style="margin:8px 0 0;text-align:center"><a href="shorts.html?unit=${c.unit}#${c.unit}-${c.id}">ดูคลิปสั้นเรื่องอื่น ๆ →</a></p></div>` : '';
    main.innerHTML = topics.map((t, i) => `<section class="topic" id="${t.id}" hidden><div class="topic-head"><span class="num">${i + 1}</span><div><div class="of">เรื่องที่ ${i + 1} จาก ${n}</div><h2>${t.title}</h2></div></div>
      ${shorts(t).map(c => shortCard(c, shorts(t).length > 1)).join('')}
      ${t.video ? `<div class="card lesson video"><h3><span class="ic" aria-hidden="true">🎬</span>คลิปสอนเรื่องนี้</h3><video controls playsinline preload="metadata" src="${t.video}#t=1"></video></div>` : ''}
      ${t.body}
      <nav class="pager" aria-label="เปลี่ยนเรื่อง">${pageLink(topics[i - 1], i - 1, 'prev', '← เรื่องก่อนหน้า')}<a class="totoc" href="#top">สารบัญ</a>${pageLink(topics[i + 1], i + 1, 'next', 'เรื่องถัดไป →')}</nav></section>`).join('');
    bind(main);

    // แสดงเฉพาะเรื่องที่เลือก ถ้าไม่ได้เลือกเรื่องใด แสดงสารบัญ
    function show() {
      const id = location.hash.slice(1), i = topics.findIndex(t => t.id === id);
      main.querySelectorAll('section.topic').forEach((sec, k) => {
        const on = k === i; sec.hidden = !on;
        if (!on) sec.querySelectorAll('video').forEach(v => v.pause());
      });
      tocCard.hidden = i >= 0;
      document.title = i >= 0 ? `${i + 1}. ${topics[i].title} | ${baseTitle}` : baseTitle;
      if (i >= 0) document.getElementById(id).scrollIntoView({ behavior: 'instant' });
      else if (id !== 'top') window.scrollTo({ top: 0, behavior: 'instant' });
      document.dispatchEvent(new CustomEvent('topicchange', { detail: { id: i >= 0 ? id : '' } }));
    }
    window.addEventListener('hashchange', show);
    show();
  }

  window.Chem = { NA, AMU, F, fmt, ut, fracHTML, chainHTML, ex, exR, practice, multi, mcq, card, render, chain, tryX, reveal, bal };
})();
