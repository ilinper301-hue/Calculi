/* ===== Cálculo diario, colección de piedrecitas, modo daltonismo y resumen para Tabula ===== */

/* ---------- Cálculo diario: 2 minutos mezclando trucos, contra tu propio récord ---------- */
function trucosDiario(a) {
  const L = ESTR.lista.filter(e => e.curso <= cursoDe(a) && abierta(a, e) && (a.e[e.id] || {}).n > 0);
  return L.length ? L : ESTR.delCurso(cursoDe(a)).filter(e => abierta(a, e)).slice(0, 3);
}
function itemDiario(a, prev) {
  const L = trucosDiario(a); let e, it, nivel;
  for (let k = 0; k < 10; k++) { e = pick(L); nivel = Math.max(2, nivelPara(a, e)); it = e.item(nivel); if (!prev || it.q !== prev.q) break; }
  return Object.assign({ id: e.id, nivel }, prepararItem(it, nivel));
}
const tiempoDiario = () => { const q = Math.max(0, SES.lim - Math.floor((Date.now() - SES.t0) / 1000)); return `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; };
function relojDiario() {
  const s = SES, t = setInterval(() => {
    if (SES !== s || scr !== 'ej') return clearInterval(t);
    const r = $('#reloj'), g = $('#pgi'); if (r) r.textContent = tiempoDiario(); if (g) g.style.width = Math.min(100, ((Date.now() - SES.t0) / 1000 / SES.lim) * 100) + '%';
    if (Date.now() - SES.t0 >= SES.lim * 1000 && !SES.bloq) { clearInterval(t); terminar(); }
  }, 250);
}
const diarioHoy = a => (a.diario.d || {})[hoy()] !== undefined;
function terminarDiario(a, antes) {
  const ok = SES.ok, rec = ok > (a.diario.mejor || 0) && !MODO_DOCENTE;
  if (!MODO_DOCENTE) { a.diario.d[hoy()] = Math.max(ok, a.diario.d[hoy()] || 0); if (rec) a.diario.mejor = ok; a.mt = Date.now(); guardar(); }
  RES = { tipo: 'diario', ok, rec, mejor: a.diario.mejor, nuevas: [] };
  SON.fin(); go('res');
}
function resDiario(r) {
  setTimeout(() => { if (scr === 'res') decir(r.rec ? '¡Nuevo récord!' : '¡Bien hecho!'); }, 300);
  return `<div class="res pop">${mascota(140, 'feliz')}<div class="big-n">${r.ok}</div><h2>${r.rec ? '¡Nuevo récord!' : r.ok ? '¡Bien hecho!' : '¡Mañana más!'}</h2>
  <p class="mut" style="margin:0;font-size:1.1rem">${r.ok} ${r.ok === 1 ? 'acierto' : 'aciertos'} en 2 minutos · Tu récord: ${r.mejor}</p>${nuevaPiedra(r)}</div>
  <div class="acts"><button class="bt sec" onclick="empezar('diario')">${ico('refresh', 20)}Otra vez</button><button class="bt" onclick="go('inicio')">Seguir${ico('chev', 20, 2.4)}</button></div>`;
}

/* ---------- Colección de piedrecitas (los «calculi» romanos) ----------
   Una piedra por logro, siempre en el mismo orden y sin repetirse: 20 por curso (21 en 1.º), con los 6 tipos en cada curso
   (rocas, cristales, gemas, metales, fósiles y preciosas). Cada truco del curso da una piedra y el resto son hitos del curso.
   No se guarda nada nuevo: se calcula a partir del progreso. Nombres y dibujos en 46-piedras-datos.js; detalles en docs/piedras.md */
const PIEDRA_MIN_EST = 2;      // estrellas en un truco para ganar su piedra
const PIEDRA_HITOS = [10, 25]; // estrellas sumadas en los trucos del curso para los dos hitos de estrellas
const PTIPOS = ['Roca', 'Cristal', 'Gema', 'Metal', 'Fósil', 'Preciosa'];
const PTIPO_DES = ['Las rocas son la piel de la Tierra: se forman por fuego, agua o presión durante millones de años.',
  'Los cristales crecen muy despacito y tienen caras rectas que brillan. ¡Cada uno tiene su forma!',
  'Las gemas de colores se pulen para hacer collares y adornos. Se usan desde hace miles de años.',
  'Los metales brillan y se pueden moldear con fuego. Con ellos se hacían monedas, herramientas y joyas.',
  'Un fósil es el recuerdo de un ser vivo de hace millones de años que se convirtió en piedra.',
  'Las piedras preciosas son raras y muy duras. ¡Por eso solo las consigues con mucho esfuerzo!'];
const estDe = (a, id) => (a.e[id] || {}).est || 0;
const _PC = {};
function piedrasCurso(c) {
  const L = ESTR.delCurso(c); if (!L.length) return [];
  if (_PC[c] && _PC[c].n === L.length) return _PC[c].l;
  const ids = L.map(e => e.id), nom = PIEDRAS_NOM[c] || [], suma = a => ids.reduce((s, id) => s + estDe(a, id), 0);
  const E = e => ({ txt: `Consigue ${PIEDRA_MIN_EST} estrellas en «${e.n}»`, ok: a => estDe(a, e.id) >= PIEDRA_MIN_EST });
  const ord = [{ txt: 'Aprende tu primer truco de este curso', ok: a => ids.some(id => (a.e[id] || {}).tut) },
    ...L.slice(0, 11).map(E),
    { txt: `Reúne ${PIEDRA_HITOS[0]} estrellas en los trucos de ${c}.º`, ok: a => suma(a) >= PIEDRA_HITOS[0] },
    ...L.slice(11).map(E),
    { txt: `Reúne ${PIEDRA_HITOS[1]} estrellas en los trucos de ${c}.º`, ok: a => suma(a) >= PIEDRA_HITOS[1] },
    { txt: 'Prueba todos los trucos del curso (1 estrella en cada uno)', ok: a => ids.every(id => estDe(a, id) >= 1) },
    { txt: 'Consigue 3 estrellas en todos los trucos del curso', ok: a => ids.every(id => estDe(a, id) >= 3) }];
  const cuenta = [4, 4, 4, 3, Math.max(1, ord.length - 17), 2];
  /* el nombre se toma por tipo y orden dentro del tipo (así, con menos trucos, cada tipo conserva sus nombres) */
  const tam = [4, 4, 4, 3, c === 1 ? 4 : 3, 2], ini = [0, 4, 8, 12, 15, c === 1 ? 19 : 18];
  const l = ord.map((o, i) => { let t = 0, tope = cuenta[0]; while (i >= tope && t < 5) tope += cuenta[++t];
    const r = i - (tope - cuenta[t]), x = r < tam[t] ? nom[ini[t] + r] || [] : []; return { c, i, t, n: x[0] || 'Piedra ' + (i + 1), f: x[1] || '', txt: o.txt, ok: o.ok }; });
  _PC[c] = { n: L.length, l }; return l;
}
function piedrasGanadas(a) {
  if (!a || MODO_DOCENTE) return [];
  const r = []; for (let c = 1; c <= 6; c++) for (const p of piedrasCurso(c)) if (p.ok(a)) r.push(p);
  return r;
}
const piedrasDe = a => piedrasGanadas(a).length;
const clavePiedra = p => p.c + '.' + p.i;
const clavesPiedras = a => piedrasGanadas(a).map(clavePiedra);
const nuevasPiedras = (a, antes) => piedrasGanadas(a).filter(p => !antes.includes(clavePiedra(p)));
let PIEDRAS_PEND = []; /* piedras ganadas al acabar el tutorial: se anuncian en el resultado de la práctica guiada */
const PCOL = [['#F87171', '#B91C1C'], ['#FB923C', '#C2410C'], ['#FBBF24', '#B45309'], ['#A3E635', '#4D7C0F'], ['#34D399', '#047857'], ['#22D3EE', '#0E7490'],
  ['#60A5FA', '#1D4ED8'], ['#A78BFA', '#6D28D9'], ['#F472B6', '#BE185D'], ['#94A3B8', '#475569'], ['#D6B58C', '#8A6A3F']];
const PNOM = ['Ágata', 'Jaspe', 'Ámbar', 'Jade', 'Malaquita', 'Turquesa', 'Lapislázuli', 'Amatista', 'Cuarzo rosa', 'Granito', 'Arenisca'];
function piedraGen(k, tam, oro) {
  let x = (k + 1) * 2654435761 % 4294967296; const r = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
  const [c1, c2] = oro ? ['#FCD34D', '#B45309'] : PCOL[k % PCOL.length];
  const pts = []; for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2, rr = 34 + r() * 8; pts.push([50 + Math.cos(t) * rr * 1.1, 52 + Math.sin(t) * rr * .86]); }
  let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 0; i < 12; i++) { const p = pts[i], q = pts[(i + 1) % 12]; d += `Q${p[0]} ${p[1]} ${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2}`; } d += 'Z';
  const tipo = Math.floor(r() * 4), id = 'pd' + k;
  const dib = tipo === 0 ? Array.from({ length: 5 }, () => `<circle cx="${30 + r() * 40}" cy="${34 + r() * 36}" r="${2 + r() * 4}" fill="${c2}" opacity=".45"/>`).join('')
    : tipo === 1 ? `<path d="M14 ${44 + r() * 8}Q50 ${30 + r() * 20} 88 ${46 + r() * 8}M16 ${60 + r() * 6}Q50 ${50 + r() * 16} 86 ${62 + r() * 6}" stroke="${c2}" stroke-width="3" fill="none" opacity=".4"/>`
    : tipo === 2 ? `<circle cx="50" cy="52" r="${10 + r() * 8}" fill="none" stroke="${c2}" stroke-width="3" opacity=".35"/><circle cx="50" cy="52" r="${20 + r() * 6}" fill="none" stroke="${c2}" stroke-width="2.5" opacity=".25"/>` : '';
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>
  <ellipse cx="50" cy="92" rx="30" ry="4" fill="currentColor" opacity=".12"/><path d="${d}" fill="${c1}"/><g clip-path="url(#${id})">${dib}<path d="M20 70Q50 92 84 66L90 100H10Z" fill="${c2}" opacity=".25"/></g>
  <path d="M32 30Q44 22 58 25" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="${oro ? .9 : .55}"/>${oro ? '<path d="M74 22l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#fff"/>' : ''}</svg>`;
}
/* Dibujo de una piedra: su SVG si ya existe; si no, el dibujo generado de relleno. */
function piedra(p, tam = 64) {
  const dib = PIEDRAS_SVG[p.f];
  if (!dib) return piedraGen(p.c * 30 + p.i, tam, p.t === 5);
  return dib.replace(/<svg /, `<svg width="${tam}" height="${tam}" aria-hidden="true" `).replace(/(<svg[^>]*>)/, '$1<ellipse cx="50" cy="94" rx="28" ry="3.5" fill="currentColor" opacity=".12"/>');
}
/* Icono del botón de inicio: la última piedra ganada, o la silueta si aún no tiene ninguna. */
const ultimaPiedra = (a, tam) => { const g = piedrasGanadas(a); return g.length ? piedra(g[g.length - 1], tam) : piedraSil(tam); };
const piedraSil = tam => `<svg width="${tam}" height="${tam}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 14C74 12 90 30 88 54 86 76 68 90 46 88 24 86 10 70 12 46 14 26 30 15 50 14Z" fill="currentColor" opacity=".1" stroke="currentColor" stroke-opacity=".3" stroke-width="3" stroke-dasharray="6 5"/><text x="50" y="63" text-anchor="middle" font-size="34" font-family="Fredoka,sans-serif" fill="currentColor" opacity=".45">?</text></svg>`;
function nuevaPiedra(r) {
  const ns = r.nuevas || []; if (!ns.length) return '';
  const vis = ns.slice(0, 3);
  return `<button class="nueva-p" onclick="PCUR=${ns[0].c};PCUR_A=alumno().id;go('piedras')">${vis.map(p => piedra(p, 52)).join('')}<span><b>${ns.length === 1 ? '¡Nueva piedrecita!' : `¡${ns.length} piedrecitas nuevas!`}</b><small>${esc(vis.map(p => p.n).join(', '))} · Ver mi colección</small></span></button>`;
}
const PDES = ['Se forma dentro de las rocas de los volcanes, capa a capa. Si la cortas, ¡aparecen rayas de colores!',
  'Es muy dura y la luz no la atraviesa. Hace miles de años se usaba para hacer collares y sellos.',
  '¡No es una piedra de verdad! Es resina de árboles antiquísimos que se endureció. A veces guarda un insecto dentro.',
  'Es tan dura que antiguamente se hacían hachas con ella. En China es un símbolo de buena suerte.',
  'Es verde con rayas que parecen olas. Molida, se usaba para pintar de verde hace miles de años.',
  'Su color es tan bonito que un color lleva su nombre. Los antiguos egipcios la ponían en sus joyas.',
  'Es azul intenso con puntitos dorados, como un cielo con estrellas. Con ella se hacía la pintura azul más cara.',
  'Es un cuarzo morado. Crece en cristales con punta dentro de rocas huecas llamadas geodas.',
  'Es un cuarzo de color rosa suave. El cuarzo es uno de los minerales que más hay en la Tierra.',
  'Nace de lava que se enfría muy despacio bajo tierra. Tiene puntitos de colores y es tan fuerte que se usa en edificios.',
  'Está hecha de granos de arena pegados durante millones de años. Muchas catedrales están construidas con ella.'];
const DESC_NOM = Object.fromEntries(PNOM.map((n, i) => [n, PDES[i]]));
let PCUR = 0, PCUR_A = '';
function verCursoP(c) { PCUR = c; pintar(); }
function verPiedra(c, i) {
  const L = piedrasCurso(c), p = L[i]; if (!p) return;
  const gan = piedrasGanadas(alumno()).some(q => q.c === c && q.i === i);
  let o = document.getElementById('pzv'); if (o) o.remove();
  o = document.createElement('div'); o.id = 'pzv'; o.className = 'pzv';
  o.innerHTML = `<div class="pzv-c" role="dialog" aria-label="${gan ? p.n : 'Piedra por conseguir'}">
  <button class="pzv-x" onclick="cerrarPiedra()" aria-label="Cerrar">${ico('x', 22)}</button>
  <div class="pzv-p">${gan ? piedra(p, 190) : piedraSil(190)}</div><small class="pzv-n">${PTIPOS[p.t]} · ${c}.º · ${i + 1} de ${L.length}</small><h2>${gan ? p.n : '¿Qué piedra será?'}</h2>
  <p>${(gan && DESC_NOM[p.n]) || PTIPO_DES[p.t]}</p><p><b>${gan ? 'Lo conseguiste:' : 'Para conseguirla:'}</b> ${esc(p.txt)}</p>
  <div class="pzv-nav"><button onclick="verPiedra(${c},${i - 1})" ${i ? '' : 'disabled'} aria-label="Anterior">‹</button><button onclick="verPiedra(${c},${i + 1})" ${i + 1 < L.length ? '' : 'disabled'} aria-label="Siguiente">›</button></div></div>`;
  o.onclick = e => { if (e.target === o) cerrarPiedra(); };
  document.body.appendChild(o); if (gan) { SON.tono(880, .12); SON.tono(1320, .18, 'sine', .08, .08); }
}
function cerrarPiedra() { const o = document.getElementById('pzv'); if (o) o.remove(); }
document.addEventListener('keydown', e => { if (!document.getElementById('pzv')) return; if (e.key === 'Escape') cerrarPiedra(); });
SC.piedras = () => {
  const a = alumno(), n = piedrasDe(a); if (!PCUR || PCUR_A !== a.id) { PCUR = cursoDe(a); PCUR_A = a.id; }
  const L = piedrasCurso(PCUR), ok = new Set(piedrasGanadas(a).filter(p => p.c === PCUR).map(p => p.i));
  return `${atras('Inicio', "go('inicio')", 'home')}<h1 class="ttl">Mis piedrecitas</h1>
  <div class="greet" style="justify-content:flex-start">${mascota(70, 'feliz')}<div><div class="hi" style="font-size:1.4rem">${n} ${n === 1 ? 'piedrecita' : 'piedrecitas'}</div><p>Los romanos contaban con piedrecitas: los <i>calculi</i>. Cada una se gana con un logro. ¡Toca una para ver cómo conseguirla!</p></div></div>
  ${chipsCurso(PCUR, 'verCursoP')}<p class="mut" style="margin:4px 0 10px;font-size:.95rem">${ok.size} de ${L.length} en ${nomCurso(PCUR)}</p>
  <div class="piedras-g">${L.map(p => ok.has(p.i) ? `<button class="pz" onclick="verPiedra(${p.c},${p.i})" aria-label="${p.n}">${piedra(p, 58)}<small>${p.n}</small></button>` : `<button class="pz no" onclick="verPiedra(${p.c},${p.i})" aria-label="Piedra por conseguir">${piedraSil(52)}<small>${PTIPOS[p.t]}</small></button>`).join('')}</div>`;
};

/* ---------- Modo daltonismo: correcto en azul y error en bermellón (paleta Okabe-Ito), semáforo con letras ---------- */
function aplicarDalton() { document.documentElement.classList.toggle('dalton', !!EST.ajustes.dalton); }

/* ---------- Resumen para Tabula ----------
   Calculi deja en este dispositivo (clave «calc.tabula», formato en docs/tabula.md) el dominio de cada alumno en cada truco.
   Tabula está en el mismo dominio y puede leerlo. También se puede descargar en CSV desde la Zona del tutor. */
function resumenTabula() {
  return { app: 'calculi', v: 1, ts: Date.now(), alumnos: EST.alu.map(a => ({ id: a.id, n: a.n, curso: cursoDe(a), estrellas: totalEstrellas(a), diasPractica: a.dias.length, ultimoDia: a.dias[a.dias.length - 1] || null,
    trucos: ESTR.lista.filter(e => (a.e[e.id] || {}).n > 0 || e.curso === cursoDe(a)).map(e => { const p = a.e[e.id] || {}, d = dominio(a, e.id); return { id: e.id, nombre: e.n, curso: e.curso, trimestre: e.tri, dominio: d === null ? null : Math.round(d * 100), semaforo: semaforo(a, e.id), estrellas: p.est || 0, intentos: p.n || 0, ultimo: p.ult || null }; }) })) };
}
function publicarTabula() { try { localStorage.setItem('calc.tabula', JSON.stringify(resumenTabula())); } catch (e) {} }
function csvTabula() {
  const R = resumenTabula(), q = v => `"${String(v ?? '').replace(/"/g, '""')}"`, filas = [['Alumno', 'Curso', 'Truco', 'Trimestre', 'Dominio (%)', 'Semáforo', 'Estrellas', 'Intentos', 'Última práctica']];
  const sem = { v: 'Verde', a: 'Ámbar', r: 'Rojo', g: 'Sin datos' };
  R.alumnos.forEach(a => a.trucos.forEach(t => filas.push([a.n, `${a.curso}.º`, t.nombre, t.trimestre, t.dominio ?? '', sem[t.semaforo], t.estrellas, t.intentos, t.ultimo || ''])));
  const b = new Blob(['﻿' + filas.map(f => f.map(q).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), u = URL.createObjectURL(b), l = document.createElement('a');
  l.href = u; l.download = `calculi-evaluacion-${hoy()}.csv`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('CSV descargado');
}
