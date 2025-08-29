# Servicio de Autenticación OAuth 2.0 con Jira

## 🔐 **OAuth 2.0 - Autenticación Recomendada para Producción**

### **¿Cómo funciona?**
- Usuario autoriza tu app en Jira
- Jira devuelve tokens de acceso
- Tu app usa tokens para requests
- No se comparten contraseñas

## 🔄 **Flujo OAuth 2.0 Completo**

```
1. 🔐 Usuario hace click en "Conectar con Jira"
2. 🌐 Redirige a Jira para autorización
3. ✅ Usuario autoriza tu app
4. 🔑 Jira devuelve authorization code
5. 🔄 Tu app intercambia code por access token
6. 🎯 Usa access token para requests
```

## 🏗️ **Arquitectura OAuth 2.0**

### **Opción OAuth 2.0 (Solo Producción)**
```
🔐 Login en tu App
    ↓
🌐 Redirige a Jira OAuth
    ↓
✅ Usuario autoriza
    ↓
🔑 Tu app recibe tokens
    ↓
💾 Guarda tokens encriptados
    ↓
🔄 Usa tokens para requests
```

## 🔧 **Implementación Paso a Paso**

### **Paso 1: Configurar en Jira**
1. **Crear app** en [Atlassian Developer Console](https://developer.atlassian.com/console/)
2. **Obtener Client ID** y Client Secret
3. **Configurar redirect URI** de tu app
4. **Definir scopes** (permisos) necesarios

### **Paso 2: Implementar en tu App**
```javascript
class JiraAuthService {
  constructor() {
    this.clientId = 'tu_client_id';
    this.clientSecret = 'tu_client_secret';
    this.redirectUri = 'https://tuapp.com/auth/callback';
  }

  // Iniciar flujo OAuth
  async initiateAuth() {
    const state = this.generateState();
    const authUrl = this.buildAuthUrl(state);
    return { authUrl, state };
  }

  // Intercambiar code por token
  async exchangeCodeForToken(code) {
    const response = await fetch('https://auth.atlassian.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grant_type: 'authorization_code',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code: code,
        redirect_uri: this.redirectUri
      })
    });
    
    return await response.json();
  }

  // Hacer request autenticado
  async makeAuthenticatedRequest(url, options = {}) {
    const token = await this.getStoredToken();
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers
    };

    return fetch(url, { ...options, headers });
  }
}
```

## 🌐 **URLs de OAuth de Atlassian**

### **Autorización:**
```
https://auth.atlassian.com/authorize
```

### **Token Exchange:**
```
https://auth.atlassian.com/oauth/token
```

### **Parámetros de Autorización:**
```
audience=api.atlassian.com
client_id=TU_CLIENT_ID
scope=read:jira-work
redirect_uri=TU_REDIRECT_URI
state=ESTADO_ALEATORIO
response_type=code
prompt=consent
```

## 🔑 **Tipos de Tokens**

### **Access Token:**
- **Duración**: 1 hora (por defecto)
- **Uso**: Para hacer requests a Jira
- **Almacenamiento**: Encriptado en tu DB

### **Refresh Token:**
- **Duración**: 30 días
- **Uso**: Para renovar access token
- **Almacenamiento**: Encriptado en tu DB

### **ID Token:**
- **Contenido**: Información del usuario
- **Uso**: Para identificar al usuario
- **Formato**: JWT

## 📋 **Scopes Necesarios para tu App**

### **Scopes Básicos:**
- `read:jira-work` - Leer proyectos y tareas
- `write:jira-work` - Crear/editar proyectos y tareas
- `read:jira-user` - Leer información de usuarios
- `manage:jira-project` - Gestionar proyectos

### **Scopes Avanzados:**
- `read:jira-work:jira` - Acceso completo a Jira Software
- `write:jira-work:jira` - Escritura completa en Jira Software

## 🔄 **Renovación de Tokens**

### **Flujo de Renovación:**
```javascript
async refreshAccessToken() {
  const refreshToken = await this.getStoredRefreshToken();
  
  const response = await fetch('https://auth.atlassian.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'refresh_token',
      client_id: this.clientId,
      client_secret: this.clientSecret,
      refresh_token: refreshToken
    })
  });
  
  const tokens = await response.json();
  await this.storeTokens(tokens);
  
  return tokens.access_token;
}
```

## 🗄️ **Almacenamiento Seguro de Tokens**

### **En Base de Datos:**
```sql
CREATE TABLE user_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### **Encriptación:**
```javascript
// Encriptar antes de guardar
const encryptedAccessToken = await encrypt(token.access_token, secretKey);
const encryptedRefreshToken = await encrypt(token.refresh_token, secretKey);

// Desencriptar al usar
const accessToken = await decrypt(encryptedAccessToken, secretKey);
```

## 🚀 **Implementación en Frontend**

### **Componente de Login:**
```javascript
const JiraLogin = () => {
  const handleJiraLogin = async () => {
    try {
      const { authUrl, state } = await authService.initiateAuth();
      // Guardar state en localStorage o sessionStorage
      localStorage.setItem('oauth_state', state);
      // Redirigir a Jira
      window.location.href = authUrl;
    } catch (error) {
      console.error('Error iniciando autenticación:', error);
    }
  };

  return (
    <button onClick={handleJiraLogin}>
      Conectar con Jira
    </button>
  );
};
```

### **Callback Handler:**
```javascript
const AuthCallback = () => {
  useEffect(() => {
    const handleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const state = urlParams.get('state');
      const savedState = localStorage.getItem('oauth_state');
      
      if (state !== savedState) {
        throw new Error('Estado OAuth inválido');
      }
      
      try {
        const tokens = await authService.exchangeCodeForToken(code);
        await authService.storeTokens(tokens);
        // Redirigir al dashboard
        navigate('/dashboard');
      } catch (error) {
        console.error('Error en callback:', error);
      }
    };
    
    handleCallback();
  }, []);
  
  return <div>Autenticando...</div>;
};
```

## ⚠️ **Consideraciones de Seguridad**

- **Nunca almacenes** tokens en texto plano
- **Usa HTTPS** para todas las comunicaciones
- **Valida tokens** antes de cada request
- **Implementa logout** que revoque acceso
- **Maneja errores** de autenticación
- **Valida state** para prevenir CSRF
- **Renueva tokens** antes de que expiren

## 🎯 **Ventajas de OAuth 2.0**

1. **Seguridad**: No se comparten contraseñas
2. **Profesional**: Estándar de la industria
3. **Escalable**: Funciona para múltiples usuarios
4. **Renovable**: Tokens se pueden renovar
5. **Granular**: Permisos específicos por scope
6. **Auditable**: Logs de autorización disponibles
