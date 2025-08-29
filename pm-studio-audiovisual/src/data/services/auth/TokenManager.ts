import { jiraOAuthConfig } from '@shared/config/jira-oauth.config';

//Responsabilidades:
//Almacenamiento seguro de tokens en IndexedDB
//Renovación automática de tokens expirados
//Notificación de cambios en el estado de autenticación

// Interfaz para evitar dependencia circular
interface IAuthService {
  isTokenExpired(): boolean;
  refreshAccessToken(): Promise<boolean>;
  getAuthState(): { tokens: any };
  logout(): Promise<void>;
}

export class TokenManager {
  private static instance: TokenManager;
  private refreshTimer: NodeJS.Timeout | null = null;
  private isRefreshing = false;
  private authService: IAuthService | null = null;
  private isDevelopment = import.meta.env.DEV; // Detectar si estamos en desarrollo


  private constructor() {
    // NO inicializar automáticamente - se hará cuando se necesite
  }
  
 // Singleton: acceso global controlado
  static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  // Método para establecer el servicio de autenticación
  setAuthService(authService: IAuthService): void {
    this.authService = authService;
  }

  // Inicializar renovación automática de tokens (solo cuando se necesite)
  initializeTokenRefresh(authService: IAuthService): void {
    this.authService = authService;
    
    // EN DESARROLLO: NO inicializar refresh automático
    if (this.isDevelopment) {
      console.log('🚧 Development mode: Token refresh disabled');
      return;
    }
    
    console.log('🔐 Production mode: Initializing token refresh');
    
    // Verificar tokens al iniciar
    this.checkAndRefreshTokens();
    
    // Configurar verificación periódica cada minuto
    const intervalId = setInterval(() => {
      this.checkAndRefreshTokens();
    }, 60 * 1000);
    
    // Guardar el ID del intervalo para poder limpiarlo
    this.intervalId = intervalId;
  }

  private intervalId: NodeJS.Timeout | null = null;

  // Verificar y renovar tokens si es necesario
  private async checkAndRefreshTokens(): Promise<void> {
    // EN DESARROLLO: NO hacer nada
    if (this.isDevelopment) {
      return;
    }
    
    if (this.isRefreshing || !this.authService) return;

    try {
      if (this.authService.isTokenExpired()) {
        await this.refreshTokens();
      }
    } catch (error) {
      console.error('Token refresh check failed:', error);
    }
  }

  // Renovar tokens
  private async refreshTokens(): Promise<boolean> {
    // EN DESARROLLO: NO hacer nada
    if (this.isDevelopment) {
      console.log('🚧 Development mode: Token refresh skipped');
      return false;
    }
    
    if (this.isRefreshing || !this.authService) return false;

    try {
      this.isRefreshing = true;
      const success = await this.authService.refreshAccessToken();
      
      if (success) {
        console.log('Tokens refreshed successfully');
        this.scheduleNextRefresh();
      } else {
        console.log('Token refresh failed, user needs to re-authenticate');
        await this.handleRefreshFailure();
      }
      
      return success;
    } catch (error) {
      console.error('Token refresh error:', error);
      await this.handleRefreshFailure();
      return false;
    } finally {
      this.isRefreshing = false;
    }
  }

  // Programar próxima renovación
  private scheduleNextRefresh(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }

    if (!this.authService) return;

    const tokens = this.authService.getAuthState().tokens;
    if (!tokens) return;

    // Calcular tiempo hasta renovación (10 minutos antes de expirar)
    const refreshTime = (tokens.expires_in * 1000) - jiraOAuthConfig.autoRefreshThreshold;
    
    this.refreshTimer = setTimeout(() => {
      this.refreshTokens();
    }, refreshTime);
  }

  // Manejar fallo en renovación
  private async handleRefreshFailure(): Promise<void> {
    if (!this.authService) return;
    
    // Limpiar estado de autenticación
    await this.authService.logout();
    
    // Redirigir al login
    window.location.href = '/auth/login';
  }

  // Obtener token de acceso válido
  async getValidAccessToken(): Promise<string | null> {
    if (!this.authService) return null;
    
    if (this.authService.isTokenExpired()) {
      await this.refreshTokens();
    }
    
    const authState = this.authService.getAuthState();
    return authState.tokens?.access_token || null;
  }

  // Verificar si el usuario está autenticado
  isUserAuthenticated(): boolean {
    if (!this.authService) return false;
    return this.authService.isTokenExpired() === false;
  }

  // Limpiar recursos
  cleanup(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
    
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
  
}

// Exportar instancia singleton
export const tokenManager = TokenManager.getInstance();