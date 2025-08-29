export const databaseConfig = {
    // Configuración de la base de datos
    name: 'PMStudioDatabase',
    version: 1,
    
    // Configuración de sincronización
    sync: {
      // Intervalo de sincronización automática (en minutos)
      autoSyncInterval: 5,
      
      // Número máximo de reintentos
      maxRetryCount: 3,
      
      // Tiempo de espera entre reintentos (en segundos)
      retryDelay: 30,
      
      // Tamaño máximo de la cola de sincronización
      maxQueueSize: 1000,
      
      // Tiempo de vida de los logs de sincronización (en días)
      logRetentionDays: 30
    },
    
    // Configuración de caché
    cache: {
      // Tiempo de vida del caché (en minutos)
      ttl: 15,
      
      // Tamaño máximo del caché
      maxSize: 100
    },
    
    // Configuración de migraciones
    migrations: {
      // Habilitar migraciones automáticas
      autoMigrate: true,
      
      // Crear respaldos antes de migrar
      backupBeforeMigrate: true
    }
  };