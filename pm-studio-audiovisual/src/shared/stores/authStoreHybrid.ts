import { create } from 'zustand';
import { JiraUser, JiraOAuthTokens } from '@shared/config/jira-oauth.config';
import { AuthServiceFactory } from '@data/services/auth/AuthServiceFactory';

interface AuthState {
  isAuthenticated: boolean;
  user: JiraUser | null;
  tokens: JiraOAuthTokens | null;
  isLoading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  login: () => Promise<void>;
  handleCallback: (code: string, state?: string) => Promise<{ success: boolean; user?: JiraUser; error?: string }>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
  reset: () => void;
  initializeAuth: () => Promise<boolean>;
  getAccessToken: () => Promise<string | null>;
  isUserAuthenticated: () => boolean;
  getUserRole: () => Promise<'admin' | 'member' | 'guest'>;
}

const initialState = {
  isAuthenticated: false,
  user: null,
  tokens: null,
  isLoading: false,
  error: null
};

export const useAuthStoreHybrid = create<AuthState>((set, get) => ({
  ...initialState,

  initializeAuth: async () => {
    console.log('🔄 Inicializando autenticación...');
    try {
      console.log('🔄 Iniciando try...');
      set({ isLoading: true });

      // ✅ VERIFICAR TOKENS EN LOCALSTORAGE
      const storedTokens = localStorage.getItem('jira_oauth_tokens');
      console.log('🔍 Tokens en localStorage:', storedTokens ? 'SÍ' : 'NO');
      const oauthService = AuthServiceFactory.getOAuthService();
      const hasValidTokens = await oauthService.hasValidTokens();
      
      if (hasValidTokens) {
        console.log('✅ Tokens válidos encontrados');
        const user = await oauthService.getAuthenticatedUser();
        if (user) {
          console.log('✅ Usuario autenticado:', user);
          set({
            isAuthenticated: true,
            user,
            isLoading: false,
            error: null
          });
          return true;
        }
      }else{
        console.log('❌ No se encontraron tokens válidos');
      }
      
      set({ isLoading: false, isAuthenticated: false });
      return false;
    } catch (error) {
      console.error('❌ Error en initializeAuth:', error);
      set({ 
        isLoading: false, 
        isAuthenticated: false, 
        error: 'Error al restaurar autenticación' 
      });
      return false;
    }
  },

  // ✅ ACCESO GLOBAL A TOKENS
  getAccessToken: async () => {
    const oauthService = AuthServiceFactory.getOAuthService();
    return await oauthService.getAuthorizationHeader();
  },

  // ✅ VERIFICAR SI ESTÁ AUTENTICADO
  isUserAuthenticated: () => {
    return get().isAuthenticated;
  },
  
  setError: (error: string | null) => set({ error }),

  
  
  login: async () => {
    try {
      set({ isLoading: true, error: null });
      console.log('🔐 Iniciando OAuth con Jira...');
      
      const oauthService = AuthServiceFactory.getOAuthService();
      await oauthService.startAuthentication();
      
      // El usuario será redirigido a Jira, no necesitamos hacer más aquí
    } catch (error) {
      console.error('❌ Error en login:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Error desconocido' 
      });
    }
  },
  
  handleCallback: async (code: string, state?: string) => {
    try {
      set({ isLoading: true, error: null });
      console.log('🔄 authStoreHybrid.handleCallback iniciado');
      console.log('📋 Parámetros recibidos:', { 
        code: code.substring(0, 20) + '...', 
        state,
        codeLength: code.length 
      });
      
      const oauthService = AuthServiceFactory.getOAuthService();
      console.log('✅ OAuthService obtenido:', !!oauthService);
      
      const result = await oauthService.handleAuthenticationCallback(code, state);
      
      console.log('📊 Resultado del callback:', result);
      
      if (result.success && result.user) {
        console.log('✅ Usuario autenticado exitosamente:', result.user);
        set({ 
          isAuthenticated: true, 
          user: result.user, 
          isLoading: false,
          error: null
        });
        console.log('✅ Estado del store actualizado: isAuthenticated = true');
        return { success: true, user: result.user };
      } else {
        console.error('❌ Error en callback:', result.error);
        set({ 
          isLoading: false, 
          error: result.error || 'Error en la autenticación' 
        });
        return { success: false, error: result.error || 'Error en la autenticación' };
      }
    } catch (error) {
      console.error('❌ Error en handleCallback:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      set({ 
        isLoading: false, 
        error: errorMessage
      });
      return { success: false, error: errorMessage };
    }
  },
  
  logout: async () => {
    try {
      console.log('�� Cerrando sesión...');
      const oauthService = AuthServiceFactory.getOAuthService();
      await oauthService.logout();
      set({ ...initialState });
    } catch (error) {
      console.error('❌ Error en logout:', error);
      // Aún así, limpiar el estado local
      set({ ...initialState });
    }
  },
  
  checkAuthStatus: async () => {
    try {
      console.log('🔍 Verificando estado de autenticación...');
      const oauthService = AuthServiceFactory.getOAuthService();
      const hasValidTokens = await oauthService.hasValidTokens();
      
      if (hasValidTokens) {
        const user = await oauthService.getAuthenticatedUser();
        if (user) {
          set({ isAuthenticated: true, user });
        }
      } else {
        set({ isAuthenticated: false, user: null });
      }
    } catch (error) {
      console.error('❌ Error verificando auth status:', error);
      set({ isAuthenticated: false, user: null });
    }
  },

  // 🎯 OBTENER ROL DEL USUARIO
  getUserRole: async (): Promise<'admin' | 'member' | 'guest'> => {
    try {
      console.log('🔍 Obteniendo rol del usuario desde store...');
      const oauthService = AuthServiceFactory.getOAuthService();
      
      // Verificar si es JiraAuthService
      if ('getUserRole' in oauthService) {
        const role = await (oauthService as any).getUserRole();
        console.log('✅ Rol obtenido:', role);
        return role;
      }
      
      console.log('⚠️ OAuthService no tiene método getUserRole');
      return 'member';
      
    } catch (error) {
      console.error('❌ Error obteniendo rol del usuario:', error);
      return 'guest';
    }
  },
  
  reset: () => set(initialState)
}));