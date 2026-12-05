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

## Modelo de datos

**Movimientos**: `id | fecha | tipo (Ingreso/Gasto) | categoria | descripcion | monto | metodo | creado`

**Categorias**: `nombre | tipo (Ingreso/Gasto) | presupuesto_mensual` (el presupuesto es opcional; si lo llenas, el panel muestra la barra contra el presupuesto)

**Saldo mensual**: se calcula al vuelo: ingresos − gastos por mes, y el acumulado del año.

## Instalación (unos 15 minutos)

### 1. Hoja de cálculo + Apps Script
1. Crea una Google Sheet nueva (ej. "Finanzas personales").
2. Menú **Extensiones → Apps Script**. Borra el contenido y pega `apps-script/Code.gs`.
3. **Configuración del proyecto (⚙️) → Propiedades del script** y agrega:
   - `OWNER_EMAIL` = tu correo de Google
   - `CLIENT_ID` = lo obtienes en el paso 2 (puedes volver después)
4. En el editor elige la función `setup` y pulsa **Ejecutar**. Acepta los permisos. Se crean las hojas.
5. **Implementar → Nueva implementación → Tipo: Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario** (necesario para que tu web pueda llamarlo; la seguridad la hace la verificación del token)
   - Copia la URL que termina en `/exec`.

### 2. Client ID de Google (gratis)
1. Entra a https://console.cloud.google.com/ → crea un proyecto.
2. **APIs y servicios → Pantalla de consentimiento de OAuth**: tipo Externo, nombre de la app, tu correo. Agrégate como usuario de prueba.
3. **Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web**.
   - Orígenes de JavaScript autorizados: `https://TU-USUARIO.github.io` (y `http://localhost:8000` para probar en local).
4. Copia el Client ID y pégalo en la propiedad `CLIENT_ID` del Apps Script.

### 3. Sitio
1. En `js/config.js` pega `GOOGLE_CLIENT_ID` y `API_URL`.
2. Edita `js/cv-data.js` con tu información (todo lo de ese archivo es público).
3. Prueba local: `python3 -m http.server 8000` y abre http://localhost:8000
4. Sube los archivos a tu repositorio `TU-USUARIO.github.io`.

### Actualizar el backend
Si cambias `Code.gs`: **Implementar → Gestionar implementaciones → Editar → Versión: Nueva**. Así la URL `/exec` no cambia.

## Seguridad: qué protege y qué no
- ✅ Solo un ID token válido de Google, emitido para tu Client ID y con tu correo verificado, obtiene datos.
- ✅ Los textos se limpian para que no se inyecten fórmulas en la hoja.
- ✅ `finanzas.html` lleva `noindex` para que los buscadores no la indexen.
- ⚠️ El token se guarda en `sessionStorage` (se borra al cerrar la pestaña) y dura ~1 hora; luego pide login otra vez.
