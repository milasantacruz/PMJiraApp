import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { JiraUser, JiraOAuthTokens } from '@shared/config/jira-oauth.config';
import { oauthService } from '@data/services/auth/OAuthService';

interface AuthState {
  // Estado de autenticación
  isAuthenticated: boolean | undefined; // Cambiar a undefined para estado inicial
  user: JiraUser | null;
  tokens: JiraOAuthTokens | null;
  isLoading: boolean;
  error: string | null;
  
  // Permisos del usuario
  permissions: {
    canCreateProjects: boolean;
    canManageTeams: boolean;
    canAssignTasks: boolean;
    canReviewDeliverables: boolean;
  };

  // Acciones
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setUser: (user: JiraUser | null) => void;
  setTokens: (tokens: JiraOAuthTokens | null) => void;
  setPermissions: (permissions: AuthState['permissions']) => void;
  
  // Acciones de autenticación
  login: () => Promise<void>;
  handleCallback: (code: string, state?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
  refreshPermissions: () => Promise<void>;
  
  // Utilidades
  clearError: () => void;
  reset: () => void;
}

const initialState = {
  isAuthenticated: undefined, // Cambiar a undefined
  user: null,
  tokens: null,
  isLoading: false,
  error: null,
  permissions: {
    canCreateProjects: false,
    canManageTeams: false,
    canAssignTasks: false,
    canReviewDeliverables: false
  }
};

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // Setters básicos
        setLoading: (loading) => set({ isLoading: loading }),
        setError: (error) => set({ error }),
        setUser: (user) => set({ user }),
        setTokens: (tokens) => set({ tokens }),
        setPermissions: (permissions) => set({ permissions }),

        // Login
        login: async () => {
          try {
            set({ isLoading: true, error: null });
            await oauthService.startAuthentication();
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Login failed';
            set({ error: errorMessage, isLoading: false });
          }
        },

        // Manejar callback
        handleCallback: async (code: string, state?: string) => {
          try {
            set({ isLoading: true, error: null });
            
            const result = await oauthService.handleAuthenticationCallback(code, state);
            
            if (result.success && result.user) {
              set({ 
                isAuthenticated: true, 
                user: result.user, 
                isLoading: false,
                error: null
              });
              
              // Refrescar permisos
              await get().refreshPermissions();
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

        // Logout
        logout: async () => {
          try {
            set({ isLoading: true });
            await oauthService.logout();
            set({ ...initialState });
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Logout failed';
            set({ error: errorMessage, isLoading: false });
          }
        },

        // Verificar estado de autenticación
        checkAuthStatus: async () => {
          try {
            set({ isLoading: true });
            
            const hasValidTokens = await oauthService.hasValidTokens();
            if (hasValidTokens) {
              const user = await oauthService.getAuthenticatedUser();
              if (user) {
                set({ 
                  isAuthenticated: true, 
                  user,
                  isLoading: false 
                });
                await get().refreshPermissions();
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

        // Refrescar permisos
        refreshPermissions: async () => {
          try {
            const permissions = await oauthService.checkUserPermissions();
            set({ permissions });
          } catch (error) {
            console.error('Permission refresh failed:', error);
          }
        },

        // Utilidades
        clearError: () => set({ error: null }),
        reset: () => set({ ...initialState })
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({
          user: state.user,
          tokens: state.tokens,
          isAuthenticated: state.isAuthenticated
        })
      }
    ),
    {
      name: 'auth-store'
    }
  )
);

// Hooks de utilidad
export const useAuth = () => {
  const store = useAuthStore();
  
  return {
    ...store,
    // Computed values
    canCreateProjects: store.permissions.canCreateProjects,
    canManageTeams: store.permissions.canManageTeams,
    canAssignTasks: store.permissions.canAssignTasks,
    canReviewDeliverables: store.permissions.canReviewDeliverables,
    
    // Acciones simplificadas
    isProducer: store.permissions.canCreateProjects && store.permissions.canManageTeams,
    isRealizador: store.permissions.canAssignTasks && store.permissions.canReviewDeliverables
  };
};