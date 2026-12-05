(function () {
  const cv = window.CV;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  document.title = cv.nombre + ' · Portafolio';
  $('brand').textContent = cv.nombre;
  $('nombre').textContent = cv.nombre;
  $('titulo').textContent = cv.titulo;
  $('ubicacion').textContent = cv.ubicacion;
  $('sobreMi').textContent = cv.sobreMi;
  if (cv.foto) { $('foto').src = cv.foto; $('foto').classList.remove('hidden'); }

  $('enlaces').innerHTML = cv.enlaces
    .map((l) => `<a class="chip" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');

  $('experienciaGrid').innerHTML = cv.experiencia.map((e) => `
    <article class="card">
      <h3>${esc(e.cargo)}</h3>
      <div class="meta">${esc(e.empresa)} · ${esc(e.periodo)}</div>
      <p>${esc(e.descripcion)}</p>
    </article>`).join('');

  $('educacionGrid').innerHTML = cv.educacion.map((e) => `
    <article class="card">
      <h3>${esc(e.titulo)}</h3>
      <div class="meta">${esc(e.institucion)} · ${esc(e.periodo)}</div>
    </article>`).join('');

  $('habilidadesList').innerHTML = cv.habilidades.map((h) => `<span class="chip">${esc(h)}</span>`).join('');

  $('proyectosGrid').innerHTML = cv.proyectos.map((p) => `
    <a class="card link" href="${esc(p.url)}" ${/^https?:/.test(p.url) ? 'target="_blank" rel="noopener"' : ''}>
      <h3>${esc(p.nombre)}${p.privado ? '<span class="lock">🔒 privado</span>' : ''}</h3>
      <p>${esc(p.descripcion)}</p>
    </a>`).join('');

  $('footer').textContent = `© ${new Date().getFullYear()} ${cv.nombre}`;
})();
