/* Recorrido por trimestre. Los desbloqueos y el dominio proceden del motor. */
let trimestreMapa = 0;
function elegirTrimestre(t) {
  trimestreMapa = t;
  pintar();
  document.querySelector('.trimestres [aria-pressed=true]')?.focus({preventScroll:true});
}
function abrirParada(id) {
  const e = ESTR.get(id);
  if (!abierta(alumno(), e)) return toast(e.curso > cursoDe(alumno()) ?
    'Es de un curso más adelante' : 'Consigue una estrella en el truco anterior');
  EID = id;
  go('estr');
}
function estadoParada(a, e, sug, pendientes) {
  if (!abierta(a,e)) return ['cerrada','Bloqueado',ico('lock',22)];
  if (e === sug && !estDe(a,e.id)) return ['siguiente-mapa','Siguiente reto',ico('play',26)];
  const nivel = semaforo(a,e.id);
  if (pendientes.includes(e) || nivel === 'a' || nivel === 'r') return ['repasar','Para repasar',ico('refresh',23)];
  if (nivel === 'v') return ['dominado','Dominado',ico('check',28,3)];
  return ['libre',a.e[e.id]?.tut ? 'En práctica' : 'Disponible',ico('play',20)];
}
function premioMapa(a, curso, sug) {
  const lista = piedrasCurso(curso).filter(p=>!p.ok(a));
  const accesible = p => p.estrategia && abierta(a, ESTR.get(p.estrategia));
  const p = lista.find(p=>p.estrategia===sug.id) || lista.find(accesible) || lista[0];
  const accion = p && accesible(p) ? `abrirParada('${p.estrategia}')` : `PCUR=${curso};PCUR_A=alumno().id;go('piedras')`;
  return `<button class="vitrina premio-mapa" onclick="${accion}">
    ${p ? piedra(p,54) : ico('medal',40)}
    <span>${p ? 'Próxima piedra · '+esc(p.n) : '¡Colección completa!'}
    <small>${p ? esc(p.txt) : 'Ver mis piedrecitas'}</small></span>${ico('chev',22)}</button>`;
}
function mapaAlumno(a, sug, curso) {
  const t = trimestreMapa || (sug.curso === curso ? sug.tri : 1);
  const items = ESTR.delCurso(curso).filter(e=>e.tri===t);
  const pendientes = tocaRepasar(a);
  const abiertas = items.filter(e=>abierta(a,e));
  const mensaje = !abiertas.length ? '¡Sigue el camino!' :
    items.includes(sug) && !estDe(a,sug.id) ? `¡Vamos, ${esc(a.n)}!` :
    abiertas.some(e=>pendientes.includes(e)) ? '¿Repasamos juntos?' : '¡Elige un truco!';
  return `<div class="cab-mapa">${atras('Inicio',"go('inicio')",'home')}<span class="pill">${ico('star',18)}${totalEstrellas(a)}</span></div>
    <div class="cab-mapa"><h1>Mi mapa</h1>
    <select aria-label="Curso del mapa" onchange="trimestreMapa=0;verCurso(Number(this.value))">
    ${ESTR.cursos().map(c=>`<option value="${c}" ${c===curso?'selected':''}>${c}.º de Primaria</option>`).join('')}</select></div>
    <nav class="trimestres" aria-label="Trimestre">${[1,2,3].map(n=>`<button aria-pressed="${t===n}" onclick="elegirTrimestre(${n})">${n}.${n===2?'º':'er'} trimestre</button>`).join('')}</nav>
    <section class="recorrido paisaje-${t}">
    ${paisajeMapa()}
    <div class="guia-mapa">${mascota(75)}<b>${mensaje}</b></div>
    ${items.map((e,i)=>{
      const [estado,texto,icono] = estadoParada(a,e,sug,pendientes);
      const n = estDe(a,e.id);
      return `<div class="parada">
        ${i+1<items.length ? curvaMapa() : ''}
        <button class="${estado}" onclick="abrirParada('${e.id}')" aria-label="${esc(e.n)}, ${texto}, ${n} estrellas">
        <span class="marca">${icono}</span>
        <span class="rotulo"><small>${e.orden} · ${texto} ${'★'.repeat(n)}</small>${esc(e.n)}</span></button></div>`;
    }).join('')}</section>
    ${premioMapa(a,curso,sug)}`;
}
function curvaMapa() {
  const d = 'M0 0 C0 69 100 31 100 100';
  return `<svg class="curva" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="${d}" stroke="#fff9dc" stroke-width="22"/>
    <path d="${d}" stroke="#d6b780" stroke-dasharray="4 10" stroke-width="4" stroke-linecap="round"/></svg>`;
}
function paisajeMapa() {
const tree=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="2" rx="18" ry="5" fill="#aadfbb"/><path d="M0 0V-25" stroke="#996449" stroke-width="5"/><path d="M0-51L-16-12Q0-6 16-12Z" fill="#3daa83"/><path d="M0-55L-13-26Q0-20 13-26Z" fill="#66c798"/></g>`;
return `<svg aria-hidden="true" class="montes" viewBox="0 0 360 560" preserveAspectRatio="none">
<circle cx="305" cy="49" r="23" fill="#ffda66"/>
<path fill="white" d="M259 70q-4-10 10-11q9-24 28-4q18-2 17 15Z"/>
<path fill="#9ad6dc" d="M0 149L52 76 112 146 198 61 264 130 327 79 360 122V170H0"/>
<path fill="#f3ffff" d="M171 88L198 61 224 88 209 84 200 94 189 83Z"/>
<path fill="#9dddba" d="M0 107Q125 76 208 145Q308 83 360 123V225H0"/>
<path fill="#c1ebc5" d="M0 145Q154 222 360 114V560H0"/>
<path fill="#dff5cf" d="M0 201Q105 141 360 214V560H0"/>
<path fill="#c9ecc4" d="M0 317Q90 400 360 288V560H0"/>
<path fill="#e1f4d0" d="M0 411Q195 353 360 466V560H0"/>
<path fill="#a2dfde" d="M360 481Q233 468 250 520Q265 543 161 560H360"/>
<path fill="none" stroke="#d7f7f3" stroke-width="3" stroke-linecap="round" d="M276 508h26m28 18h16m-56 12h24"/>
${[[18,175,.8],[40,186,.52],[333,305,.96],[309,313,.5],[28,398,.88],[10,407,.6],[185,546,.7],[209,541,.48]].map(a=>tree(...a)).join('')}
${Array.from({length:28},(_,i)=>`<path d="M${(i*137)%354} ${172+(i*71)%347}l4 4 4-6" fill="none" stroke="#97d1a2" stroke-width="2.5" stroke-linecap="round"/>`).join('')}</svg>
`; }
