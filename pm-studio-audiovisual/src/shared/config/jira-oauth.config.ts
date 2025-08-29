export const jiraOAuthConfig = {
    // Configuración de OAuth 2.0
    clientId: import.meta.env.VITE_JIRA_CLIENT_ID || '',
    clientSecret: import.meta.env.VITE_JIRA_CLIENT_SECRET || '',
    
    // URLs de autorización
    authorizationUrl: 'https://auth.atlassian.com/authorize',
    tokenUrl: 'https://auth.atlassian.com/oauth/token',
    
    // Scopes necesarios para la aplicación
    scopes: [
      'read:me',                    // Para obtener información del usuario
      'read:jira-user',            // Para leer usuarios de Jira
      'read:jira-work',            // Para leer trabajo de Jira
      'write:jira-work',           // Para escribir trabajo en Jira
      'manage:jira-project',       // Para gestionar proyectos
      'manage:jira-configuration'  // Para gestionar configuración
    ].join(' '),
    
    // Configuración de la aplicación
    redirectUri: import.meta.env.VITE_JIRA_REDIRECT_URI || 'http://localhost:3000/auth/callback',
    
    // Configuración de tokens
    tokenExpiryBuffer: 5 * 60 * 1000, // 5 minutos antes de expirar
    
    // Configuración de renovación automática
    autoRefreshThreshold: 10 * 60 * 1000, // 10 minutos antes de expirar
    
    // Configuración de reintentos
    maxRetryAttempts: 3,
    retryDelay: 1000, // 1 segundo
  };

// Log de configuración para debugging
console.log('🔧 Jira OAuth Config loaded:', {
  clientId: jiraOAuthConfig.clientId ? '✅ Configurado' : '❌ No configurado',
  clientSecret: jiraOAuthConfig.clientSecret ? '✅ Configurado' : '❌ No configurado',
  redirectUri: jiraOAuthConfig.redirectUri,
  scopes: jiraOAuthConfig.scopes,
  authorizationUrl: jiraOAuthConfig.authorizationUrl,
  tokenUrl: jiraOAuthConfig.tokenUrl
});
  
  // Tipos para OAuth
  export interface JiraOAuthTokens {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    token_type: string;
    scope: string;
  }
  
  export interface JiraUser {
    account_id: string;
    account_type: string;
    email: string;
    name: string;
    picture: string;
    locale: string;
  }
  
  export interface JiraAuthState {
    isAuthenticated: boolean;
    user: JiraUser | null;
    tokens: JiraOAuthTokens | null;
    isLoading: boolean;
    error: string | null;
  }