# Base de Datos Local vs Solo API de Jira

## 🗄️ **Opción 1: Solo API de Jira (Sin Base de Datos)**

### **✅ Ventajas:**
- **Más simple** de implementar
- **Datos siempre sincronizados** con Jira
- **Menos mantenimiento** de infraestructura
- **Sin duplicación** de datos

### **❌ Desventajas:**
- **Dependencia total** de la disponibilidad de Jira
- **Rate limits** pueden limitar funcionalidad
- **Sin cache local** (más lento)
- **Sin funcionalidades offline**

## 🗄️ **Opción 2: Base de Datos Local + Sincronización**

### **✅ Ventajas:**
- **Mejor rendimiento** (cache local)
- **Funcionalidad offline** parcial
- **Menos requests** a Jira
- **Datos personalizados** específicos de tu app
- **Mejor control** sobre la información

### **❌ Desventajas:**
- **Más complejo** de implementar
- **Sincronización** entre DB y Jira
- **Posibles inconsistencias** de datos
- **Más mantenimiento**

## 💡 **Recomendación para tu Proyecto**

### **Para empezar (MVP):**
- **Solo API de Jira** - más rápido de desarrollar
- **Webhooks** para sincronización en tiempo real
- **Cache en memoria** para sesiones activas

### **Para producción:**
- **Base de datos local** para:
  - Cache de proyectos y tareas
  - Datos de usuario de tu app
  - Configuraciones personalizadas
  - Historial de cambios
- **Sincronización inteligente** con Jira

## 🔧 **Estructura Híbrida Recomendada**

```
📱 Tu App
├── 🗄️ DB Local (IndexedDB + Dexie.js)
│   ├── Cache de proyectos Jira
│   ├── Usuarios de tu app
│   ├── Configuraciones
│   └── Historial de cambios
├── 🔄 Sincronización con Jira
│   ├── Webhooks para cambios
│   ├── Sync periódico
│   └── Resolución de conflictos
└── 🌐 API de Jira
    ├── Crear/editar proyectos
    ├── Gestionar tareas
    └── Gestión de equipos
```

## 🎯 **Mi Recomendación**

**Para tu MVP inicial:**
- Empieza **solo con la API de Jira**
- Implementa **webhooks** para sincronización
- Agrega **base de datos** cuando necesites:
  - Mejor rendimiento
  - Funcionalidades offline
  - Datos personalizados

## 🗄️ **Implementación de Base de Datos Local**

### **Tecnologías Recomendadas:**

#### **1. IndexedDB (Base de Datos Principal)**
- **¿Qué es?** Base de datos NoSQL nativa del navegador
- **Capacidad:** Hasta varios GB de datos
- **Offline:** Funciona perfectamente sin internet
- **Transacciones:** ACID compliance completo
- **Índices:** Búsquedas rápidas y eficientes

#### **2. Dexie.js (Wrapper para IndexedDB)**
- **¿Qué es?** Librería que simplifica IndexedDB
- **API:** Similar a SQL pero más simple
- **TypeScript:** Soporte completo y tipado
- **Migrations:** Control de versiones de esquema
- **Observables:** Sistema reactivo integrado

### **Ventajas de IndexedDB + Dexie.js:**
- ✅ **Nativa del navegador** - No dependencias externas
- ✅ **Gran capacidad** - Hasta varios GB
- ✅ **Offline completo** - Funciona sin internet
- ✅ **Transacciones** - ACID compliance
- ✅ **Índices** - Búsquedas rápidas
- ✅ **API simple** - Fácil de usar con Dexie.js
- ✅ **TypeScript** - Tipado completo
- ✅ **Migrations** - Control de versiones

## 🏗️ **Arquitectura de Base de Datos Local**

### **Estructura de Tablas:**
```typescript
// domain/entities/Project.ts
interface Project {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  teamId: string;
  jiraProjectId?: string;
  scenes: Scene[];
  createdAt: Date;
  updatedAt: Date;
}

// domain/entities/Scene.ts
interface Scene {
  id: string;
  projectId: string;
  name: string;
  order: number;
  tasks: Task[];
  createdAt: Date;
}

// domain/entities/Task.ts
interface Task {
  id: string;
  sceneId: string;
  name: string;
  type: 'ambiente' | 'objeto' | 'simulacion' | 'secuencia';
  assigneeId?: string;
  status: 'pending' | 'in_progress' | 'completed';
  dueDate?: Date;
  jiraTaskId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// domain/entities/User.ts
interface User {
  id: string;
  email: string;
  name: string;
  role: 'productor' | 'realizador';
  teamId?: string;
  jiraUserId?: string;
  createdAt: Date;
}

// domain/entities/Team.ts
interface Team {
  id: string;
  name: string;
  description: string;
  members: User[];
  createdAt: Date;
}
```

## 🔧 **Implementación con Dexie.js**

### **Configuración de la Base de Datos:**
```typescript
// data/database/Database.ts
import Dexie, { Table } from 'dexie';

export class PMStudioDatabase extends Dexie {
  projects!: Table<Project>;
  scenes!: Table<Scene>;
  tasks!: Table<Task>;
  users!: Table<User>;
  teams!: Table<Team>;
  syncLog!: Table<SyncLog>;

  constructor() {
    super('PMStudioDB');
    
    this.version(1).stores({
      projects: 'id, name, teamId, jiraProjectId, createdAt',
      scenes: 'id, projectId, order, createdAt',
      tasks: 'id, sceneId, assigneeId, status, jiraTaskId, dueDate',
      users: 'id, email, teamId, jiraUserId',
      teams: 'id, name, createdAt',
      syncLog: 'id, entityType, entityId, lastSync, status'
    });

    // Índices para búsquedas rápidas
    this.version(2).stores({
      projects: 'id, name, teamId, jiraProjectId, createdAt, *tags',
      tasks: 'id, sceneId, assigneeId, status, jiraTaskId, dueDate, *labels'
    });
  }
}

export const db = new PMStudioDatabase();
```

### **Repositorio Local:**
```typescript
// data/repositories/LocalProjectRepository.ts
export class LocalProjectRepository implements ProjectRepository {
  async create(projectData: CreateProjectDTO): Promise<Project> {
    const project: Project = {
      id: generateId(),
      ...projectData,
      scenes: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.projects.add(project);
    return project;
  }

  async getAll(): Promise<Project[]> {
    return await db.projects
      .orderBy('createdAt')
      .reverse()
      .toArray();
  }

  async getById(id: string): Promise<Project | null> {
    const project = await db.projects.get(id);
    if (!project) return null;

    // Cargar escenas y tareas relacionadas
    const scenes = await db.scenes
      .where('projectId')
      .equals(id)
      .orderBy('order')
      .toArray();

    const tasks = await db.tasks
      .where('sceneId')
      .anyOf(scenes.map(s => s.id))
      .toArray();

    return {
      ...project,
      scenes: scenes.map(scene => ({
        ...scene,
        tasks: tasks.filter(task => task.sceneId === scene.id)
      }))
    };
  }

  async update(id: string, updates: Partial<Project>): Promise<Project> {
    const project = await this.getById(id);
    if (!project) throw new Error('Project not found');

    const updatedProject = {
      ...project,
      ...updates,
      updatedAt: new Date()
    };

    await db.projects.update(id, updatedProject);
    return updatedProject;
  }

  async delete(id: string): Promise<void> {
    // Eliminar en cascada
    await db.transaction('rw', [db.projects, db.scenes, db.tasks], async () => {
      const scenes = await db.scenes.where('projectId').equals(id).toArray();
      const sceneIds = scenes.map(s => s.id);
      
      await db.tasks.where('sceneId').anyOf(sceneIds).delete();
      await db.scenes.where('projectId').equals(id).delete();
      await db.projects.delete(id);
    });
  }

  // Búsquedas avanzadas
  async searchByTeam(teamId: string): Promise<Project[]> {
    return await db.projects
      .where('teamId')
      .equals(teamId)
      .orderBy('createdAt')
      .reverse()
      .toArray();
  }

  async searchByDateRange(startDate: Date, endDate: Date): Promise<Project[]> {
    return await db.projects
      .where('startDate')
      .between(startDate, endDate)
      .toArray();
  }
}
```

## 🔄 **Sincronización con Jira**

### **Sistema de Sincronización:**
```typescript
// data/services/SyncService.ts
export class SyncService {
  async syncProjectWithJira(projectId: string): Promise<void> {
    const project = await db.projects.get(projectId);
    if (!project) return;

    try {
      // Sincronizar con Jira
      const jiraProject = await this.jiraRepository.getProject(project.jiraProjectId);
      
      // Actualizar estado local
      await db.projects.update(projectId, {
        lastSync: new Date(),
        syncStatus: 'synced'
      });

      // Registrar en log de sincronización
      await db.syncLog.add({
        id: generateId(),
        entityType: 'project',
        entityId: projectId,
        lastSync: new Date(),
        status: 'success'
      });

    } catch (error) {
      // Registrar error de sincronización
      await db.syncLog.add({
        id: generateId(),
        entityType: 'project',
        entityId: projectId,
        lastSync: new Date(),
        status: 'error',
        errorMessage: error.message
      });
    }
  }

  async syncAllProjects(): Promise<void> {
    const projects = await db.projects.toArray();
    
    for (const project of projects) {
      if (project.jiraProjectId) {
        await this.syncProjectWithJira(project.id);
      }
    }
  }
}
```

## 📱 **Integración con PWA**

### **Service Worker para Cache:**
```typescript
// public/sw.js
importScripts('https://storage.googleapis.com/workbox-cdn/releases/6.4.1/workbox-sw.js');

workbox.routing.registerRoute(
  ({ request }) => request.destination === 'image',
  new workbox.strategies.CacheFirst({
    cacheName: 'images',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 60,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 días
      }),
    ],
  })
);

// Cache de datos de la base de datos local
workbox.routing.registerRoute(
  ({ url }) => url.pathname.startsWith('/api/local/'),
  new workbox.strategies.NetworkFirst({
    cacheName: 'local-data',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 24 * 60 * 60, // 24 horas
      }),
    ],
  })
);
```

## 🎯 **Ventajas de esta Implementación**

### **1. Offline Completo:**
- ✅ Funciona sin internet
- ✅ Datos siempre disponibles
- ✅ Sincronización automática cuando hay conexión

### **2. Performance:**
- ✅ Búsquedas instantáneas
- ✅ No hay latencia de red
- ✅ Cache inteligente

### **3. Experiencia de Usuario:**
- ✅ App siempre responsiva
- ✅ Datos sincronizados
- ✅ Funcionalidad offline

### **4. Escalabilidad:**
- ✅ Maneja grandes cantidades de datos
- ✅ Índices para búsquedas rápidas
- ✅ Transacciones seguras

## 💡 **Recomendación Final Actualizada**

**Para tu app de gestión audiovisual:**

1. **IndexedDB + Dexie.js** - Base de datos principal
2. **Cache inteligente** - Para archivos y datos
3. **Sincronización bidireccional** - Con Jira
4. **Offline first** - Funciona sin internet

**Esto te dará:**
- ⚡ **App súper rápida** (datos locales)
- 📱 **Experiencia offline** completa
- 🔄 **Sincronización automática** con Jira
- 💾 **Almacenamiento robusto** de proyectos
