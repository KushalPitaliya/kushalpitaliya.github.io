/* Gráficas SVG ligeras, sin librerías: barras agrupadas verticales y barras horizontales, con tooltip. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };

  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const m = v / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  }
  const short = (n) => {
    const a = Math.abs(n);
    if (a >= 1e9) return (n / 1e9).toFixed(1).replace('.0', '') + 'B';
    if (a >= 1e6) return (n / 1e6).toFixed(1).replace('.0', '') + 'M';
    if (a >= 1e3) return Math.round(n / 1e3) + 'k';
    return String(Math.round(n));
  };

  function tooltip(html, ev) {
    const t = document.getElementById('tooltip');
    if (!t) return;
    if (!html) { t.classList.add('hidden'); return; }
    t.innerHTML = html;
    t.classList.remove('hidden');
    const r = t.getBoundingClientRect();
    let x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + r.width > window.innerWidth - 8) x = ev.clientX - r.width - 14;
    if (y + r.height > window.innerHeight - 8) y = ev.clientY - r.height - 14;
    t.style.left = Math.max(8, x) + 'px';
    t.style.top = Math.max(8, y) + 'px';
  }

  function legend(series) {
    if (series.length < 2) return '';
    return `<div class="legend">${series.map((s) => `<span><i class="dot" style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>`;
  }

  /** Barras verticales agrupadas. opts: {labels, series:[{name,color,values}], fmt, height} */
  function bars(container, opts) {
    const { labels, series, fmt } = opts;
    const W = 720, H = opts.height || 260, padL = 44, padR = 8, padT = 10, padB = 28;
    container.innerHTML = legend(series) + '<div class="chart"></div>';
    const wrap = container.querySelector('.chart');
    if (!labels.length) { wrap.innerHTML = '<div class="empty">Sin datos</div>'; return; }
    const max = niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': opts.title || 'Gráfica' });
    const plotW = W - padL - padR, plotH = H - padT - padB;
    for (let i = 0; i <= 4; i++) {
      const y = padT + plotH - (plotH * i) / 4;
      svg.appendChild(el('line', { x1: padL, x2: W - padR, y1: y, y2: y, class: 'grid-line' }));
      const t = el('text', { x: padL - 6, y: y + 4, 'text-anchor': 'end', class: 'axis-label' });
      t.textContent = short((max * i) / 4);
      svg.appendChild(t);
    }
    const n = labels.length;
    const band = plotW / n;
    const gap = 2;
    const groupW = Math.min(band * 0.78, 18 * series.length + gap * (series.length - 1));
    const barW = Math.max(2, (groupW - gap * (series.length - 1)) / series.length);
    const every = Math.ceil(n / Math.floor(plotW / 54));
    labels.forEach((lab, i) => {
      const x0 = padL + band * i + (band - groupW) / 2;
      series.forEach((s, j) => {
        const v = Math.max(0, s.values[i] || 0);
        const h = (v / max) * plotH;
        if (h <= 0) return;
        const x = x0 + j * (barW + gap);
        const y = padT + plotH - h;
        const r = Math.min(4, barW / 2, h);
        // rectángulo con esquinas superiores redondeadas, anclado a la base
        svg.appendChild(el('path', { d: `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + barW - r} Q${x + barW},${y} ${x + barW},${y + r} V${y + h} Z`, fill: s.color }));
      });
      if (i % every === 0) {
        const t = el('text', { x: padL + band * i + band / 2, y: H - 8, 'text-anchor': 'middle', class: 'axis-label' });
        t.textContent = lab;
        svg.appendChild(t);
      }
      const hit = el('rect', { x: padL + band * i, y: padT, width: band, height: plotH, class: 'hit' });
      const html = `<strong>${esc((opts.fullLabels || labels)[i])}</strong>` + series.map((s) => `<div class="t-row"><span><i class="dot" style="background:${s.color}"></i> ${esc(s.name)}</span><span class="num">${fmt(s.values[i] || 0)}</span></div>`).join('');
      hit.addEventListener('mousemove', (ev) => tooltip(html, ev));
      hit.addEventListener('mouseleave', () => tooltip(null));
      hit.addEventListener('click', (ev) => tooltip(html, ev));
      svg.appendChild(hit);
    });
    wrap.appendChild(svg);
  }

  /** Barras horizontales (una serie). items: [{label, value, color, extra}] */
  function hbars(container, items, opts) {
    const fmt = opts.fmt;
    if (!items.length) { container.innerHTML = '<div class="empty">Sin datos</div>'; return; }
    const max = Math.max(...items.map((i) => i.value), 1);
    container.innerHTML = items.map((it, idx) => `
      <div class="progress-row" data-i="${idx}">
        <span class="title">${esc(it.label)}</span>
        <div class="bar"><span style="width:${((it.value / max) * 100).toFixed(1)}%;background:${it.color || 'var(--s1)'}"></span></div>
        <span class="num right">${fmt(it.value)}${it.extra ? `<div class="small muted">${esc(it.extra)}</div>` : ''}</span>
      </div>`).join('');
  }

  window.FinCharts = { bars, hbars, tooltip };
})();
