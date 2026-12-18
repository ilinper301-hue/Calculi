/* La prueba intercala bloques para que dos errores no oculten áreas completas. */
function bloque(id) {
  if (/^(fraccion|decimal|decimas|medio|equivalentes|porcentaje|descuento|fdp|proporcion|complemento|pormedio|entremedio|por01)/.test(id)) return 'Fracciones, decimales y proporciones';
  if (/^(tabla|mult|conmutar|por|divi|entre|cuadrados|potencias|raices|dobleymitad)/.test(id)) return 'Multiplicación y división';
  if (/^(versincontar|descomponer|amigos|orden|usar5|decenas|centenas|estimar)/.test(id)) return 'Sentido numérico y estimación';
  return 'Suma y resta';
}
function ordenDiagnostico(a) {
  const grupos = new Map();
  for (const e of ESTR.delCurso(cursoDe(a))) {
    const b = bloque(e.id);
    if (!grupos.has(b)) grupos.set(b, []);
    grupos.get(b).push(e);
  }
  const lista = [];
  while (lista.length < ESTR.delCurso(cursoDe(a)).length)
    for (const g of grupos.values()) if (g.length) lista.push(g.shift());
  return lista;
}
function resumenBloques(datos) {
  const grupos = [...new Set(datos.map(x=>bloque(x.id)))];
  return grupos.map(b=>{
    const xs = datos.filter(x=>bloque(x.id)===b);
    const primero = xs.find(x=>!x.ok);
    return `<p><b>${b}</b> · ${xs.filter(x=>x.ok).length}/${xs.length}<br>${primero ? 'Practicar ' + esc(ESTR.get(primero.id)?.n || '') : 'Seguir repasando'}</p>`;
  }).join('');
}
function planHoy(a) {
  if (a.mision === hoy()) return [];
  const vistos = ESTR.lista.filter(e=>e.curso <= cursoDe(a) && a.e[e.id]?.n && abierta(a,e));
  if (!vistos.length) return [];
  const ultimos = new Map();
  for (const x of a.historial || []) ultimos.set(x.id,x.r);
  const fallos = vistos.filter(e=>['ayuda','error'].includes(ultimos.get(e.id)));
  const pendientes = tocaRepasar(a).filter(e=>vistos.includes(e));
  const debiles = vistos.sort((x,y)=>(dominio(a,x.id)??.5)-(dominio(a,y.id)??.5));
  const lista = [...new Set([...pendientes.slice(0,2), ...fallos.slice(0,3), ...debiles])];
  return Array.from({length:5},(_,i)=>lista[i%lista.length].id);
}
function serie(tipo, ids) {
  const items = ids.map(id=>{
    const e = ESTR.get(id), nivel = nivelPara(alumno(),e);
    return { ...prepararItem(e.item(nivel),nivel), id, nivel };
  });
  empezar(tipo, items);
}
function lanzarMision() {
  const plan = planHoy(alumno());
  if (plan.length) serie('mision',plan);
  else continuar();
}
function actividadAsignada(a) {
  const t = a.tarea, e = ESTR.get(t?.id);
  if (!e || t.hechas >= 5) return '';
  return `<button class="bt sec" onclick="hacerTarea()">Tarea · ${esc(e.n)} · ${t.hechas}/5</button>`;
}
function hacerTarea() {
  const t = alumno().tarea;
  serie('tarea',Array(5-t.hechas).fill(t.id));
}
function panelClase(alumnos, lista) {
  const estado = alumnos.map(a=>lista.map(e=>semaforo(a,e.id)));
  const apoyo = estado.filter(f=>f.includes('r') || f.includes('a')).length;
  const sinDatos = estado.filter(f=>f.every(s=>s==='g')).length;
  const grupos = lista.map(e=>({e, miembros:alumnos.filter(a=>['r','a'].includes(semaforo(a,e.id)))}))
    .filter(g=>g.miembros.length).sort((a,b)=>b.miembros.length-a.miembros.length);
  const grupo = grupos[0];
  return `<section class="plan"><b>Refuerzo de hoy</b>
    <p>${apoyo} con refuerzo · ${alumnos.length-apoyo-sinDatos} sin alertas · ${sinDatos} sin datos suficientes</p>
    <p>${grupo ? esc(grupo.e.n)+' · '+grupo.miembros.length+' necesitan práctica' : 'Aún no hay trucos en rojo o ámbar.'}</p>
    <label>Truco <select id="asignar" onchange="seleccionarGrupo()">${lista.map(e=>`<option value="${e.id}" ${e===grupo?.e?'selected':''}>${esc(e.n)}</option>`).join('')}</select></label>
    <button class="bt sec" onclick="AULA.curso=${lista[0].curso};AULA.ids=[document.getElementById('asignar').value];abrirAula('proy')">Proyectar este truco</button><p>Selecciona el grupo o modifica la selección sugerida.</p>
    <button onclick="seleccionarGrupo(true)">Toda la clase</button> · <button onclick="seleccionarGrupo()">Solo refuerzo</button>
    ${alumnos.map(a=>`<label><input class="destino" type="checkbox" value="${a.id}" ${grupo?.miembros.includes(a)?'checked':''}> ${esc(a.n)}
      <small>${a.tarea ? esc(ESTR.get(a.tarea.id)?.n || '')+' · '+a.tarea.hechas+'/5 · '+a.tarea.aciertos+' sin ayuda' : ''}</small></label>`).join('')}
    <button class="bt" onclick="asignarGrupo()">Asignar 5 ejercicios</button></section>`;
}
function seleccionarGrupo(todos=false) {
  for (const el of document.querySelectorAll('.destino')) {
    const a=EST.alu.find(x=>x.id===el.value);
    el.checked=todos || ['r','a'].includes(semaforo(a,$('#asignar').value));
  }
}
function asignarGrupo() {
  const ids = [...document.querySelectorAll('.destino:checked')].map(el=>el.value);
  const grupo = EST.alu.filter(a=>ids.includes(a.id));
  if (!grupo.length) return toast('Selecciona al menos un alumno');
  if (grupo.some(a=>a.tarea && a.tarea.hechas<5) && !confirm('¿Sustituir las tareas pendientes del grupo?')) return;
  for (const a of grupo) {
    a.tarea={id:$('#asignar').value,hechas:0,aciertos:0};
    a.mt=Date.now();
  }
  guardarAjustes(); pintar(); toast('Tarea asignada');
}
function evolucion(a) {
  const h = a.historial || [];
  const filas = [0,7].map(n=>{
    const xs=h.filter(x=>x.d>=masDias(-n-6) && x.d<=masDias(-n));
    if (!xs.length) return '';
    const pct = f=>Math.round(100*xs.filter(f).length/xs.length)+' %';
    const t=xs.filter(x=>x.t>0);
    return `<p><b>${n?'7 días anteriores':'Últimos 7 días'} · ${xs.length} ejercicios</b><br>
      ${pct(x=>x.r!=='error')} correctos · ${pct(x=>x.r==='solo')} sin ayuda · ${pct(x=>x.r==='ayuda')} con ayuda
      ${t.length?' · '+(t.reduce((s,x)=>s+x.t,0)/t.length/10).toFixed(1)+' s de media':''}</p>`;
  }).join('');
  return `<details class="plan"><summary>Evolución y prueba inicial</summary>
    ${filas || 'Se mostrará al practicar.'}<small>Hasta 500 respuestas recientes. El tiempo solo incluye aciertos autónomos en operaciones, sin la lectura inicial.</small>
    ${a.diagnostico?.length?'<h3>Prueba inicial</h3>'+resumenBloques(a.diagnostico):''}</details>`;
}

function practicarErrores() {
  const ids = RES.refuerzo;
  EID = ids[0];
  const ejemplos = ids.map(id=>{
    const ejemplo = RES.ejemplos[id];
    let g = ESTR.get(id).guiada();
    // Buscar una práctica con los mismos operandos si el generador lo permite.
    for (let i=0; i<12 && g.final.q!==ejemplo; i++) g = ESTR.get(id).guiada();
    return {...g,id};
  });
  empezar('guiada', ejemplos);
  SES.comprobar = ids;
}
function leerProblema(c) {
  return `<button class="bt sec" onclick="${salirSesion()}">Salir</button>
    <div class="card"><h2>${esc(c.txt)}</h2>
    <button class="bt sec" onclick="decir(actual().txt)">Escuchar</button></div>
    <button class="bt" onclick="SES.leido=true;SES.tq=Date.now();pintar()">Ya lo he leído</button>`;
}
