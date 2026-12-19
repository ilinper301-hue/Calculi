/* La misión sigue los tres pasos del truco sugerido. No se guarda un segundo progreso. */
function inicioInfantil(a, e, p, peque, actividades) {
  const plan = planHoy(a);
  const paso = !p.tut ? 0 : !p.n ? 1 : 2;
  const etapas = ['Aprender', 'Practicar', 'Reto'];
  const guia = plan.length ? 'Cinco preguntas y después tu truco.' : ['Te enseño un truco nuevo.', '¡Ya lo has visto! Vamos paso a paso.', '¡Ya has practicado! ¿Probamos el reto?'][paso];
  const lectura = esc(JSON.stringify(`Hola, ${a.n}. ${guia} ${etapas[paso]}: ${e.n}`));
  const curso = cursoDe(a), lista = piedrasCurso(curso), ganadas = lista.filter(x => x.ok(a));
  const joya = ganadas[ganadas.length - 1];
  const voz = t => peque ? `VOZ.decir('${t}');` : '';
  return `${cabecera()}
  <main class="aventura">
    <div class="bienvenida">
      <div class="compa" aria-hidden="true">${mascota(96)}</div>
      <div class="saludo"><h1>¡Hola, ${esc(a.n)}!</h1><p>${guia}</p></div>
    ${VOZ.ok && EST.ajustes.voz ? `<button class="rnd" aria-label="Escuchar la misión" onclick="VOZ.decir(${lectura})">${ico('vol',22)}</button>` : ''}</div>
    ${EST.ajustes.perfil === 'docente' ? retoHTML() : ''}
    ${actividadAsignada(a)}
    <section class="mision">
      <div class="objetivo"><strong>Tu misión de hoy</strong><h2>${esc(e.n)}</h2></div>
      <ol aria-label="Pasos del truco">${etapas.map((t,i)=>`<li ${i===paso?'aria-current="step"':''} class="${i<=paso?'activo':''}">${i<paso?'✓ ':''}${t}</li>`).join('')}</ol>
      <button onclick="lanzarMision()">${ico('play',22)}${plan.length ? 'Repasar y seguir' : paso ? 'Continuar' : 'Empezar'}</button>
    </section>
    ${plan.length ? '<button class="directo" onclick="continuar()">Ir directamente al truco</button>' : ''}
    <div class="rutas">
      <button onclick="${voz('Trucos')}trimestreMapa=0;VCURSO=cursoDe(alumno());go('mapa')"><span>${ico('map',32)}</span>Trucos</button>
      <button aria-expanded="false" aria-controls="actividades" onclick="${voz('Juegos y actividades')}const z=document.getElementById('actividades');z.hidden=!z.hidden;this.setAttribute('aria-expanded',!z.hidden);if(!z.hidden)z.scrollIntoView({block:'nearest'})"><span>${ico('game',32)}</span>Juegos</button>
    </div>
    <section id="actividades" hidden><h2>Juegos y actividades</h2>
      <div class="home-grid${peque?' peque':''}">
      <button class="lc" onclick="EID=sugerida(alumno()).id;empezarJuego()"><span class="ico">${ico('game',24)}</span><span class="tx2"><b>${e.juego && e.juego.tipo === 'parejas' ? 'Parejas' : 'Cálculo rápido'}</b><small>${esc(e.n)}</small></span></button>
      <button class="lc" onclick="abrirDecena()"><span class="ico">${ico('game',24)}</span><span class="tx2"><b>Completa la decena</b><small>Practica con fichas</small></span></button>
      ${actividades}
      <button class="lc" onclick="go('logros')"><span class="ico">${ico('medal',24)}</span><span class="tx2"><b>Logros</b></span></button>
      </div>
    </section>
    <button class="vitrina" onclick="${voz('Mi colección')}PCUR=cursoDe(alumno());go('piedras')">${joya ? piedra(joya,60) : piedraSil(60)}<span>Mi colección<small>${ganadas.length} de ${lista.length} piedras · ${curso}.º</small></span>${ico('chev',24)}</button>
    ${!peque && tocaRepasar(a).length ? '<button class="hc" onclick="empezar(\'repaso\')">Repaso pendiente · Practicar ahora</button>' : ''}
    <button class="tzb" onclick="abrirTutor()">${ico('lock',18)}Zona del tutor</button>
  </main>`;
}
