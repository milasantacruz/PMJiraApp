import { jiraAuthService } from './JiraAuthService';
import { tokenManager } from './TokenManager';
import { oauthService } from './OAuthService';


//Responsabilidades:
//Creación controlada de instancias de servicios
//Inicialización ordenada de dependencias
//Configuración centralizada del sistema


export class AuthServiceFactory {
  private static initialized = false;
  
  static async initializeServices(): Promise<void> {
    if (this.initialized) {
      console.log('⏭️ AuthServiceFactory already initialized, skipping...')
      return;
    }
    
    try {
      console.log('🔧 Setting up auth service dependencies...')
      
      // ✅ VERIFICAR ESTADO DE LOCALSTORAGE ANTES DE INICIALIZAR
      const beforeTokens = localStorage.getItem('jira_tokens');
      const beforeUser = localStorage.getItem('jira_user');
      console.log('🔍 AuthServiceFactory - Estado ANTES de inicializar JiraAuthService:', {
        hasTokens: !!beforeTokens,
        hasUser: !!beforeUser
      });
      
      // ✅ ESPERAR A QUE JIRA AUTH SERVICE SE INICIALICE DESDE LOCALSTORAGE
      console.log('🔄 Esperando inicialización de JiraAuthService...');
      await jiraAuthService.initializeFromStorage();
      
      // ✅ VERIFICAR ESTADO DE LOCALSTORAGE DESPUÉS DE INICIALIZAR
      const afterTokens = localStorage.getItem('jira_tokens');
      const afterUser = localStorage.getItem('jira_user');
      console.log('🔍 AuthServiceFactory - Estado DESPUÉS de inicializar JiraAuthService:', {
        hasTokens: !!afterTokens,
        hasUser: !!afterUser
      });
      
      oauthService.setAuthService(jiraAuthService);
      tokenManager.setAuthService(jiraAuthService);
      oauthService.setTokenManager(tokenManager);
      
      // TEMPORALMENTE DESHABILITADO para desarrollo
      // tokenManager.initializeTokenRefresh(jiraAuthService);
      console.log('🚧 Token refresh disabled in development mode');
      
      this.initialized = true;
      console.log('✅ Auth services initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize auth services:', error);
      throw error;
    }
  }

  static getOAuthService() {
    console.log('🔄 getOAuthService');
    if (!this.initialized) {
      this.initializeServices();
    }
    return oauthService;
  }

  static getTokenManager() {
    if (!this.initialized) {
      this.initializeServices();
    }
    return tokenManager;
  }

  static getJiraAuthService() {
    if (!this.initialized) {
      this.initializeServices();
    }
    return jiraAuthService;
  }
}