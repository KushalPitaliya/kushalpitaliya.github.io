/**
 * Backend de Finanzas Personales (Google Apps Script + Google Sheets)
 *
 * Seguridad:
 *  - El sitio público (GitHub Pages) envía un ID token de Google en cada petición.
 *  - Este script verifica el token con Google (firma, expiración, audiencia)
 *    y solo responde si el correo es exactamente OWNER_EMAIL.
 *  - Los datos viven en esta hoja de cálculo, nunca en el repositorio público.
 *
 * Propiedades del script (Configuración del proyecto > Propiedades del script):
 *  OWNER_EMAIL  -> tu correo de Google (el único que puede entrar)
 *  CLIENT_ID    -> el ID de cliente OAuth web (termina en .apps.googleusercontent.com)
 */

const SHEET_MOV = 'Movimientos';
const SHEET_CAT = 'Categorias';
const MOV_HEADERS = ['id', 'fecha', 'tipo', 'categoria', 'descripcion', 'monto', 'metodo', 'creado'];
const CAT_HEADERS = ['nombre', 'tipo', 'presupuesto_mensual'];

const DEFAULT_CATEGORIES = [
  ['Salario', 'Ingreso', ''],
  ['Freelance', 'Ingreso', ''],
  ['Otros ingresos', 'Ingreso', ''],
  ['Vivienda', 'Gasto', ''],
  ['Servicios', 'Gasto', ''],
  ['Alimentación', 'Gasto', ''],
  ['Transporte', 'Gasto', ''],
  ['Salud', 'Gasto', ''],
  ['Educación', 'Gasto', ''],
  ['Entretenimiento', 'Gasto', ''],
  ['Deudas', 'Gasto', ''],
  ['Ahorro / Inversión', 'Gasto', ''],
  ['Otros gastos', 'Gasto', ''],
];

/** Ejecuta esta función UNA vez desde el editor para crear las hojas. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let mov = ss.getSheetByName(SHEET_MOV);
  if (!mov) {
    mov = ss.insertSheet(SHEET_MOV);
    mov.appendRow(MOV_HEADERS);
    mov.setFrozenRows(1);
    mov.getRange('B:B').setNumberFormat('yyyy-mm-dd');
    mov.getRange('F:F').setNumberFormat('#,##0.00');
  }
  let cat = ss.getSheetByName(SHEET_CAT);
  if (!cat) {
    cat = ss.insertSheet(SHEET_CAT);
    cat.appendRow(CAT_HEADERS);
    cat.setFrozenRows(1);
    cat.getRange(2, 1, DEFAULT_CATEGORIES.length, 3).setValues(DEFAULT_CATEGORIES);
  }
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('OWNER_EMAIL')) {
    Logger.log('Falta la propiedad OWNER_EMAIL en Propiedades del script.');
  }
  if (!props.getProperty('CLIENT_ID')) {
    Logger.log('Falta la propiedad CLIENT_ID en Propiedades del script.');
  }
  Logger.log('Listo: hojas creadas.');
}

// ---------- Entrada HTTP ----------

function doGet() {
  return json_({ ok: true, service: 'finanzas', message: 'Usa POST con un token.' });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const user = verifyToken_(body.token);
    if (!user) return json_({ ok: false, error: 'unauthorized' });

    const p = body.payload || {};
    switch (body.action) {
      case 'whoami':     return json_({ ok: true, data: { email: user.email, name: user.name } });
      case 'categories': return json_({ ok: true, data: listCategories_() });
      case 'list':       return json_({ ok: true, data: listMovements_(p.month) });
      case 'add':        return json_({ ok: true, data: addMovement_(p) });
      case 'delete':     return json_({ ok: true, data: deleteMovement_(p.id) });
      case 'summary':    return json_({ ok: true, data: summary_(p.year) });
      default:           return json_({ ok: false, error: 'unknown_action' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

// ---------- Autenticación ----------

function verifyToken_(token) {
  if (!token || typeof token !== 'string') return null;
  const props = PropertiesService.getScriptProperties();
  const owner = (props.getProperty('OWNER_EMAIL') || '').toLowerCase().trim();
  const clientId = (props.getProperty('CLIENT_ID') || '').trim();
  if (!owner || !clientId) throw new Error('server_not_configured');

  const cache = CacheService.getScriptCache();
  const key = 'tok_' + Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token)).slice(0, 40);
  const cached = cache.get(key);
  if (cached) return JSON.parse(cached);

  // Google valida firma y expiración; nosotros validamos audiencia, emisor y correo.
  const res = UrlFetchApp.fetch(
    'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token),
    { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return null;
  const info = JSON.parse(res.getContentText());

  const issOk = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com';
  const audOk = info.aud === clientId;
  const emailOk = String(info.email || '').toLowerCase() === owner;
  const verifiedOk = info.email_verified === true || info.email_verified === 'true';
  const notExpired = Number(info.exp) * 1000 > Date.now();
  if (!(issOk && audOk && emailOk && verifiedOk && notExpired)) return null;

  const user = { email: info.email, name: info.name || '' };
  const ttl = Math.max(0, Math.min(600, Number(info.exp) - Math.floor(Date.now() / 1000) - 30));
  if (ttl > 0) cache.put(key, JSON.stringify(user), ttl);
  return user;
}

// ---------- Datos ----------

function sheet_(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error('Ejecuta setup() primero: falta la hoja ' + name);
  return sh;
}

function rows_(name) {
  const values = sheet_(name).getDataRange().getValues();
  const headers = values.shift();
  return values
    .filter(r => r.some(c => c !== ''))
    .map(r => Object.fromEntries(headers.map((h, i) => [h, r[i]])));
}

function fmtDate_(d) {
  if (d instanceof Date) return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return String(d || '').slice(0, 10);
}

function listCategories_() {
  return rows_(SHEET_CAT).map(c => ({
    nombre: String(c.nombre),
    tipo: String(c.tipo),
    presupuesto_mensual: Number(c.presupuesto_mensual) || 0,
  }));
}

function listMovements_(month) {
  // month: 'YYYY-MM' (opcional)
  return rows_(SHEET_MOV)
    .map(m => ({
      id: String(m.id),
      fecha: fmtDate_(m.fecha),
      tipo: String(m.tipo),
      categoria: String(m.categoria),
      descripcion: String(m.descripcion),
      monto: Number(m.monto) || 0,
      metodo: String(m.metodo || ''),
    }))
    .filter(m => !month || m.fecha.slice(0, 7) === month)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

function addMovement_(p) {
  const tipo = p.tipo === 'Ingreso' ? 'Ingreso' : p.tipo === 'Gasto' ? 'Gasto' : null;
  const monto = Number(p.monto);
  const fecha = String(p.fecha || '');
  if (!tipo) throw new Error('tipo inválido');
  if (!(monto > 0)) throw new Error('monto inválido');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new Error('fecha inválida');

  const clean = s => String(s || '').replace(/^[=+\-@]/, "'$&").slice(0, 200); // evita fórmulas inyectadas
  const id = Utilities.getUuid();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sheet_(SHEET_MOV).appendRow([
      id, fecha, tipo, clean(p.categoria), clean(p.descripcion), monto, clean(p.metodo), new Date(),
    ]);
  } finally {
    lock.releaseLock();
  }
  return { id };
}

function deleteMovement_(id) {
  if (!id) throw new Error('id requerido');
  const sh = sheet_(SHEET_MOV);
  const ids = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      sh.deleteRow(i + 2);
      return { deleted: id };
    }
  }
  throw new Error('no encontrado');
}

/** Resumen mensual del año: ingresos, gastos, saldo y gasto por categoría. */
function summary_(year) {
  const y = String(year || new Date().getFullYear());
  const months = {};
  for (let i = 1; i <= 12; i++) {
    const k = y + '-' + String(i).padStart(2, '0');
    months[k] = { mes: k, ingresos: 0, gastos: 0, saldo: 0, porCategoria: {} };
  }
  listMovements_().forEach(m => {
    const k = m.fecha.slice(0, 7);
    if (!months[k]) return;
    if (m.tipo === 'Ingreso') months[k].ingresos += m.monto;
    else {
      months[k].gastos += m.monto;
      months[k].porCategoria[m.categoria] = (months[k].porCategoria[m.categoria] || 0) + m.monto;
    }
  });
  let acumulado = 0;
  return Object.values(months).map(mo => {
    mo.saldo = mo.ingresos - mo.gastos;
    acumulado += mo.saldo;
    mo.acumulado = acumulado;
    return mo;
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
