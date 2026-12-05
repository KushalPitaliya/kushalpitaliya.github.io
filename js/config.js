// Configuración pública (no es secreta: la seguridad está en el backend de Apps Script).
window.APP_CONFIG = {
  // ID de cliente OAuth "Aplicación web" de Google Cloud Console.
  GOOGLE_CLIENT_ID: 'PEGA_AQUI_TU_CLIENT_ID.apps.googleusercontent.com',
  // URL de la implementación del Web App de Apps Script (termina en /exec).
  API_URL: 'https://script.google.com/macros/s/PEGA_AQUI_TU_ID/exec',
  // Moneda para mostrar montos.
  CURRENCY: 'COP',
  LOCALE: 'es-CO',
};
