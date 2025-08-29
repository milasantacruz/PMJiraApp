import { create } from 'zustand';
import { JiraUser, JiraOAuthTokens } from '@shared/config/jira-oauth.config';
import { AuthServiceFactory } from '@data/services/auth/AuthServiceFactory';

interface AuthState {
  // Estado de autenticación
  isAuthenticated: boolean | undefined;
  user: JiraUser | null;
  tokens: JiraOAuthTokens | null;
  isLoading: boolean;
  error: string | null;
  
  // Acciones
  setAuthenticated: (authenticated: boolean) => void;
  setUser: (user: JiraUser | null) => void;
  setTokens: (tokens: JiraOAuthTokens | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Acciones de autenticación REAL
  login: () => Promise<void>;
  handleCallback: (code: string, state?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
  
  reset: () => void;
}

const initialState = {
  isAuthenticated: undefined,
  user: null,
  tokens: null,
  isLoading: false,
  error: null
};

export const useAuthStoreSimple = create<AuthState>((set, _get) => ({
  ...initialState,

  // Setters básicos
  setAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),
  setUser: (user) => set({ user }),
  setTokens: (tokens) => set({ tokens }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  // Login REAL usando AuthServiceFactory
  login: async () => {
    try {
      set({ isLoading: true, error: null });
      
      // Obtener servicio inicializado
      const oauthService = AuthServiceFactory.getOAuthService();
      await oauthService.startAuthentication();
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      set({ error: errorMessage, isLoading: false });
    }
  },

  // Manejar callback REAL usando AuthServiceFactory
  handleCallback: async (code: string, state?: string) => {
    try {
      set({ isLoading: true, error: null });
      
      // Obtener servicio inicializado
      const oauthService = AuthServiceFactory.getOAuthService();
      const result = await oauthService.handleAuthenticationCallback(code, state);
      
      if (result.success && result.user) {
        set({ 
          isAuthenticated: true, 
          user: result.user, 
          isLoading: false,
          error: null
        });
        return true;
      } else {
        set({ 
          error: result.error || 'Authentication failed',
          isLoading: false 
        });
        return false;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Callback handling failed';
      set({ error: errorMessage, isLoading: false });
      return false;
    }
  },

  // Logout REAL usando AuthServiceFactory
  logout: async () => {
    try {
      set({ isLoading: true });
      
      // Obtener servicio inicializado
      const oauthService = AuthServiceFactory.getOAuthService();
      await oauthService.logout();
      
      set({ ...initialState });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Logout failed';
      set({ error: errorMessage, isLoading: false });
    }
  },

  // Verificar estado de autenticación REAL usando AuthServiceFactory
  checkAuthStatus: async () => {
    try {
      set({ isLoading: true });
      
      // Obtener servicio inicializado
      const oauthService = AuthServiceFactory.getOAuthService();
      const hasValidTokens = await oauthService.hasValidTokens();
      
      if (hasValidTokens) {
        const user = await oauthService.getAuthenticatedUser();
        if (user) {
          set({ 
            isAuthenticated: true, 
            user,
            isLoading: false 
          });
        } else {
          set({ ...initialState, isAuthenticated: false });
        }
      } else {
        set({ ...initialState, isAuthenticated: false });
      }
    } catch (error) {
      console.error('Auth status check failed:', error);
      set({ ...initialState, isAuthenticated: false });
    }
  },

  reset: () => set(initialState)
}));