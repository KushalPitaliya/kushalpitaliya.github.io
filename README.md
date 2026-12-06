# Portafolio + Finanzas personales privadas

## Arquitectura

```
usuario.github.io (GitHub Pages, público)
├── index.html        → Portafolio: sobre mí, experiencia, educación, habilidades, proyectos
├── finanzas.html     → Login con Google → panel de finanzas
└── js/config.js      → Client ID de Google + URL del Apps Script (no son secretos)

        │  POST { action, payload, token }   (token = ID token de Google)
        ▼
Google Apps Script (Web App)  →  verifica el token con Google:
        │                         firma, expiración, audiencia (tu Client ID)
        │                         y que el correo sea EXACTAMENTE el tuyo
        ▼
Google Sheet privada (solo en tu Drive)  →  hojas "Movimientos" y "Categorias"
```

- El repositorio solo tiene código. **Ningún dato financiero queda en GitHub.**
- Cualquiera puede abrir `finanzas.html`, pero sin tu cuenta de Google el backend responde `unauthorized` y no entrega nada.

## Módulos de la app de finanzas
- **Inicio**: resumen del mes (ingresos, gastos, ahorro, disponible), alertas, topes por centro, estado de tarjetas y próximos ahorros.
- **Movimientos**: lista por día con búsqueda y filtros (mes, tipo, centro, cuenta) y exportación a CSV.
- **Indicadores**: día, 7/15/30 días, semana, mes, año o rango personalizado; comparación con el periodo anterior; ingresos y egresos por centro; topes; recomendaciones; comparar días, meses o años (A vs. B).
- **Tarjetas**: cupo, deuda, disponible, semáforo de uso, cuánto puedes gastar, próximo corte y pago, mejor día para comprar, intereses y cuotas pendientes.
- **Traslados y retiros**: mueve dinero entre cuentas (débito → efectivo, efectivo → Nequi, pago de tarjeta, etc.). Según el canal (cajero, corresponsal, transferencia, consignación) calcula la comisión con las condiciones que configuraste en cada cuenta, incluidos los retiros gratis del mes, y la registra como gasto en "Comisiones bancarias". Cada cuenta muestra su saldo actual.
- **Ahorro**: metas con frecuencia, recordatorio y registro de aportes.
- **Ajustes**: centros de costo (crear, topes, ahorro), cuentas y tarjetas, preferencias, recordatorios y lector de facturas.
- **Demo**: abre `finanzas.html?demo=1` para probar todo con datos de ejemplo (no guarda nada).

## Modelo de datos (Google Sheet)
| Hoja | Columnas |
|---|---|
| Movimientos | id, fecha, tipo (Ingreso/Gasto/Transferencia), centro, cuenta, monto, cuotas, descripcion, notas, metaId, cuentaDestino, canal, refId, creado |
| CentrosCosto | id, nombre, icono, color, topeMensual, esAhorro, activo, orden |
| Cuentas | id, nombre, tipo (Crédito/Débito/Efectivo), cupo, diaCorte, diaPago, tasaEA, cuotaManejo, color, activa, saldoInicial, comCajero, comCorresponsal, comTransferencia, comConsignacion, retirosGratisMes |
| MetasAhorro | id, nombre, monto, frecuenciaDias, proximaFecha, objetivo, centro, cuenta, activa |
| Config | moneda, locale, limiteUso, diasAviso, emailAlertas |

Cómo se calculan las tarjetas: una compra entra al corte siguiente y se paga en la fecha de pago de ese corte. Con 2 o más cuotas se aplica la tasa E.A. convertida a mensual (cuota fija). Se asume que pagas cada cuota a tiempo. "Puedes gastar hasta" es lo menor entre el cupo disponible, el uso sano del cupo (30% por defecto) y tu flujo libre del mes.

## Instalación (unos 20 minutos)

### 1. Hoja de cálculo + Apps Script
1. Crea una Google Sheet nueva (ej. "Finanzas personales").
2. Menú **Extensiones → Apps Script**.
3. Borra el contenido de `Código.gs` y pega `apps-script/Code.gs`.
4. Crea un segundo archivo con **＋ → Secuencia de comandos**, llámalo `FinCalc` y pega `apps-script/FinCalc.gs`.
5. **Configuración del proyecto (⚙️)**: en Zona horaria elige `(GMT-05:00) Bogotá`. Abajo, en **Propiedades del script**, agrega:
   - `OWNER_EMAIL` = tu correo de Google
   - `CLIENT_ID` = lo obtienes en el paso 2
   - (opcional, lector de facturas) `AI_PROVIDER` = `gemini` y `GEMINI_API_KEY` = tu clave (paso 3)
6. En el editor elige la función `setup` y pulsa **Ejecutar**. Acepta los permisos (hoja de cálculo, conexiones externas, enviar correo y activadores). Se crean las hojas, los centros de costo iniciales y el recordatorio diario de las 7 a.m.
7. **Implementar → Nueva implementación → Tipo: Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario** (la seguridad la hace la verificación del token de Google)
   - Copia la URL que termina en `/exec`.

### 2. Client ID de Google (gratis)
1. https://console.cloud.google.com/ → crea un proyecto.
2. **APIs y servicios → Pantalla de consentimiento de OAuth**: tipo Externo, nombre de la app y tu correo. Agrégate como usuario de prueba.
3. **Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web**.
   - Orígenes de JavaScript autorizados: `https://andrias01.github.io` (y `http://localhost:8000` si quieres probar en tu PC).
4. Copia el Client ID y pégalo en la propiedad `CLIENT_ID` del Apps Script.

### 3. Lector de facturas con IA (opcional)
- **Gemini (recomendado para empezar, tiene nivel gratuito)**: crea una clave en https://aistudio.google.com/apikey y ponla en `GEMINI_API_KEY` con `AI_PROVIDER` = `gemini`.
  Ojo: en el nivel gratuito Google puede usar lo que envías para mejorar sus productos. Si no quieres eso con tus facturas, activa la facturación en esa clave (el costo por foto es mínimo).
- **Claude (pago por uso)**: crea una clave en https://console.anthropic.com, ponla en `ANTHROPIC_API_KEY` y usa `AI_PROVIDER` = `claude`.
- La clave queda solo en Apps Script, nunca en GitHub. Para cambiar de modelo usa `GEMINI_MODEL` o `CLAUDE_MODEL`.

### 4. Sitio
1. En `js/config.js` pega `GOOGLE_CLIENT_ID` y `API_URL`.
2. Sube los archivos a tu repositorio `andrias01.github.io`.
3. Entra a `https://andrias01.github.io/finanzas.html` e inicia sesión.

### Actualizar el backend
Si cambias `Code.gs` o `FinCalc.gs`: **Implementar → Gestionar implementaciones → ✏️ Editar → Versión: Nueva versión → Implementar**. Así la URL `/exec` no cambia.
Si vienes de la versión 1, vuelve a ejecutar `setup` una vez.

## Seguridad: qué protege y qué no
- ✅ Solo un ID token válido de Google, emitido para tu Client ID y con tu correo verificado, obtiene datos.
- ✅ Los textos se limpian para que no se inyecten fórmulas en la hoja.
- ✅ `finanzas.html` lleva `noindex` para que los buscadores no la indexen.
- ⚠️ El token se guarda en `sessionStorage` (se borra al cerrar la pestaña) y dura ~1 hora; luego pide login otra vez.
