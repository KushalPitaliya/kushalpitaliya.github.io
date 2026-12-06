/* Datos de ejemplo para el modo demostración (finanzas.html?demo=1). Nada se guarda. */
(function () {
  'use strict';
  function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  function bootstrap() {
    const C = window.FinCalc;
    const r = rnd(42);
    const centros = [
      ['c1', 'Casa', '🏠', '#338ced', 1200000], ['c2', 'Familia', '👨‍👩‍👧', '#e24d8b', 300000], ['c3', 'Universidad', '🎓', '#9887ef', 500000],
      ['c4', 'Trabajo', '💼', '#00a888', 0], ['c5', 'Paseo', '🏖️', '#d28e05', 250000], ['c6', 'Comida', '🍽️', '#e76624', 600000],
      ['c7', 'Moto', '🏍️', '#eb6263', 250000], ['c8', 'Antojos', '🍦', '#e24d8b', 120000], ['c9', 'Salud', '🩺', '#00a888', 0],
      ['c10', 'Ahorro', '🐷', '#0aac23', 0, true], ['c11', 'Otros', '📦', '#9c9c9c', 0], ['c12', 'Comisiones bancarias', '🏦', '#9c9c9c', 0],
    ].map((c, i) => ({ id: c[0], nombre: c[1], icono: c[2], color: c[3], topeMensual: c[4], esAhorro: !!c[5], activo: true, orden: i + 1 }));
    const cuentas = [
      { id: 'k1', nombre: 'Efectivo', tipo: 'Efectivo', activa: true, color: '#6b7280', saldoInicial: 400000 },
      { id: 'k2', nombre: 'Débito Bancolombia', tipo: 'Débito', activa: true, color: '#d28e05', saldoInicial: 1500000, retirosGratisMes: 2, comCajero: 6500, comCorresponsal: 4500, comTransferencia: 0, comConsignacion: 0 },
      { id: 'k5', nombre: 'Nequi', tipo: 'Débito', activa: true, color: '#e24d8b', saldoInicial: 50000, retirosGratisMes: 0, comCajero: 0, comCorresponsal: 0 },
      { id: 'k3', nombre: 'Visa Oro', tipo: 'Crédito', cupo: 4000000, diaCorte: 15, diaPago: 5, tasaEA: 28.5, cuotaManejo: 32000, activa: true, color: '#338ced' },
      { id: 'k4', nombre: 'Mastercard', tipo: 'Crédito', cupo: 2500000, diaCorte: 28, diaPago: 15, tasaEA: 30, cuotaManejo: 25000, activa: true, color: '#9887ef' },
    ];
    const hoy = C.today();
    const movs = [];
    let id = 1;
    const add = (fecha, tipo, centro, cuenta, monto, descripcion, cuotas, metaId) => {
      if (fecha > hoy) return null;
      const m = { id: 'd' + String(id++).padStart(5, '0'), fecha, tipo, centro, cuenta, monto: Math.round(monto / 100) * 100, cuotas: cuotas || 1, descripcion, notas: '', metaId: metaId || '', cuentaDestino: '', canal: '', refId: '' };
      movs.push(m);
      return m;
    };
    const tras = (fecha, desde, hacia, monto, canal, fee) => {
      const t = add(fecha, 'Transferencia', '', desde, monto, canal === 'Cajero' || canal === 'Corresponsal' ? 'Retiro de efectivo' : 'Traslado');
      if (!t) return;
      t.cuentaDestino = hacia; t.canal = canal;
      if (fee) { const f = add(fecha, 'Gasto', 'c12', desde, fee, 'Comisión ' + canal.toLowerCase()); f.refId = t.id; }
    };
    for (let k = 13; k >= 0; k--) {
      const base = C.addMonths(hoy.slice(0, 8) + '01', -k, 1);
      const day = (d) => base.slice(0, 8) + String(d).padStart(2, '0');
      add(day(1), 'Ingreso', 'c4', 'k2', 3800000, 'Nómina', 1);
      add(day(15), 'Ingreso', 'c4', 'k2', 3800000, 'Nómina', 1);
      if (r() > 0.5) add(day(20), 'Ingreso', 'c4', 'k2', 400000 + r() * 900000, 'Freelance', 1);
      add(day(2), 'Gasto', 'c1', 'k2', 1100000, 'Arriendo');
      add(day(5), 'Gasto', 'c1', 'k2', 180000 + r() * 60000, 'Servicios públicos');
      add(day(6), 'Gasto', 'c1', 'k3', 75000, 'Internet');
      add(day(3), 'Gasto', 'c2', 'k1', 200000 + r() * 150000, 'Mercado mamá');
      add(day(8), 'Gasto', 'c3', 'k2', 380000, 'Cuota semestre');
      for (let w = 0; w < 4; w++) {
        add(day(4 + w * 7), 'Gasto', 'c6', w % 2 ? 'k3' : 'k1', 90000 + r() * 80000, 'Mercado');
        add(day(6 + w * 7), 'Gasto', 'c8', 'k1', 10000 + r() * 30000, 'Antojo');
        add(day(5 + w * 7), 'Gasto', 'c7', 'k1', 25000 + r() * 15000, 'Gasolina');
      }
      if (r() > 0.6) add(day(22), 'Gasto', 'c5', 'k3', 300000 + r() * 500000, 'Paseo fin de semana', 3);
      if (r() > 0.7) add(day(18), 'Gasto', 'c9', 'k2', 60000 + r() * 100000, 'Cita médica');
      add(day(16), 'Gasto', 'c10', 'k2', 500000, 'Ahorro quincenal', 1, 'm1');
      tras(day(2), 'k2', 'k1', 300000, 'Cajero');
      tras(day(12), 'k2', 'k1', 300000, 'Cajero');
      tras(day(24), 'k2', 'k1', 250000, 'Corresponsal', 4500);
      if (r() > 0.5) tras(day(20), 'k1', 'k5', 100000, 'Consignación');
    }
    add(C.addDays(hoy, -20), 'Gasto', 'c3', 'k4', 1800000, 'Portátil', 12);
    add(C.addDays(hoy, -3), 'Gasto', 'c7', 'k3', 650000, 'Mantenimiento moto', 6);
    const metas = [
      { id: 'm1', nombre: 'Fondo de emergencia', monto: 500000, frecuenciaDias: 15, proximaFecha: C.addDays(hoy, 2), objetivo: 12000000, centro: 'c10', cuenta: 'k2', activa: true },
      { id: 'm2', nombre: 'Viaje fin de año', monto: 200000, frecuenciaDias: 30, proximaFecha: C.addDays(hoy, -1), objetivo: 2000000, centro: 'c10', cuenta: 'k1', activa: true },
    ];
    return {
      user: { email: 'demo@ejemplo.com', name: 'Demo', picture: '' },
      movimientos: movs, centros, cuentas, metas,
      config: { moneda: 'COP', locale: 'es-CO', limiteUso: 30, diasAviso: 3, emailAlertas: true },
      ia: { configurada: true, proveedor: 'demo' },
    };
  }

  function scan() {
    return {
      tipo: 'Gasto', fecha: window.FinCalc.today(), comercio: 'Supermercado Ejemplo', descripcion: 'Mercado', total: 87450, moneda: 'COP',
      medioPago: 'Crédito', ultimos4: '', cuotas: 1, centroSugerido: 'Comida', impuestos: 9800, confianza: 'alta', notas: 'Ejemplo del modo demo.',
      items: [
        { descripcion: 'Arroz 5 kg', cantidad: 1, valor: 21900 }, { descripcion: 'Leche x6', cantidad: 1, valor: 24300 },
        { descripcion: 'Huevos x30', cantidad: 1, valor: 18750 }, { descripcion: 'Chocolatina', cantidad: 3, valor: 7500 },
        { descripcion: 'Detergente', cantidad: 1, valor: 15000 },
      ],
    };
  }

  window.FinDemo = { bootstrap, scan };
})();
