/* โมเลกุล 3 มิติแบบลูกบอลและแท่ง (ball-and-stick) ที่นักเรียนลากหมุนได้
   วาดเองด้วย canvas ไม่ต้องโหลดไลบรารีจากที่อื่น ใช้ได้ทั้งคอมและมือถือ
   ใช้ในหน้าบทเรียน: Chem.mol3d(['H2O', 'CO2'])  หรือใส่ <div class="mol3d" data-mols="H2O,CO2"></div> */
(function () {
  /* พิกัดอะตอม (อังสตรอม) จากความยาวพันธะและมุมพันธะจริง · b = [อะตอม, อะตอม, จำนวนพันธะ] (0 = แรงยึดไอออน) */
  const XYZ = {
    H2O: {"a":[["O",0.0,0.392,0.0],["H",0.759,-0.196,0.0],["H",-0.759,-0.196,0.0]],"b":[[0,1,1],[0,2,1]]},
    CO2: {"a":[["C",0.0,0.0,0.0],["O",1.16,0.0,0.0],["O",-1.16,0.0,0.0]],"b":[[0,1,2],[0,2,2]]},
    N2: {"a":[["N",-0.55,0.0,0.0],["N",0.55,0.0,0.0]],"b":[[0,1,3]]},
    O2: {"a":[["O",-0.605,0.0,0.0],["O",0.605,0.0,0.0]],"b":[[0,1,2]]},
    H2: {"a":[["H",-0.37,0.0,0.0],["H",0.37,0.0,0.0]],"b":[[0,1,1]]},
    CH4: {"a":[["C",0.0,0.0,0.0],["H",0.629,0.629,0.629],["H",0.629,-0.629,-0.629],["H",-0.629,0.629,-0.629],["H",-0.629,-0.629,0.629]],"b":[[0,1,1],[0,2,1],[0,3,1],[0,4,1]]},
    NH3: {"a":[["N",0.0,0.282,0.0],["H",0.0,-0.094,0.937],["H",-0.812,-0.094,-0.469],["H",0.812,-0.094,-0.469]],"b":[[0,1,1],[0,2,1],[0,3,1]]},
    C2H4: {"a":[["C",-0.67,0.0,0.0],["C",0.67,0.0,0.0],["H",-1.24,-0.929,0.0],["H",-1.24,0.929,0.0],["H",1.24,-0.929,0.0],["H",1.24,0.929,0.0]],"b":[[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]]},
    C6H6: {"a":[["C",1.39,-0.0,0.0],["C",0.695,1.204,0.0],["C",-0.695,1.204,0.0],["C",-1.39,-0.0,0.0],["C",-0.695,-1.204,0.0],["C",0.695,-1.204,0.0],["H",2.48,-0.0,0.0],["H",1.24,2.148,0.0],["H",-1.24,2.148,0.0],["H",-2.48,0.0,0.0],["H",-1.24,-2.148,0.0],["H",1.24,-2.148,0.0]],"b":[[0,1,2],[0,6,1],[1,2,1],[1,7,1],[2,3,2],[2,8,1],[3,4,1],[3,9,1],[4,5,2],[4,10,1],[5,0,1],[5,11,1]]},
    CH3COOH: {"a":[["C",-0.988,0.159,-0.0],["C",0.532,0.159,-0.0],["O",1.137,1.207,-0.0],["O",1.202,-1.001,-0.0],["H",2.172,-1.001,-0.0],["H",-1.351,0.159,-1.028],["H",-1.351,1.049,0.514],["H",-1.351,-0.731,0.514]],"b":[[0,1,1],[1,2,2],[1,3,1],[3,4,1],[0,5,1],[0,6,1],[0,7,1]]},
    C2H5OH: {"a":[["C",-1.022,0.185,-0.0],["C",0.508,0.185,-0.0],["O",0.985,-1.163,-0.0],["H",1.945,-1.162,-0.0],["H",-1.386,0.185,-1.028],["H",-1.386,1.075,0.514],["H",-1.386,-0.705,0.514],["H",0.871,0.699,0.89],["H",0.871,0.699,-0.89]],"b":[[0,1,1],[1,2,1],[2,3,1],[0,4,1],[0,5,1],[0,6,1],[1,7,1],[1,8,1]]},
    NaCl: {"a":[["Na",-2.4,-2.4,-2.4],["Cl",-2.4,-2.4,0.0],["Na",-2.4,-2.4,2.4],["Cl",-2.4,-0.0,-2.4],["Na",-2.4,-0.0,0.0],["Cl",-2.4,-0.0,2.4],["Na",-2.4,2.4,-2.4],["Cl",-2.4,2.4,0.0],["Na",-2.4,2.4,2.4],["Cl",-0.0,-2.4,-2.4],["Na",-0.0,-2.4,0.0],["Cl",-0.0,-2.4,2.4],["Na",-0.0,-0.0,-2.4],["Cl",-0.0,-0.0,0.0],["Na",-0.0,-0.0,2.4],["Cl",-0.0,2.4,-2.4],["Na",-0.0,2.4,0.0],["Cl",-0.0,2.4,2.4],["Na",2.4,-2.4,-2.4],["Cl",2.4,-2.4,0.0],["Na",2.4,-2.4,2.4],["Cl",2.4,-0.0,-2.4],["Na",2.4,-0.0,0.0],["Cl",2.4,-0.0,2.4],["Na",2.4,2.4,-2.4],["Cl",2.4,2.4,0.0],["Na",2.4,2.4,2.4]],"b":[[0,1,0],[0,3,0],[0,9,0],[1,2,0],[1,4,0],[1,10,0],[2,5,0],[2,11,0],[3,4,0],[3,6,0],[3,12,0],[4,5,0],[4,7,0],[4,13,0],[5,8,0],[5,14,0],[6,7,0],[6,15,0],[7,8,0],[7,16,0],[8,17,0],[9,10,0],[9,12,0],[9,18,0],[10,11,0],[10,13,0],[10,19,0],[11,14,0],[11,20,0],[12,13,0],[12,15,0],[12,21,0],[13,14,0],[13,16,0],[13,22,0],[14,17,0],[14,23,0],[15,16,0],[15,24,0],[16,17,0],[16,25,0],[17,26,0],[18,19,0],[18,21,0],[19,20,0],[19,22,0],[20,23,0],[21,22,0],[21,24,0],[22,23,0],[22,25,0],[23,26,0],[24,25,0],[25,26,0]]}
  };
  const INFO = {
    H2O: { f: 'H₂O', n: 'น้ำ', s: 'มุมงอ (มุมพันธะ 104.5°)', t: 'สารโคเวเลนต์ 1 โมเลกุลมี H 2 อะตอม และ O 1 อะตอม' },
    CO2: { f: 'CO₂', n: 'คาร์บอนไดออกไซด์', s: 'เส้นตรง (มุมพันธะ 180°)', t: 'C กับ O ยึดกันด้วยพันธะคู่ (2 แท่ง) ทั้งสองข้าง' },
    CH4: { f: 'CH₄', n: 'มีเทน', s: 'ทรงสี่หน้า (มุมพันธะ 109.5°)', t: 'แก๊สหุงต้มและแก๊สชีวภาพ เผาไหม้ได้ CO₂ กับ H₂O' },
    NH3: { f: 'NH₃', n: 'แอมโมเนีย', s: 'พีระมิดฐานสามเหลี่ยม (มุมพันธะ 107°)', t: 'N อยู่บนยอด H 3 อะตอมเป็นฐาน' },
    N2: { f: 'N₂', n: 'แก๊สไนโตรเจน', s: 'เส้นตรง', t: 'N 2 อะตอมยึดกันด้วยพันธะสาม (3 แท่ง) N₂ 1 โมเลกุลจึงมี N 2 อะตอม' },
    O2: { f: 'O₂', n: 'แก๊สออกซิเจน', s: 'เส้นตรง', t: 'O 2 อะตอมยึดกันด้วยพันธะคู่' },
    H2: { f: 'H₂', n: 'แก๊สไฮโดรเจน', s: 'เส้นตรง', t: 'โมเลกุลที่เล็กและเบาที่สุด' },
    C2H4: { f: 'C₂H₄', n: 'เอทีน (เอทิลีน)', s: 'แบนราบ (มุมพันธะประมาณ 120°)', t: 'สูตรอย่างง่าย CH₂ · n = 2 · C กับ C ยึดกันด้วยพันธะคู่' },
    C6H6: { f: 'C₆H₆', n: 'เบนซีน', s: 'วงหกเหลี่ยมแบนราบ', t: 'สูตรอย่างง่าย CH · n = 6' },
    CH3COOH: { f: 'CH₃COOH', n: 'กรดแอซิติก (กรดน้ำส้ม)', s: 'C ตัวที่ต่อกับ O แบนราบ ส่วน CH₃ เป็นทรงสี่หน้า', t: 'สูตรโมเลกุล C₂H₄O₂ · สูตรอย่างง่าย CH₂O · n = 2' },
    C2H5OH: { f: 'C₂H₅OH', n: 'เอทานอล', s: 'C แต่ละอะตอมเป็นทรงสี่หน้า', t: 'ตัวละลายที่พบในแอลกอฮอล์ล้างแผลและเจลล้างมือ' },
    NaCl: { f: 'NaCl', n: 'โซเดียมคลอไรด์ (เกลือแกง)', s: 'ผลึกลูกบาศก์', t: 'สารไอออนิกไม่มีโมเลกุล Na⁺ กับ Cl⁻ เรียงสลับกันเป็นผลึก อัตราส่วน 1 : 1 จึงเขียนสูตรเป็น NaCl (1 หน่วยสูตร มี 2 ไอออน)', ionic: 1 }
  };
  /* สีมาตรฐาน CPK · r = รัศมีลูกบอล (Å) · m = มวลอะตอมที่ใช้ในบทเรียน */
  const EL = {
    H: { c: '#f4f6f8', r: 0.26, m: 1, name: 'ไฮโดรเจน' }, C: { c: '#3c4350', r: 0.38, m: 12, name: 'คาร์บอน' },
    N: { c: '#3b6fe0', r: 0.37, m: 14, name: 'ไนโตรเจน' }, O: { c: '#e0352b', r: 0.37, m: 16, name: 'ออกซิเจน' },
    Na: { c: '#9b5de5', r: 0.5, m: 23, name: 'โซเดียมไอออน', lab: 'Na⁺' }, Cl: { c: '#2fb24c', r: 0.72, m: 35.5, name: 'คลอไรด์ไอออน', lab: 'Cl⁻' }
  };
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* สีอ่อน/เข้มของลูกบอล สำหรับแสงเงา */
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255];
    return 'rgb(' + ch.map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).join(',') + ')';
  }
  function formulaInfo(key) {
    const cnt = {}; XYZ[key].a.forEach(a => { cnt[a[0]] = (cnt[a[0]] || 0) + 1; });
    return cnt;
  }

  function markup(keys) {
    const k0 = keys[0];
    return `<div class="mol3d" data-mols="${keys.join(',')}">
      ${keys.length > 1 ? `<div class="m3-pick" role="group" aria-label="เลือกโมเลกุล">${keys.map((k, i) => `<button type="button" data-mol="${k}" aria-pressed="${i === 0}">${INFO[k].f}</button>`).join('')}</div>` : ''}
      <div class="m3-stage"><canvas role="img" aria-label="แบบจำลองโมเลกุล 3 มิติ ${INFO[k0].n}"></canvas>
        <div class="m3-hint" aria-hidden="true">☝ ลากเพื่อหมุน</div>
        <div class="m3-tools"><button type="button" data-m3="spin" aria-pressed="${!reduce}" title="หมุนเอง">⟳ หมุนเอง</button><button type="button" data-m3="lab" aria-pressed="true" title="แสดงสัญลักษณ์ธาตุ">ชื่อธาตุ</button><button type="button" data-m3="reset" title="กลับมุมเดิม">รีเซ็ต</button></div>
      </div>
      <div class="m3-info" aria-live="polite"></div></div>`;
  }

  function infoHTML(key) {
    const I = INFO[key], cnt = formulaInfo(key), els = Object.keys(cnt);
    const legend = els.map(e => `<span class="m3-el"><i style="background:${EL[e].c}"></i>${EL[e].lab || e} = ${EL[e].name}</span>`).join('');
    let mass = '';
    if (!I.ionic) {
      // มวลโมเลกุลจากผลรวมมวลอะตอม เหมือนเรื่องที่ 2
      const parts = els.map(e => (cnt[e] > 1 ? cnt[e] + '(' + EL[e].m + ')' : String(EL[e].m)));
      const sum = els.reduce((s, e) => s + cnt[e] * EL[e].m, 0);
      mass = `<div class="m3-row"><b>นับอะตอม</b> ${els.map(e => `${e} ${cnt[e]} อะตอม`).join(' · ')}</div>
        <div class="m3-row"><b>มวลโมเลกุล</b> ${parts.join(' + ')} = <b>${+sum.toFixed(2)}</b></div>`;
    }
    return `<div class="m3-title"><b>${I.f}</b> ${I.n}</div><div class="m3-legend">${legend}</div>
      <div class="m3-row"><b>รูปร่าง</b> ${I.s}</div>${mass}<p class="note">${I.t}</p>`;
  }

  function setup(root) {
    if (root.dataset.ready) return; root.dataset.ready = 1;
    const cv = root.querySelector('canvas'), ctx = cv.getContext('2d'), info = root.querySelector('.m3-info'), hint = root.querySelector('.m3-hint');
    let key, R, spin = !reduce, labels = true, scale = 1, visible = false, raf = 0, last = 0;
    let vx = 0, vy = 0, drag = null;
    const ROT0 = rotXY(0.35, -0.5);

    function rotXY(ax, ay) { // หมุนรอบแกน x แล้ว y
      const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
      return [[cy, 0, sy], [sx * sy, cx, -sx * cy], [-cx * sy, sx, cx * cy]];
    }
    function mul(A, B) { return A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])); }
    function ortho(M) { // กันเมทริกซ์เพี้ยนเมื่อหมุนนาน ๆ
      const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
      const a = n(M[0]), b0 = M[1], d = a[0] * b0[0] + a[1] * b0[1] + a[2] * b0[2];
      const b = n(b0.map((x, i) => x - d * a[i]));
      return [a, b, [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]];
    }
    function choose(k) {
      key = k; R = ROT0;
      const P = XYZ[k].a; let ext = 0;
      P.forEach(a => { ext = Math.max(ext, Math.hypot(a[1], a[2], a[3]) + EL[a[0]].r); });
      scale = 1 / Math.max(ext, 1.9); // โมเลกุลเล็กไม่ขยายจนล้นกรอบ
      info.innerHTML = infoHTML(k);
      cv.setAttribute('aria-label', 'แบบจำลองโมเลกุล 3 มิติ ' + INFO[k].n + ' ' + INFO[k].f + ' ลากเพื่อหมุน');
      root.querySelectorAll('[data-mol]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mol === k)));
      draw();
    }

    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const S = Math.min(w, h) * 0.4 * scale, cam = 4.5; // ระยะกล้อง: ของที่อยู่ใกล้ดูใหญ่กว่า
      const A = XYZ[key].a.map(a => {
        const x = a[1], y = a[2], z = a[3];
        const X = R[0][0] * x + R[0][1] * y + R[0][2] * z, Y = R[1][0] * x + R[1][1] * y + R[1][2] * z, Z = R[2][0] * x + R[2][1] * y + R[2][2] * z;
        const p = cam / (cam - Z * scale);
        return { e: a[0], x: w / 2 + X * S * p, y: h / 2 - Y * S * p, z: Z, p };
      });
      const items = [];
      A.forEach((a, i) => items.push({ z: a.z, t: 0, i }));
      XYZ[key].b.forEach(b => {
        const a = A[b[0]], c = A[b[1]];
        // ครึ่งแท่งพันธะวาดก่อนลูกบอลของตัวเองเสมอ ลูกบอลจึงไม่ถูกแท่งทับ
        items.push({ z: a.z - 1e-3, t: 1, a, c, o: b[2] });
        items.push({ z: c.z - 1e-3, t: 1, a: c, c: a, o: b[2] });
      });
      items.sort((m, n) => m.z - n.z);
      ctx.lineCap = 'round';
      items.forEach(it => {
        if (it.t === 1) { // ครึ่งแท่งพันธะ สีตามอะตอมฝั่งนั้น
          const a = it.a, c = it.c, mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2;
          const dx = c.x - a.x, dy = c.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
          const ion = it.o === 0, n = Math.max(it.o, 1), wid = S * (ion ? 0.035 : n > 1 ? 0.07 : 0.11) * a.p;
          const gap = S * 0.13 * a.p;
          for (let k = 0; k < n; k++) {
            const off = (k - (n - 1) / 2) * gap;
            ctx.beginPath(); ctx.moveTo(a.x + nx * off, a.y + ny * off); ctx.lineTo(mx + nx * off, my + ny * off);
            ctx.strokeStyle = ion ? 'rgba(91,104,128,.45)' : shade(EL[a.e].c, -0.25); ctx.lineWidth = wid + 1.5; ctx.stroke();
            if (!ion) { ctx.strokeStyle = shade(EL[a.e].c, a.e === 'H' ? -0.08 : 0.1); ctx.lineWidth = wid; ctx.stroke(); }
          }
          return;
        }
        const a = A[it.i], E = EL[a.e], r = E.r * S * a.p;
        const g = ctx.createRadialGradient(a.x - r * 0.35, a.y - r * 0.4, r * 0.1, a.x, a.y, r);
        g.addColorStop(0, shade(E.c, 0.75)); g.addColorStop(0.45, E.c); g.addColorStop(1, shade(E.c, a.e === 'H' ? -0.35 : -0.5));
        ctx.beginPath(); ctx.arc(a.x, a.y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(11,33,63,.35)'; ctx.stroke();
        if (labels && r > 7) {
          ctx.font = `600 ${Math.max(10, Math.min(r * 0.85, 22))}px Prompt, Sarabun, sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillStyle = a.e === 'H' ? '#16233a' : '#fff';
          ctx.fillText(E.lab || a.e, a.x, a.y + 1);
        }
      });
    }

    function tick(t) {
      raf = 0; if (!visible) return;
      const dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (!drag) {
        if (Math.abs(vx) + Math.abs(vy) > 1e-4) { R = ortho(mul(rotXY(vx, vy), R)); vx *= 0.93; vy *= 0.93; }
        else if (spin) R = ortho(mul(rotXY(0, dt * 0.0007), R));
      }
      draw();
      if (spin || drag || Math.abs(vx) + Math.abs(vy) > 1e-4) raf = requestAnimationFrame(tick); else last = 0;
    }
    function go() { if (!raf && visible) raf = requestAnimationFrame(tick); }

    cv.addEventListener('pointerdown', e => {
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; vx = vy = 0; cv.setPointerCapture(e.pointerId);
      if (hint) hint.classList.add('gone'); go();
    });
    cv.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      vy = dx * 0.01; vx = dy * 0.01; R = ortho(mul(rotXY(vx, vy), R)); draw();
    });
    const up = e => { if (drag && e.pointerId === drag.id) { drag = null; go(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    // ใช้ปุ่มลูกศรบนแป้นพิมพ์หมุนได้
    cv.tabIndex = 0;
    cv.addEventListener('keydown', e => {
      const m = { ArrowLeft: [0, -0.2], ArrowRight: [0, 0.2], ArrowUp: [-0.2, 0], ArrowDown: [0.2, 0] }[e.key];
      if (!m) return; e.preventDefault(); R = ortho(mul(rotXY(m[0], m[1]), R)); draw();
    });
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.mol) { choose(b.dataset.mol); return; }
      const act = b.dataset.m3;
      if (act === 'spin') { spin = !spin; b.setAttribute('aria-pressed', String(spin)); go(); }
      if (act === 'lab') { labels = !labels; b.setAttribute('aria-pressed', String(labels)); draw(); }
      if (act === 'reset') { R = ROT0; vx = vy = 0; draw(); }
    });
    // วาดเฉพาะตอนที่กล่องอยู่บนจอ ประหยัดแบตมือถือ
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; if (visible) { draw(); go(); } }).observe(cv);
    } else { visible = true; go(); }
    window.addEventListener('resize', () => draw());
    choose(root.dataset.mols.split(',').filter(k => XYZ[k])[0]);
  }

  function init() {
    document.querySelectorAll('.mol3d').forEach(el => {
      if (!el.querySelector('canvas')) {
        const keys = el.dataset.mols.split(',').filter(k => XYZ[k]);
        if (!keys.length) return;
        const tmp = document.createElement('div'); tmp.innerHTML = markup(keys); const nw = tmp.firstElementChild;
        el.replaceWith(nw); el = nw;
      }
      setup(el);
    });
  }
  const mol3d = keys => markup(keys.filter(k => XYZ[k]));
  window.Chem = Object.assign(window.Chem || {}, { mol3d });
  window.Mol3D = { XYZ, INFO, init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
