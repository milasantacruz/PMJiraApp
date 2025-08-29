export const appConfig = {
  name: 'PM Studio Audiovisual',
  version: '1.0.0',
  description: 'Gestión de proyectos audiovisuales con Jira',

  // Configuración de la aplicación
  app: {
    port: 3000,
    apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  },

  // Configuración de Jira
  jira: {
    baseUrl: import.meta.env.VITE_JIRA_BASE_URL || '',
    clientId: import.meta.env.VITE_JIRA_CLIENT_ID || '',
    redirectUri:
      import.meta.env.VITE_JIRA_REDIRECT_URI ||
      'http://localhost:3000/auth/callback',
  },

  // Configuración de la base de datos
  database: {
    name: 'PMStudioDB',
    version: 1,
  },

  // Configuración PWA
  pwa: {
    name: 'PM Studio',
    shortName: 'PM Studio',
    themeColor: '#3b82f6',
    backgroundColor: '#ffffff',
  },
};
