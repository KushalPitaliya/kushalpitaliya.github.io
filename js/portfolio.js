(function () {
  const cv = window.CV;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ext = (url) => (/^https?:/.test(url) ? 'target="_blank" rel="noopener"' : '');
  const tags = (list) => (list && list.length ? `<div class="tags">${list.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : '');

  $('brand').textContent = cv.nombreCorto || cv.nombre;
  $('nombre').textContent = cv.nombre;
  $('ubicacion').textContent = '📍 ' + cv.ubicacion;
  $('sobreMi').textContent = cv.sobreMi;
  $('disponibilidad').textContent = cv.disponibilidad || '';
  if (cv.foto) { $('foto').src = cv.foto; $('foto').classList.remove('hidden'); }

  // Roles con efecto de escritura
  const roles = cv.roles || [];
  let r = 0, i = 0, borrando = false;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  (function tick() {
    if (!roles.length) return;
    if (reduce) { $('rolTyped').textContent = roles.join(' · '); return; }
    const word = roles[r];
    i += borrando ? -1 : 1;
    $('rolTyped').textContent = word.slice(0, i);
    let delay = borrando ? 35 : 70;
    if (!borrando && i === word.length) { borrando = true; delay = 1600; }
    else if (borrando && i === 0) { borrando = false; r = (r + 1) % roles.length; delay = 300; }
    setTimeout(tick, delay);
  })();

  $('destacados').innerHTML = (cv.destacados || []).map((d) => `
    <div class="card highlight"><div class="big-num">${esc(d.valor)}</div><div class="meta">${esc(d.texto)}</div></div>`).join('');

  $('experienciaList').innerHTML = cv.experiencia.map((e) => `
    <article class="card tl-item">
      <div class="tl-head">
        <div><h3>${esc(e.cargo)}</h3><div class="company">${esc(e.empresa)}</div></div>
        <span class="period">${esc(e.periodo)}</span>
      </div>
      <div class="meta">${esc(e.lugar || '')}</div>
      <ul>${(e.logros || []).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      ${tags(e.tags)}
    </article>`).join('');

  $('habilidadesGrid').innerHTML = cv.habilidades.map((g) => `
    <div class="card ${g.aprendiendo ? 'learning' : ''}">
      <h3>${esc(g.grupo)}</h3>
      <div class="tags">${g.items.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>
    </div>`).join('');

  $('competenciasList').innerHTML = (cv.competencias || []).map((c) => `<li>${esc(c)}</li>`).join('');

  $('proyectosGrid').innerHTML = cv.proyectos.map((p) => {
    const inner = `
      <h3>${esc(p.nombre)}${p.privado ? '<span class="lock">🔒 privado</span>' : ''}</h3>
      <p>${esc(p.descripcion)}</p>${tags(p.tags)}`;
    return p.url
      ? `<a class="card link" href="${esc(p.url)}" ${ext(p.url)}>${inner}</a>`
      : `<div class="card">${inner}</div>`;
  }).join('');

  $('educacionGrid').innerHTML = cv.educacion.map((e) => `
    <article class="card">
      <h3>${esc(e.icono || '')} ${esc(e.titulo)}</h3>
      <div class="company">${esc(e.institucion)}</div>
      <div class="meta">${esc(e.periodo)}</div>
      ${e.detalle ? `<p class="small">${esc(e.detalle)}</p>` : ''}
    </article>`).join('');

  $('certGrid').innerHTML = (cv.certificaciones || []).map((c) => `
    <div class="card cert"><span class="cert-icon">🏅</span><div><strong>${esc(c.nombre)}</strong><div class="meta">${esc(c.entidad)} · ${esc(c.anio)}</div></div></div>`).join('');

  $('idiomasGrid').innerHTML = (cv.idiomas || []).map((l) => `
    <div class="card"><h3>${esc(l.idioma)}</h3><div class="meta">${esc(l.nivel)}</div>
    <div class="bar"><span style="width:${Number(l.pct) || 0}%"></span></div></div>`).join('');

  $('contactoList').innerHTML = cv.contacto.map((l) => `
    <a class="chip" href="${esc(l.url)}" ${ext(l.url)}>${esc(l.icono || '')} ${esc(l.label)}</a>`).join('');

  $('footer').innerHTML = `© ${new Date().getFullYear()} ${esc(cv.nombre)} · Hecho con HTML, CSS y JavaScript · <a href="finanzas.html">🔒</a>`;

  $('printBtn').addEventListener('click', () => window.print());

  // Aparición suave al hacer scroll
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
    }), { threshold: 0.08 });
    document.querySelectorAll('.card').forEach((c) => { c.classList.add('reveal'); io.observe(c); });
  }
})();
