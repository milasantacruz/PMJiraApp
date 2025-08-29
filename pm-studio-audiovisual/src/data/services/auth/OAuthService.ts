import { JiraUser, JiraOAuthTokens } from '@shared/config/jira-oauth.config';
//Responsabilidades:
//Actúa como fachada para todo el sistema de autenticación
//Orquesta la interacción entre JiraAuthService y TokenManager
//Simplifica la interfaz para los componentes de UI

// Interfaz para evitar dependencia circular
interface IAuthService {
  initiateAuth(): void;
  handleAuthCallback(code: string, state: string): Promise<boolean>;
  getAuthState(): { isAuthenticated: boolean; user: JiraUser | null; tokens: JiraOAuthTokens | null; isLoading: boolean; error: string | null };
  refreshAccessToken(): Promise<boolean>;
  logout(): Promise<void>;
  isTokenExpired(): boolean;
}

export class OAuthService {
  private static instance: OAuthService;
  private authService: IAuthService | null = null;
  private tokenManager: any = null;

  private constructor() {}

  static getInstance(): OAuthService {
    if (!OAuthService.instance) {
      OAuthService.instance = new OAuthService();
    }
    return OAuthService.instance;
  }

  // Método para establecer el servicio de autenticación
  setAuthService(authService: IAuthService): void {
    this.authService = authService;
  }

  // Método para establecer el token manager
  setTokenManager(tokenManager: any): void {
    this.tokenManager = tokenManager;
    // Configurar el token manager con el auth service
    if (this.authService) {
      tokenManager.setAuthService(this.authService);
    }
  }

  // Iniciar proceso de autenticación REAL
  async startAuthentication(): Promise<void> {
    try {
      if (!this.authService) {
        throw new Error('Auth service not initialized');
      }

      // Verificar si ya hay tokens válidos
      if (await this.hasValidTokens()) {
        console.log('User already authenticated');
        return;
      }

      // Iniciar flujo OAuth REAL
      this.authService.initiateAuth();
    } catch (error) {
      console.error('Authentication start failed:', error);
      throw error;
    }
  }

  // Manejar callback de autenticación REAL
  async handleAuthenticationCallback(code: string, state?: string): Promise<{
    success: boolean;
    user?: JiraUser;
    error?: string;
  }> {
    try {
      console.log('🔄 OAuthService.handleAuthenticationCallback iniciado');
      console.log('🔍 Parámetros:', { code: code.substring(0, 20) + '...', state });
      
      if (!this.authService) {
        console.error('❌ Auth service not initialized');
        throw new Error('Auth service not initialized');
      }
      console.log('✅ Auth service disponible');

      if (!code) {
        console.error('❌ Missing authorization code');
        return { success: false, error: 'Missing authorization code' };
      }
      console.log('✅ Authorization code recibido');

      // Procesar callback REAL
      console.log('⚙️ Llamando a authService.handleAuthCallback...');
      const success = await this.authService.handleAuthCallback(code, state || '');
      console.log('📊 Resultado de handleAuthCallback:', success);
      
      if (success) {
        const authState = this.authService.getAuthState();
        console.log('✅ Callback exitoso, estado del auth:', {
          isAuthenticated: authState.isAuthenticated,
          hasUser: !!authState.user,
          hasTokens: !!authState.tokens
        });
        return { success: true, user: authState.user || undefined };
      } else {
        const authState = this.authService.getAuthState();
        console.error('❌ Callback falló, error:', authState.error);
        return { success: false, error: authState.error || 'Authentication failed' };
      }
    } catch (error) {
      console.error('❌ Error en handleAuthenticationCallback:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { success: false, error: errorMessage };
    }
  }

  // Verificar si hay tokens válidos REALES
  async hasValidTokens(): Promise<boolean> {
    try {
      if (!this.authService) return false;
      
      // ✅ VERIFICAR ESTADO DEL AUTH SERVICE PRIMERO
      const authState = this.authService.getAuthState();
      console.log('🔍 OAuthService.hasValidTokens - Estado del auth:', {
        isAuthenticated: authState.isAuthenticated,
        hasTokens: !!authState.tokens,
        hasUser: !!authState.user
      });
      
      if (authState.isAuthenticated && authState.tokens && !this.authService.isTokenExpired()) {
        console.log('✅ Tokens válidos encontrados en auth service');
        return true;
      }
      
      // ✅ FALLBACK: Verificar TokenManager
      if (this.tokenManager) {
        const token = await this.tokenManager.getValidAccessToken();
        console.log('🔍 TokenManager fallback:', !!token);
        return !!token;
      }
      
      console.log('❌ No hay tokens válidos');
      return false;
    } catch (error) {
      console.error('❌ Error en hasValidTokens:', error);
      return false;
    }
  }

  // Obtener usuario autenticado REAL
  async getAuthenticatedUser(): Promise<JiraUser | null> {
    try {
      if (!this.authService) return null;
      
      // ✅ VERIFICAR ESTADO DEL AUTH SERVICE PRIMERO
      const authState = this.authService.getAuthState();
      console.log('🔍 OAuthService.getAuthenticatedUser - Estado del auth:', {
        isAuthenticated: authState.isAuthenticated,
        hasUser: !!authState.user
      });
      
      if (authState.isAuthenticated && authState.user) {
        console.log('✅ Usuario encontrado en auth service');
        return authState.user;
      }
      
      // ✅ FALLBACK: Verificar si hay tokens válidos
      if (await this.hasValidTokens()) {
        console.log('🔄 Intentando obtener usuario desde auth service...');
        return authState.user;
      }

      console.log('❌ No hay usuario autenticado');
      return null;
    } catch (error) {
      console.error('❌ Error obteniendo usuario autenticado:', error);
      return null;
    }
  }

  // Verificar permisos REALES del usuario
  async checkUserPermissions(): Promise<{
    canCreateProjects: boolean;
    canManageTeams: boolean;
    canAssignTasks: boolean;
    canReviewDeliverables: boolean;
  }> {
    try {
      const user = await this.getAuthenticatedUser();
      if (!user) {
        return {
          canCreateProjects: false,
          canManageTeams: false,
          canAssignTasks: false,
          canReviewDeliverables: false
        };
      }

      // TODO: Implementar verificación real de permisos con Jira API
      // Por ahora, permisos básicos para usuarios autenticados
      return {
        canCreateProjects: true,
        canManageTeams: true,
        canAssignTasks: true,
        canReviewDeliverables: true
      };
    } catch (error) {
      console.error('Permission check failed:', error);
      return {
        canCreateProjects: false,
        canManageTeams: false,
        canAssignTasks: false,
        canReviewDeliverables: false
      };
    }
  }

  // 🎯 OBTENER ROL DEL USUARIO
  async getUserRole(): Promise<'admin' | 'member' | 'guest'> {
    try {
      console.log('🔍 OAuthService: Detectando rol del usuario...');
      
      if (!this.authService) {
        console.log('❌ No hay auth service disponible');
        return 'guest';
      }

      // Verificar si es JiraAuthService y tiene el método getUserRole
      if ('getUserRole' in this.authService) {
        const role = await (this.authService as any).getUserRole();
        console.log('✅ Rol obtenido desde JiraAuthService:', role);
        return role;
      }

      // Fallback: verificar permisos básicos
      const permissions = await this.checkUserPermissions();
      if (permissions.canCreateProjects && permissions.canManageTeams) {
        console.log('👑 Usuario tiene permisos de ADMIN');
        return 'admin';
      }

      console.log('👤 Usuario es MEMBER en OAUTH');
      return 'member';
      
    } catch (error) {
      console.error('❌ Error detectando rol del usuario:', error);
      return 'guest';
    }
  }

  // Cerrar sesión REAL
  async logout(): Promise<void> {
    try {
      if (this.authService) {
        await this.authService.logout();
      }
      
      if (this.tokenManager) {
        this.tokenManager.cleanup();
      }
      
      // Limpiar cualquier estado adicional
      localStorage.removeItem('auth_redirect');
      sessionStorage.clear();
      
      console.log('User logged out successfully');
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  }

  // Verificar estado de autenticación REAL
  getAuthenticationStatus(): {
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
  } {
    if (!this.authService) {
      return {
        isAuthenticated: false,
        isLoading: false,
        error: 'Auth service not initialized'
      };
    }
    
    const authState = this.authService.getAuthState();
    return {
      isAuthenticated: authState.isAuthenticated,
      isLoading: authState.isLoading,
      error: authState.error
    };
  }

  // Obtener token para uso en API calls REALES
  async getAuthorizationHeader(): Promise<string | null> {
    try {
      if (!this.tokenManager) return null;
      
      const token = await this.tokenManager.getValidAccessToken();
      return token ? `Bearer ${token}` : null;
    } catch (error) {
      console.error('Failed to get authorization header:', error);
      return null;
    }
  }
}

// Exportar instancia singleton
export const oauthService = OAuthService.getInstance();