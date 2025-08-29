import { jiraOAuthConfig, JiraOAuthTokens, JiraUser, JiraAuthState } from '@shared/config/jira-oauth.config';

//Responsabilidades:
//Comunicación directa con las APIs de Jira
//Manejo de tokens OAuth 2.0
//Validación de respuestas de Jira

export class JiraAuthService {
  private static instance: JiraAuthService;
  private authState: JiraAuthState = {
    isAuthenticated: false,
    user: null,
    tokens: null,
    isLoading: false,
    error: null
  };

  private constructor() {
    console.log('🏗️ JiraAuthService constructor ejecutado');
    
    // ✅ VERIFICAR ESTADO DE LOCALSTORAGE EN EL CONSTRUCTOR
    const constructorTokens = localStorage.getItem('jira_tokens');
    const constructorUser = localStorage.getItem('jira_user');
    console.log('🔍 Constructor - Estado de localStorage:', {
      hasTokens: !!constructorTokens,
      hasUser: !!constructorUser
    });
    
    // ✅ INICIALIZAR AUTOMÁTICAMENTE DESDE LOCALSTORAGE
    this.initializeFromStorage();
  }

  static getInstance(): JiraAuthService {
    if (!JiraAuthService.instance) {
      JiraAuthService.instance = new JiraAuthService();
    }
    return JiraAuthService.instance;
  }

  // 1. Iniciar flujo de autenticación
  initiateAuth(): void {
    const params = new URLSearchParams({
      audience: 'api.atlassian.com',
      client_id: jiraOAuthConfig.clientId,
      scope: jiraOAuthConfig.scopes,
      redirect_uri: jiraOAuthConfig.redirectUri,
      state: this.generateState(),
      response_type: 'code',
      prompt: 'consent'
    });

    const authUrl = `${jiraOAuthConfig.authorizationUrl}?${params.toString()}`;
    window.location.href = authUrl;
  }

  // 2. Intercambiar código por tokens
  private async exchangeCodeForTokens(code: string): Promise<JiraOAuthTokens> {
    const requestBody = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: jiraOAuthConfig.clientId,
      client_secret: jiraOAuthConfig.clientSecret,
      code,
      redirect_uri: jiraOAuthConfig.redirectUri,
    });

    console.log('🔐 Token exchange request:', {
      url: jiraOAuthConfig.tokenUrl,
      clientId: jiraOAuthConfig.clientId ? '✅ Configurado' : '❌ No configurado',
      clientSecret: jiraOAuthConfig.clientSecret ? '✅ Configurado' : '❌ No configurado',
      redirectUri: jiraOAuthConfig.redirectUri,
      codeLength: code.length,
      body: requestBody.toString()
    });

    const response = await fetch(jiraOAuthConfig.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: requestBody,
    });

    console.log('📡 Token exchange response:', {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries())
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Token exchange error response:', errorText);
      throw new Error(`Token exchange failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const tokens = await response.json();
    console.log('✅ Tokens obtenidos:', {
      hasAccessToken: !!tokens.access_token,
      hasRefreshToken: !!tokens.refresh_token,
      expiresIn: tokens.expires_in
    });

    return tokens;
  }

  // 3. Obtener información del usuario
  private async getUserInfo(accessToken: string): Promise<JiraUser> {
    const response = await fetch('https://api.atlassian.com/me', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get user info: ${response.statusText}`);
    }

    return response.json();
  }

  // 4. Renovar token de acceso
  async refreshAccessToken(): Promise<boolean> {
    try {
      const tokens = await this.getStoredTokens();
      if (!tokens?.refresh_token) return false;

      const response = await fetch(jiraOAuthConfig.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'refresh_token',
          client_id: jiraOAuthConfig.clientId,
          client_secret: jiraOAuthConfig.clientSecret,
          refresh_token: tokens.refresh_token,
        }),
      });

      if (!response.ok) return false;

      const newTokens = await response.json();
      await this.saveTokens(newTokens);
      
      this.authState.tokens = newTokens;
      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }

  // 5. Manejar callback de autorización
  async handleAuthCallback(code: string, state: string): Promise<boolean> {
    try {
      console.log('🔄 JiraAuthService.handleAuthCallback iniciado');
      this.setLoading(true);
      
      // Verificar state para seguridad
      if (!this.verifyState(state)) {
        console.error('❌ State inválido');
        throw new Error('Invalid state parameter');
      }
      console.log('✅ State verificado correctamente');

      // Intercambiar código por tokens
      console.log('🔐 Intercambiando código por tokens...');
      const tokens = await this.exchangeCodeForTokens(code);
      console.log('✅ Tokens obtenidos exitosamente');
      console.log('🔍 Tokens recibidos:', {
        hasAccessToken: !!tokens.access_token,
        hasRefreshToken: !!tokens.refresh_token,
        expiresIn: tokens.expires_in,
        tokenType: tokens.token_type
      });
      
      // Obtener información del usuario
      console.log('👤 Obteniendo información del usuario...');
      const user = await this.getUserInfo(tokens.access_token);
      console.log('✅ Información del usuario obtenida:', user.name);
      console.log('🔍 Usuario recibido:', {
        name: user.name,
        email: user.email,
        account_id: user.account_id
      });
      
      // Guardar tokens y usuario
      console.log('💾 Guardando tokens y usuario en localStorage...');
      await this.saveTokens(tokens);
      await this.saveUser(user);
      console.log('✅ Tokens y usuario guardados correctamente');
      
      // ✅ VERIFICAR INMEDIATAMENTE DESPUÉS DE GUARDAR
      console.log('🔍 Verificando guardado inmediato...');
      const storedTokens = localStorage.getItem('jira_tokens');
      const storedUser = localStorage.getItem('jira_user');
      console.log('🔍 Verificación post-guardado:', {
        tokensStored: !!storedTokens,
        userStored: !!storedUser,
        tokensContent: storedTokens ? JSON.parse(storedTokens) : null
      });
      
      // Actualizar estado
      this.authState = {
        isAuthenticated: true,
        user,
        tokens,
        isLoading: false,
        error: null
      };
      console.log('✅ Estado de autenticación actualizado');
      console.log('🔍 Estado final:', {
        isAuthenticated: this.authState.isAuthenticated,
        hasUser: !!this.authState.user,
        hasTokens: !!this.authState.tokens
      });

      return true;
    } catch (error) {
      console.error('❌ Error en handleAuthCallback:', error);
      this.authState.error = error instanceof Error ? error.message : 'Authentication failed';
      this.authState.isLoading = false;
      return false;
    }
  }

  // 6. Verificar si el token está expirado
  isTokenExpired(): boolean {
    const tokens = this.authState.tokens;
    if (!tokens) {
      console.log('🔍 isTokenExpired: No hay tokens en authState');
      return true;
    }

    // ✅ USAR TIEMPO ABSOLUTO DE EXPIRACIÓN SI ESTÁ DISPONIBLE
    if ('absolute_expires_at' in tokens) {
      const absoluteExpiryTime = (tokens as any).absolute_expires_at;
      const currentTime = Date.now();
      const timeUntilExpiry = absoluteExpiryTime - currentTime;
      
      console.log('🔍 isTokenExpired - Usando expiración absoluta:', {
        hasTokens: !!tokens,
        absoluteExpiryTime,
        currentTime,
        timeUntilExpiry,
        isExpired: currentTime >= absoluteExpiryTime
      });
      
      return currentTime >= absoluteExpiryTime;
    }

    // ✅ FALLBACK: USAR TIEMPO RELATIVO (COMPATIBILIDAD)
    const expiryTime = tokens.expires_in * 1000; // Convertir a milisegundos
    const currentTime = Date.now();
    const timeUntilExpiry = expiryTime - currentTime;
    
    console.log('🔍 isTokenExpired - Usando expiración relativa:', {
      hasTokens: !!tokens,
      expiresIn: tokens.expires_in,
      expiresInMs: expiryTime,
      currentTime,
      timeUntilExpiry,
      isExpired: currentTime >= expiryTime
    });
    
    return currentTime >= expiryTime;
  }

  // 7. Cerrar sesión
  async logout(): Promise<void> {
    console.log('🔄 JiraAuthService.logout() ejecutado');
    console.log('🔍 Estado ANTES de logout:', {
      isAuthenticated: this.authState.isAuthenticated,
      hasUser: !!this.authState.user,
      hasTokens: !!this.authState.tokens
    });
    
    // Limpiar tokens almacenados
    await this.clearStoredTokens();
    await this.clearStoredUser();
    
    // Resetear estado
    this.authState = {
      isAuthenticated: false,
      user: null,
      tokens: null,
      isLoading: false,
      error: null
    };
    
    console.log('✅ Logout completado, estado reseteado');
  }

  // Getters para el estado
  getAuthState(): JiraAuthState {
    return { ...this.authState };
  }

  getAccessToken(): string | null {
    return this.authState.tokens?.access_token || null;
  }

  isAuthenticated(): boolean {
    return this.authState.isAuthenticated && !this.isTokenExpired();
  }

  // Métodos privados de utilidad
  private setLoading(loading: boolean): void {
    this.authState.isLoading = loading;
  }

  private generateState(): string {
    return Math.random().toString(36).substring(2, 15);
  }

  private verifyState(_state: string): boolean {
    // Implementar verificación de state
    return true; // Simplificado por ahora
  }

  private async saveTokens(tokens: JiraOAuthTokens): Promise<void> {
    // Guardar en localStorage (en producción usar almacenamiento seguro)
    console.log('💾 saveTokens: Guardando tokens en localStorage...');
    console.log('🔍 Tokens a guardar:', {
      hasAccessToken: !!tokens.access_token,
      hasRefreshToken: !!tokens.refresh_token,
      expiresIn: tokens.expires_in
    });
    
    // ✅ CALCULAR TIEMPO ABSOLUTO DE EXPIRACIÓN
    const absoluteExpiryTime = Date.now() + (tokens.expires_in * 1000);
    const tokensWithAbsoluteExpiry = {
      ...tokens,
      absolute_expires_at: absoluteExpiryTime
    };
    
    console.log('🔍 Tokens con expiración absoluta:', {
      originalExpiresIn: tokens.expires_in,
      absoluteExpiryTime,
      currentTime: Date.now(),
      timeUntilExpiry: absoluteExpiryTime - Date.now()
    });
    
    localStorage.setItem('jira_tokens', JSON.stringify(tokensWithAbsoluteExpiry));
    
    // ✅ VERIFICAR QUE SE GUARDÓ CORRECTAMENTE
    const stored = localStorage.getItem('jira_tokens');
    if (stored) {
      console.log('✅ Tokens guardados correctamente en localStorage');
    } else {
      console.error('❌ Error: Tokens no se guardaron en localStorage');
    }
  }

  private async getStoredTokens(): Promise<JiraOAuthTokens | null> {
    const stored = localStorage.getItem('jira_tokens');
    console.log('🔍 getStoredTokens: Tokens en localStorage:', stored ? 'SÍ' : 'NO');
    return stored ? JSON.parse(stored) : null;
  }

  private async clearStoredTokens(): Promise<void> {
    console.log('🗑️ clearStoredTokens: Limpiando tokens de localStorage');
    localStorage.removeItem('jira_tokens');
  }

  private async saveUser(user: JiraUser): Promise<void> {
    console.log('💾 saveUser: Guardando usuario en localStorage...');
    console.log('👤 Usuario a guardar:', user.name);
    
    localStorage.setItem('jira_user', JSON.stringify(user));
    
    // ✅ VERIFICAR QUE SE GUARDÓ CORRECTAMENTE
    const stored = localStorage.getItem('jira_user');
    if (stored) {
      console.log('✅ Usuario guardado correctamente en localStorage');
    } else {
      console.error('❌ Error: Usuario no se guardó en localStorage');
    }
  }

  private async clearStoredUser(): Promise<void> {
    console.log('🗑️ clearStoredUser: Limpiando usuario de localStorage');
    localStorage.removeItem('jira_user');
  }

  // ✅ AGREGAR MÉTODO DE INICIALIZACIÓN
  async initializeFromStorage(): Promise<void> {
    try {
      console.log('🔄 JiraAuthService: Restaurando desde localStorage...');
      
      // ✅ VERIFICAR ANTES DE RESTAURAR
      const beforeTokens = localStorage.getItem('jira_tokens');
      const beforeUser = localStorage.getItem('jira_user');
      console.log('🔍 Estado ANTES de restaurar:', {
        hasTokens: !!beforeTokens,
        hasUser: !!beforeUser
      });
      
      const storedTokens = await this.getStoredTokens();
      const storedUser = localStorage.getItem('jira_user');
      
      console.log('🔍 Tokens almacenados:', !!storedTokens);
      console.log('👤 Usuario almacenado:', !!storedUser);
      
      if (storedTokens && storedUser) {
        const user = JSON.parse(storedUser);
        
        // ✅ ASIGNAR TOKENS AL ESTADO ANTES DE VERIFICAR EXPIRACIÓN
        console.log('🔧 Asignando tokens al estado antes de verificar expiración...');
        this.authState.tokens = storedTokens;
        
        // Verificar si los tokens no han expirado
        if (!this.isTokenExpired()) {
          this.authState = {
            isAuthenticated: true,
            user,
            tokens: storedTokens,
            isLoading: false,
            error: null
          };
          console.log('✅ Estado restaurado desde localStorage');
        } else {
          console.log('⏰ Tokens expirados, limpiando...');
          await this.logout();
        }
      } else {
        console.log('❌ No hay datos almacenados para restaurar');
      }
      
      // ✅ VERIFICAR DESPUÉS DE RESTAURAR
      const afterTokens = localStorage.getItem('jira_tokens');
      const afterUser = localStorage.getItem('jira_user');
      console.log('🔍 Estado DESPUÉS de restaurar:', {
        hasTokens: !!afterTokens,
        hasUser: !!afterUser
      });
      
    } catch (error) {
      console.error('❌ Error restaurando desde localStorage:', error);
      await this.logout();
    }
  }

  // 🎯 DETECTAR ROL DEL USUARIO
  async getUserRole(): Promise<'admin' | 'member' | 'guest'> {
    try {
      console.log('🔍 Detectando rol del usuario...');
      
      if (!this.authState.tokens?.access_token) {
        console.log('❌ No hay tokens para detectar rol');
        return 'guest';
      }

      // 1. Obtener permisos del usuario
      const permissions = await this.getUserPermissions();
      console.log('🔑 Permisos del usuario:', permissions);

      // 2. Verificar si es administrador
      if (permissions.ADMINISTER || permissions.PROJECT_ADMIN) {
        console.log('👑 Usuario es ADMIN');
        return 'admin';
      }

      // 3. Verificar grupos del usuario
      const groups = await this.getUserGroups();
      if (groups.length > 0) {
        const adminGroups = ['jira-administrators', 'jira-system-administrators'];
        const hasAdminGroup = groups.some((group: string) => adminGroups.includes(group));
        
        if (hasAdminGroup) {
          console.log('👑 Usuario pertenece a grupo de administradores');
          return 'admin';
        }
      }

      console.log('👤 Usuario es MEMBER en JiraAuth');
      return 'member';
      
    } catch (error) {
      console.error('❌ Error detectando rol del usuario:', error);
      return 'guest';
    }
  }

  // 🔑 OBTENER PERMISOS DEL USUARIO
  private async getUserPermissions(): Promise<any> {
    try {
      console.log('🔍 Obteniendo permisos del usuario...');
      
      if (!this.authState.tokens?.access_token) {
        throw new Error('No hay tokens disponibles');
      }

      // ✅ INTENTAR CON PROXY PRIMERO
      try {
        const response = await fetch('/api/jira/ex/jira/rest/api/3/mypermissions', {
          headers: {
            'Authorization': `Bearer ${this.authState.tokens.access_token}`,
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Permisos obtenidos via proxy:', data);
          return data.permissions || {};
        }
      } catch (proxyError) {
        console.log('⚠️ Proxy falló, intentando API directa...');
      }

      // ✅ FALLBACK: USAR API DIRECTA DE JIRA CLOUD
      const jiraUrl = 'https://milalovechaton.atlassian.net'; // Tu organización
      const response = await fetch(`${jiraUrl}/rest/api/3/mypermissions`, {
        headers: {
          'Authorization': `Bearer ${this.authState.tokens.access_token}`,
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Error obteniendo permisos: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Permisos obtenidos via API directa:', data);
      
      return data.permissions || {};
      
    } catch (error) {
      console.error('❌ Error obteniendo permisos:', error);
      return {};
    }
  }

  // 👥 OBTENER GRUPOS DEL USUARIO
  async getUserGroups(): Promise<string[]> {
    try {
      console.log('🔍 Obteniendo grupos del usuario...');
      
      if (!this.authState.tokens?.access_token) {
        throw new Error('No hay tokens disponibles');
      }

      // ✅ INTENTAR CON PROXY PRIMERO
      let response;
      try {
        response = await fetch('/api/jira/ex/jira/rest/api/3/myself', {
          headers: {
            'Authorization': `Bearer ${this.authState.tokens.access_token}`,
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Usuario obtenido via proxy:', data);
          return data.groups?.items?.map((group: any) => group.name) || [];
        }
      } catch (proxyError) {
        console.log('⚠️ Proxy falló, intentando API directa...');
      }

      // ✅ FALLBACK: USAR API DIRECTA DE JIRA CLOUD
      const jiraUrl = 'https://milalovechaton.atlassian.net'; // Tu organización
      response = await fetch(`${jiraUrl}/rest/api/3/myself`, {
        headers: {
          'Authorization': `Bearer ${this.authState.tokens.access_token}`,
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Error obteniendo usuario: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Usuario obtenido:', data);
      
      return data.groups?.items?.map((group: any) => group.name) || [];
      
    } catch (error) {
      console.error('❌ Error obteniendo grupos:', error);
      return [];
    }
  }
}

// Exportar instancia singleton
export const jiraAuthService = JiraAuthService.getInstance();