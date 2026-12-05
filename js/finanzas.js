(function () {
  const CFG = window.APP_CONFIG;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => new Intl.NumberFormat(CFG.LOCALE, { style: 'currency', currency: CFG.CURRENCY, maximumFractionDigits: 0 }).format(n || 0);
  const TOKEN_KEY = 'fin_id_token';

  let categories = [];
  let year = null;

  // ---------- Sesión ----------
  function decodeJwt(t) {
    try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return null; }
  }
  function getToken() {
    const t = sessionStorage.getItem(TOKEN_KEY);
    const p = t && decodeJwt(t);
    if (!p || p.exp * 1000 < Date.now() + 60000) { sessionStorage.removeItem(TOKEN_KEY); return null; }
    return t;
  }
  function logout(msg) {
    sessionStorage.removeItem(TOKEN_KEY);
    if (window.google?.accounts?.id) google.accounts.id.disableAutoSelect();
    $('appView').classList.add('hidden');
    $('loginView').classList.remove('hidden');
    $('logoutBtn').classList.add('hidden');
    $('userEmail').classList.add('hidden');
    $('loginError').textContent = msg || '';
  }

  // ---------- API ----------
  async function api(action, payload) {
    const token = getToken();
    if (!token) { logout('Tu sesión expiró. Vuelve a iniciar sesión.'); throw new Error('no_token'); }
    // text/plain evita el preflight CORS que Apps Script no soporta.
    const res = await fetch(CFG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, payload, token }),
    });
    const data = await res.json();
    if (!data.ok) {
      if (data.error === 'unauthorized') { logout('Esta cuenta no tiene acceso.'); }
      throw new Error(data.error);
    }
    return data.data;
  }

  // ---------- Login ----------
  async function onCredential(resp) {
    sessionStorage.setItem(TOKEN_KEY, resp.credential);
    $('loginError').textContent = 'Verificando…';
    try {
      const me = await api('whoami');
      $('loginError').textContent = '';
      $('userEmail').textContent = me.email;
      startApp();
    } catch (e) {
      if (e.message !== 'unauthorized' && e.message !== 'no_token') $('loginError').textContent = 'Error: ' + e.message;
    }
  }

  function initGoogle() {
    if (!window.google?.accounts?.id) return setTimeout(initGoogle, 100);
    google.accounts.id.initialize({ client_id: CFG.GOOGLE_CLIENT_ID, callback: onCredential, auto_select: true });
    google.accounts.id.renderButton($('googleBtn'), { theme: 'filled_blue', size: 'large', text: 'signin_with', locale: 'es' });
    if (getToken()) startApp(); else google.accounts.id.prompt();
  }

  // ---------- App ----------
  async function startApp() {
    $('loginView').classList.add('hidden');
    $('appView').classList.remove('hidden');
    $('logoutBtn').classList.remove('hidden');
    $('userEmail').classList.remove('hidden');
    const now = new Date();
    const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    if (!$('monthPicker').value) $('monthPicker').value = today.slice(0, 7);
    $('addForm').fecha.value = today;
    $('userEmail').textContent = decodeJwt(getToken() || '')?.email || '';
    try {
      categories = await api('categories');
      fillCategories();
      await refresh();
    } catch (e) { showError(e); }
  }

  function fillCategories() {
    const tipo = $('tipoSelect').value;
    $('categoriaSelect').innerHTML = categories.filter((c) => c.tipo === tipo)
      .map((c) => `<option>${esc(c.nombre)}</option>`).join('');
  }

  async function refresh() {
    $('appError').textContent = '';
    const month = $('monthPicker').value;
    const y = month.slice(0, 4);
    const [movs, summary] = await Promise.all([api('list', { month }), api('summary', { year: y })]);
    year = summary;
    renderStats(month, movs);
    renderMovements(movs);
    renderBreakdown(movs);
    renderYear();
  }

  function renderStats(month, movs) {
    const ing = movs.filter((m) => m.tipo === 'Ingreso').reduce((a, m) => a + m.monto, 0);
    const gas = movs.filter((m) => m.tipo === 'Gasto').reduce((a, m) => a + m.monto, 0);
    const mo = year.find((x) => x.mes === month);
    $('statIngresos').textContent = money(ing);
    $('statGastos').textContent = money(gas);
    $('statSaldo').textContent = money(ing - gas);
    $('statSaldo').className = 'value ' + (ing - gas >= 0 ? 'pos' : 'neg');
    $('statAcumulado').textContent = money(mo ? mo.acumulado : 0);
    $('statAcumulado').className = 'value ' + ((mo?.acumulado || 0) >= 0 ? 'pos' : 'neg');
  }

  function renderMovements(movs) {
    $('movBody').innerHTML = movs.length ? movs.map((m) => `
      <tr>
        <td>${esc(m.fecha)}</td><td>${esc(m.tipo)}</td><td>${esc(m.categoria)}</td>
        <td>${esc(m.descripcion)}</td><td>${esc(m.metodo)}</td>
        <td class="num ${m.tipo === 'Ingreso' ? 'pos' : 'neg'}">${m.tipo === 'Ingreso' ? '+' : '−'}${money(m.monto)}</td>
        <td><button class="btn danger" data-del="${esc(m.id)}" title="Eliminar">✕</button></td>
      </tr>`).join('') : '<tr><td colspan="7" style="color:var(--muted)">Sin movimientos este mes.</td></tr>';
  }

  function renderBreakdown(movs) {
    const by = {};
    movs.filter((m) => m.tipo === 'Gasto').forEach((m) => { by[m.categoria] = (by[m.categoria] || 0) + m.monto; });
    const total = Object.values(by).reduce((a, b) => a + b, 0);
    const rows = Object.entries(by).sort((a, b) => b[1] - a[1]);
    if (!rows.length) { $('catBreakdown').innerHTML = '<span style="color:var(--muted)">Sin gastos este mes.</span>'; return; }
    $('catBreakdown').innerHTML = rows.map(([cat, val]) => {
      const budget = categories.find((c) => c.nombre === cat)?.presupuesto_mensual || 0;
      const pct = budget ? Math.min(100, (val / budget) * 100) : (val / total) * 100;
      const over = budget && val > budget;
      const label = budget ? `${money(val)} / ${money(budget)}` : money(val);
      return `<div class="cat-row"><span>${esc(cat)}</span>
        <div class="bar"><span class="${over ? 'over' : ''}" style="width:${pct.toFixed(1)}%"></span></div>
        <span class="num" style="text-align:right">${label}</span></div>`;
    }).join('');
  }

  function renderYear() {
    const nombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    $('yearBody').innerHTML = year.map((m, i) => `
      <tr><td>${nombres[i]} ${m.mes.slice(0, 4)}</td>
      <td class="num pos">${money(m.ingresos)}</td><td class="num neg">${money(m.gastos)}</td>
      <td class="num ${m.saldo >= 0 ? 'pos' : 'neg'}">${money(m.saldo)}</td>
      <td class="num ${m.acumulado >= 0 ? 'pos' : 'neg'}">${money(m.acumulado)}</td></tr>`).join('');
  }

  function showError(e) { if (e.message !== 'no_token' && e.message !== 'unauthorized') $('appError').textContent = 'Error: ' + e.message; }

  // ---------- Eventos ----------
  $('tipoSelect').addEventListener('change', fillCategories);
  $('monthPicker').addEventListener('change', () => refresh().catch(showError));
  $('logoutBtn').addEventListener('click', () => logout());

  $('addForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const payload = Object.fromEntries(new FormData(f).entries());
    $('addBtn').disabled = true;
    try {
      await api('add', payload);
      f.monto.value = ''; f.descripcion.value = '';
      await refresh();
    } catch (e) { showError(e); } finally { $('addBtn').disabled = false; }
  });

  $('movBody').addEventListener('click', async (ev) => {
    const id = ev.target?.dataset?.del;
    if (!id || !confirm('¿Eliminar este movimiento?')) return;
    ev.target.disabled = true;
    try { await api('delete', { id }); await refresh(); } catch (e) { showError(e); ev.target.disabled = false; }
  });

  initGoogle();
})();
