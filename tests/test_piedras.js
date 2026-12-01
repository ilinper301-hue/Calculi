// prueba de humo del catálogo (node tests/test_piedras.js)
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..', 'src', 'js');
const listar = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap(x => x.isDirectory() ? listar(path.join(d, x.name)) : [path.join(d, x.name)]);
const ctx = { console, window: {}, document: { querySelector: () => null, addEventListener() {} }, localStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false }), addEventListener() {} };
vm.createContext(ctx);
const files = ['00-util.js', '10-datos.js', '20-visual.js', '30-motor.js'].map(f => path.join(R, f)).concat(listar(path.join(R, 'estrategias')), [path.join(R, '46-piedras-datos.js')]);
for (const f of files) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
// 48-extras necesita cosas de otros archivos: se cargan solo las funciones del catálogo
let src = fs.readFileSync(path.join(R, '48-extras.js'), 'utf8');
const ini = src.indexOf('const PIEDRA_MIN_EST'), fin = src.indexOf('let PIEDRAS_PEND');
vm.runInContext(src.slice(ini, fin) + ';globalThis.piedrasCurso=piedrasCurso;globalThis.piedrasGanadas=piedrasGanadas;globalThis.PTIPOS=PTIPOS;globalThis.ESTR=ESTR;', ctx);
const { piedrasCurso, piedrasGanadas, PTIPOS, ESTR } = ctx; let err = 0; const no = m => { err++; console.log('✗', m); };
const todos = new Set(), nombres = new Set();
for (let c = 1; c <= 6; c++) {
  const L = piedrasCurso(c), nS = ESTR.delCurso(c).length;
  if (L.length !== nS + 5) no(`${c}.º: ${L.length} piedras, esperadas ${nS + 5}`);
  const tipos = PTIPOS.map((_, t) => L.filter(p => p.t === t).length);
  if (tipos.some(n => n < 1)) no(`${c}.º: falta un tipo ${tipos}`);
  L.forEach((p, i) => { if (/^Piedra \d+$/.test(p.n)) no(`${c}.º #${i + 1}: sin nombre`); if (nombres.has(p.n)) no(`nombre repetido: ${p.n}`); nombres.add(p.n); if (!p.txt) no(`${c}.º #${i + 1}: sin logro`); if (p.f && !/^[a-z-]+$/.test(p.f)) no('archivo raro ' + p.f); });
  console.log(`${c}.º: ${L.length} piedras · ${PTIPOS.map((t, k) => t + ' ' + tipos[k]).join(', ')}`);
}
// alumno nuevo: ninguna; alumno que domina todo: todas
const vacio = { e: {}, diario: { d: {} } };
if (piedrasGanadas(vacio).length) no('un alumno nuevo no debe tener piedras');
const todo = { e: Object.fromEntries(ESTR.lista.map(e => [e.id, { tut: true, est: 3 }])), diario: { d: {} } };
const tot = [1, 2, 3, 4, 5, 6].reduce((s, c) => s + piedrasCurso(c).length, 0);
if (piedrasGanadas(todo).length !== tot) no(`dominando todo deberían ser ${tot} y son ${piedrasGanadas(todo).length}`);
const uno = { e: { versincontar: { tut: true, est: 1 } }, diario: { d: {} } };
console.log('alumno con 1 truco visto (1 estrella):', piedrasGanadas(uno).map(p => p.n).join(', ') || 'ninguna');
const dos = { e: { versincontar: { tut: true, est: 2 }, masmenos1: { tut: true, est: 3 } }, diario: { d: {} } };
console.log('con 2 trucos (2★ y 3★):', piedrasGanadas(dos).map(p => p.n).join(', '));
// ningún archivo debe llamar a piedra() con un número (formato antiguo): rompía la pantalla de inicio
for (const f of listar(R)) { const t = fs.readFileSync(f, 'utf8'); if (/\bpiedra\(\s*(\d|Math\.)/.test(t)) no(`${path.basename(f)}: llama a piedra() con un número; usa piedra(p, tam) o ultimaPiedra(a, tam)`); }
console.log(err ? `${err} fallos` : 'Catálogo correcto ✓');
process.exit(err ? 1 : 0);
