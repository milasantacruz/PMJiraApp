🎨 ARQUITECTURA GENERAL:

┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │   LoginPage     │  │  CallbackPage   │  │  Dashboard  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    DOMAIN LAYER                           │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │   AuthStore     │  │   AuthBloc      │  │   UseAuth   │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     DATA LAYER                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │ AuthService     │  │ TokenManager    │  │JiraAuthSvc  │ │
│  │   Factory       │  │                 │  │             │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                           FLUJO DE AUTENTICACIÓN COMPLETO                 │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐
│     APP     │
│             │
│  React App  │
└─────┬───────┘
      │
      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        ROUTING Y COMPONENTES PRINCIPALES                  │
├─────────────────┬─────────────────┬───────────────────────────────────────┤
│ LoginPageHybrid │ CallbackPage    │ DashboardPageSimple                   │
│                 │                 │                                       │
│ • Login UI      │ • OAuth Callback│ • Dashboard Principal                 │
│ • Auth Check    │ • Token Process │ • Contenido Protegido                 │
└─────────┬───────┴─────────┬───────┴───────────────────────────────────────┘
          │                 │
          ▼                 ▼
┌─────────────────┐  ┌─────────────────┐
│  JiraLoginSimple│  │   AuthCallback  │
│                 │  │                 │
│ • Botón Login   │  │ • Extrae Code   │
│ • Inicia OAuth  │  │ • Procesa Auth  │
└─────────┬───────┘  └─────────┬───────┘
          │                     │
          │                     │
          └─────────┬───────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           ESTADO GLOBAL - AUTHSTORE                        │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │              useAuthStoreHybrid (Zustand Store)                    │   │
│  │                                                                     │   │
│  │  • isAuthenticated: boolean                                        │   │
│  │  • user: JiraUser | null                                           │   │
│  │  • tokens: Tokens | null                                           │   │
│  │  • isLoading: boolean                                              │   │
│  │  • error: string | null                                            │   │
│  │                                                                     │   │
│  │  MÉTODOS:                                                          │   │
│  │  • login() → checkAuthStatus()                                     │   │
│  │  • handleCallback(code, state)                                     │   │
│  │  • logout()                                                        │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        FÁBRICA DE SERVICIOS - AUTH                         │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │              AuthServiceFactory (Factory Pattern)                   │   │
│  │                                                                     │   │
│  │  • getOAuthService(): OAuthService                                  │   │
│  │  • getJiraAuthService(): JiraAuthService                            │   │
│  │  • getTokenManager(): TokenManager                                  │   │
│  │                                                                     │   │
│  │  INICIALIZACIÓN CONTROLADA:                                         │   │
│  │  • Crea instancias de servicios                                     │   │
│  │  • Inyecta dependencias                                             │   │
│  │  • Garantiza singleton donde sea necesario                          │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           SERVICIOS DE AUTENTICACIÓN                       │
├─────────────────┬─────────────────┬───────────────────────────────────────┤
│  OAuthService   │ JiraAuthService │        TokenManager                   │
│   (Facade)      │                 │        (Singleton)                   │
│                 │                 │                                       │
│ • initiateAuth()│ • initiateAuth()│ • storeTokens()                       │
│ • handleCallback│ • exchangeCode()│ • getTokens()                         │
│ • getUserInfo() │ • getUserInfo() │ • refreshTokens()                     │
│                 │ • refreshTokens()│ • clearTokens()                       │
└─────────┬───────┴─────────┬───────┴───────────────────────────────────────┘
          │                 │
          ▼                 ▼
┌─────────────────┐  ┌─────────────────┐
│   Jira API      │  │   IndexedDB     │
│                  │  │                 │
│ • OAuth 2.0     │  │ • user_tokens   │
│ • User Info     │  │ • encrypted     │
│ • Token Refresh │  │ • secure        │
└─────────────────┘  └─────────────────┘

## USERFLOW

Usuario → LoginPage → OAuthService → JiraAuthService → Jira API
                ↓
            AuthStore (Zustand)
                ↓
            TokenManager → IndexedDB
                ↓
            AuthCallback → Dashboard

✅ FORTALEZAS:
🔒 Singleton: Una instancia por servicio
�� Factory: Inicialización controlada
🔗 DI: Desacoplamiento y testabilidad
🎭 Strategy: Flexibilidad en implementaciones
🚪 Facade: API simple para la aplicación
🔄 Observer: Renovación automática de tokens


PATRONES IDENTIFICADOS EN LOS SERVICIOS DE AUTENTICACIÓN:
1. 🎭 PATRÓN SINGLETON

```typescript
// En TokenManager, OAuthService, JiraAuthService
private static instance: TokenManager;

static getInstance(): TokenManager {
  if (!TokenManager.instance) {
    TokenManager.instance = new TokenManager();
  }
  return TokenManager.instance;
}
```
✅ Propósito: Garantizar una única instancia de cada servicio en toda la aplicación.


2. 🔧 PATRÓN FACTORY

```typescript
// AuthServiceFactory.ts
export class AuthServiceFactory {
  static initializeServices(): void {
    oauthService.setAuthService(jiraAuthService);
    tokenManager.setAuthService(jiraAuthService);
    oauthService.setTokenManager(tokenManager);
  }
  
  static getOAuthService() { return oauthService; }
  static getTokenManager() { return tokenManager; }
}

```
✅ Propósito: Centralizar la creación y configuración de servicios, evitando dependencias circulares.


3. 🔗 PATRÓN DEPENDENCY INJECTION
```typescript
// Interfaces para inyección de dependencias
interface IAuthService {
  isTokenExpired(): boolean;
  refreshAccessToken(): Promise<boolean>;
  // ... otros métodos
}

// Inyección a través de setters
setAuthService(authService: IAuthService): void {
  this.authService = authService;
}

```
✅ Propósito: Desacoplar servicios, permitir testing y evitar dependencias circulares.


4. �� PATRÓN STRATEGY
```typescript
// TokenManager puede trabajar con diferentes servicios de auth
private authService: IAuthService | null = null;

// El comportamiento cambia según el servicio inyectado
async getValidAccessToken(): Promise<string | null> {
  if (!this.authService) return null;
  // ... lógica que depende del authService
}

```

5. 🚪 PATRÓN FACADE
```typescript
// OAuthService actúa como fachada para toda la autenticación
export class OAuthService {
  async startAuthentication(): Promise<void> { /* ... */ }
  async handleAuthenticationCallback(): Promise<{...}> { /* ... */ }
  async logout(): Promise<void> { /* ... */ }
  // ... otros métodos públicos
}

```

✅ Propósito: Simplificar la interfaz para el resto de la aplicación.


6. �� PATRÓN OBSERVER (Parcial)
```typescript
// TokenManager maneja renovación automática
private async checkAndRefreshTokens(): Promise<void> {
  if (this.authService.isTokenExpired()) {
    await this.refreshTokens();
  }
}

// Verificación periódica
setInterval(() => {
  this.checkAndRefreshTokens();
}, 60 * 1000);

```
✅ Propósito: Monitorear y renovar tokens automáticamente.


