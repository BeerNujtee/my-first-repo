// เครื่องคำนวณโมล มวล และจำนวนอนุภาค
// มวลอะตอม (g/mol) ค่ามาตรฐานโดยประมาณจาก IUPAC
const ATOMIC_MASS = {
  H: 1.008, He: 4.003, Li: 6.94, Be: 9.012, B: 10.81, C: 12.011, N: 14.007, O: 15.999,
  F: 18.998, Ne: 20.180, Na: 22.990, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974,
  S: 32.06, Cl: 35.45, Ar: 39.95, K: 39.098, Ca: 40.078, Sc: 44.956, Ti: 47.867,
  V: 50.942, Cr: 51.996, Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546,
  Zn: 65.38, Ga: 69.723, Ge: 72.630, As: 74.922, Se: 78.971, Br: 79.904, Kr: 83.798,
  Rb: 85.468, Sr: 87.62, Y: 88.906, Zr: 91.224, Nb: 92.906, Mo: 95.95, Tc: 98,
  Ru: 101.07, Rh: 102.91, Pd: 106.42, Ag: 107.87, Cd: 112.41, In: 114.82, Sn: 118.71,
  Sb: 121.76, Te: 127.60, I: 126.90, Xe: 131.29, Cs: 132.91, Ba: 137.33, La: 138.91,
  Ce: 140.12, Pr: 140.91, Nd: 144.24, Pm: 145, Sm: 150.36, Eu: 151.96, Gd: 157.25,
  Tb: 158.93, Dy: 162.50, Ho: 164.93, Er: 167.26, Tm: 168.93, Yb: 173.05, Lu: 174.97,
  Hf: 178.49, Ta: 180.95, W: 183.84, Re: 186.21, Os: 190.23, Ir: 192.22, Pt: 195.08,
  Au: 196.97, Hg: 200.59, Tl: 204.38, Pb: 207.2, Bi: 208.98, Po: 209, At: 210, Rn: 222,
  Fr: 223, Ra: 226, Ac: 227, Th: 232.04, Pa: 231.04, U: 238.03, Np: 237, Pu: 244
};

const AVOGADRO = 6.02e23; // ค่าที่ใช้ในหนังสือเรียน

// แยกสูตรเคมี เช่น H2O, Ca(OH)2, CuSO4·5H2O, CuSO4.5H2O
function parseFormula(input) {
  let formula = input.trim().replace(/\s+/g, "");
  if (!formula) throw new Error("กรุณาพิมพ์สูตรเคมี");
  // แปลงตัวเลขห้อย (₀-₉) เป็นตัวเลขปกติ
  formula = formula.replace(/[₀-₉]/g, (d) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(d)));
  // สารประกอบไฮเดรต แยกด้วย · * หรือ .
  const parts = formula.split(/[·•*.]/);
  const total = {};
  for (const part of parts) {
    if (!part) throw new Error("สูตรเคมีไม่ถูกต้อง");
    const m = part.match(/^(\d+)(.*)$/);
    const coef = m ? parseInt(m[1], 10) : 1;
    const body = m ? m[2] : part;
    const counts = parseGroup(body);
    for (const el in counts) total[el] = (total[el] || 0) + counts[el] * coef;
  }
  return total;
}

function parseGroup(str) {
  let i = 0;
  function readNumber() {
    let s = "";
    while (i < str.length && /\d/.test(str[i])) s += str[i++];
    return s ? parseInt(s, 10) : 1;
  }
  function parse(closing) {
    const counts = {};
    while (i < str.length) {
      const ch = str[i];
      if (ch === "(" || ch === "[") {
        i++;
        const inner = parse(ch === "(" ? ")" : "]");
        const n = readNumber();
        for (const el in inner) counts[el] = (counts[el] || 0) + inner[el] * n;
      } else if (ch === ")" || ch === "]") {
        if (ch !== closing) throw new Error("วงเล็บไม่ครบคู่");
        i++;
        return counts;
      } else if (/[A-Z]/.test(ch)) {
        let el = ch;
        i++;
        if (i < str.length && /[a-z]/.test(str[i])) el += str[i++];
        if (!(el in ATOMIC_MASS)) throw new Error(`ไม่รู้จักธาตุ "${el}" (ตัวแรกต้องเป็นพิมพ์ใหญ่ ตัวที่สองพิมพ์เล็ก)`);
        const n = readNumber();
        counts[el] = (counts[el] || 0) + n;
      } else if (/[a-z]/.test(ch)) {
        throw new Error(`สัญลักษณ์ธาตุต้องขึ้นต้นด้วยตัวพิมพ์ใหญ่ (พบ "${ch}")`);
      } else {
        throw new Error(`มีอักขระที่ไม่รู้จัก "${ch}"`);
      }
    }
    if (closing) throw new Error("วงเล็บไม่ครบคู่");
    return counts;
  }
  const result = parse(null);
  if (Object.keys(result).length === 0) throw new Error("สูตรเคมีไม่ถูกต้อง");
  return result;
}

function atomicMass(el, rounded) {
  const m = ATOMIC_MASS[el];
  return rounded ? Math.round(m * 2) / 2 : m;
}

// แสดงตัวเลข: ถ้าใหญ่หรือเล็กมาก ใช้รูป a × 10^n
function fmt(x, digits = 4) {
  if (!isFinite(x)) return "-";
  if (x === 0) return "0";
  const abs = Math.abs(x);
  if (abs >= 1e5 || abs < 1e-3) {
    const exp = Math.floor(Math.log10(abs));
    let mant = x / Math.pow(10, exp);
    mant = parseFloat(mant.toPrecision(digits));
    return `${mant} × 10<sup>${exp}</sup>`;
  }
  return String(parseFloat(x.toPrecision(digits)));
}

function subscript(formula) {
  return formula.replace(/(\d+)/g, (m, d, offset, s) => {
    // ตัวเลขหน้าสูตร (สัมประสิทธิ์ของน้ำผลึก) ไม่ห้อย
    const prev = s[offset - 1];
    if (offset === 0 || /[·•*.]/.test(prev)) return d;
    return `<sub>${d}</sub>`;
  });
}

// ---------- ส่วนเชื่อมกับหน้าเว็บ ----------
const $ = (id) => document.getElementById(id);
let currentMolarMass = null;

function updateMolarMass() {
  const formula = $("formula").value;
  const rounded = $("rounded").checked;
  const out = $("mmResult");
  if (!formula.trim()) {
    currentMolarMass = null;
    out.innerHTML = '<span class="hint">พิมพ์สูตรเคมี แล้วระบบจะคำนวณมวลโมเลกุลให้</span>';
    return;
  }
  try {
    const counts = parseFormula(formula);
    let total = 0;
    let rows = "";
    for (const el in counts) {
      const am = atomicMass(el, rounded);
      const sub = am * counts[el];
      total += sub;
      rows += `<tr><td>${el}</td><td>${counts[el]}</td><td>${am}</td><td>${parseFloat(sub.toFixed(3))}</td></tr>`;
    }
    currentMolarMass = parseFloat(total.toFixed(3));
    $("manualMM").value = "";
    out.innerHTML = `
      <div>มวลโมเลกุลของ <b>${subscript(formula.trim())}</b></div>
      <div class="big">${currentMolarMass} g/mol</div>
      <table class="breakdown">
        <tr><th>ธาตุ</th><th>จำนวนอะตอม</th><th>มวลอะตอม</th><th>รวม</th></tr>
        ${rows}
      </table>`;
  } catch (e) {
    currentMolarMass = null;
    out.innerHTML = `<div class="error">⚠️ ${e.message}</div>`;
  }
  calculate();
}

function getMolarMass() {
  const manual = parseFloat($("manualMM").value);
  if (manual > 0) return manual;
  return currentMolarMass;
}

function readAmount() {
  const raw = $("amount").value.trim().replace(/,/g, "");
  if (!raw) return NaN;
  // รองรับ 3.01e23 หรือ 3.01x10^23 หรือ 3.01×10^23
  const m = raw.match(/^([\d.]+)\s*[x×*]\s*10\^?\s*(-?\d+)$/i);
  if (m) return parseFloat(m[1]) * Math.pow(10, parseInt(m[2], 10));
  return Number(raw);
}

function calculate() {
  const type = $("given").value;
  const value = readAmount();
  const out = $("calcResult");
  const unitLabel = { mass: "g", mol: "mol", particles: "อนุภาค" };
  $("unit").textContent = unitLabel[type];

  if ($("amount").value.trim() === "") {
    out.innerHTML = '<span class="hint">ใส่ตัวเลขที่โจทย์ให้มา แล้วดูผลลัพธ์ที่นี่</span>';
    return;
  }
  if (!(value > 0)) {
    out.innerHTML = '<div class="error">⚠️ กรุณาใส่ตัวเลขที่มากกว่า 0</div>';
    return;
  }
  const M = getMolarMass();
  const needM = type === "mass";
  if (needM && !M) {
    out.innerHTML = '<div class="error">⚠️ ต้องมีมวลโมเลกุลก่อน พิมพ์สูตรเคมีหรือใส่มวลโมเลกุลเอง</div>';
    return;
  }

  let mol, steps = [];
  if (type === "mass") {
    mol = value / M;
    steps.push(`จำนวนโมล = มวล ÷ มวลโมเลกุล = ${fmt(value)} ÷ ${fmt(M)} = <b>${fmt(mol)} mol</b>`);
  } else if (type === "mol") {
    mol = value;
  } else {
    mol = value / AVOGADRO;
    steps.push(`จำนวนโมล = จำนวนอนุภาค ÷ 6.02 × 10<sup>23</sup> = ${fmt(value)} ÷ 6.02 × 10<sup>23</sup> = <b>${fmt(mol)} mol</b>`);
  }

  const particles = mol * AVOGADRO;
  let html = `<div class="big">${fmt(mol)} mol</div>`;
  if (type !== "particles") {
    steps.push(`จำนวนอนุภาค = จำนวนโมล × 6.02 × 10<sup>23</sup> = ${fmt(mol)} × 6.02 × 10<sup>23</sup> = <b>${fmt(particles)} อนุภาค</b>`);
  }
  html += `<div>จำนวนอนุภาค (โมเลกุล/อะตอม/ไอออน) = <b>${fmt(particles)}</b></div>`;

  if (M) {
    const mass = mol * M;
    if (type !== "mass") {
      steps.push(`มวล = จำนวนโมล × มวลโมเลกุล = ${fmt(mol)} × ${fmt(M)} = <b>${fmt(mass)} g</b>`);
    }
    html += `<div>มวล = <b>${fmt(mass)} g</b></div>`;
  } else {
    html += '<div class="hint">ใส่สูตรเคมีหรือมวลโมเลกุล เพื่อคำนวณมวลเป็นกรัมด้วย</div>';
  }

  html += `<div class="steps"><b>วิธีคิด</b><br>${steps.join("<br>")}</div>`;
  out.innerHTML = html;
}

window.addEventListener("DOMContentLoaded", () => {
  $("formula").addEventListener("input", updateMolarMass);
  $("rounded").addEventListener("change", updateMolarMass);
  $("manualMM").addEventListener("input", calculate);
  $("given").addEventListener("change", calculate);
  $("amount").addEventListener("input", calculate);
  document.querySelectorAll(".chips button").forEach((b) => {
    b.addEventListener("click", () => {
      $("formula").value = b.dataset.f;
      updateMolarMass();
    });
  });
  updateMolarMass();
  calculate();
});

// สำหรับทดสอบใน Node
if (typeof module !== "undefined") module.exports = { parseFormula, ATOMIC_MASS, fmt };
