import Dexie, { Table } from 'dexie';
import { Project, Scene, Task, Team, User, Comment } from '@/domain/entities';

export class PMStudioDatabase extends Dexie {
  // Tablas principales
  projects!: Table<Project>;
  scenes!: Table<Scene>;
  tasks!: Table<Task>;
  teams!: Table<Team>;
  users!: Table<User>;
  comments!: Table<Comment>;

  // Tablas de sincronización
  syncQueue!: Table<SyncItem>;
  syncLogs!: Table<SyncLog>;

  constructor() {
    super('PMStudioDatabase');
    
    this.version(1).stores({
      // Tablas principales
      projects: '++id, name, startDate, endDate, teamId, jiraProjectId, createdAt, updatedAt',
      scenes: '++id, projectId, name, order, jiraEpicId, createdAt, updatedAt',
      tasks: '++id, sceneId, name, type, assigneeId, status, priority, dueDate, jiraTaskId, createdAt, updatedAt',
      teams: '++id, name, description, jiraGroupId, createdAt, updatedAt',
      users: '++id, email, name, role, teamId, jiraUserId, createdAt, updatedAt',
      comments: '++id, taskId, userId, content, createdAt, updatedAt',
      
      // Tablas de sincronización
      syncQueue: '++id, entityType, entityId, action, priority, createdAt, retryCount',
      syncLogs: '++id, entityType, entityId, action, status, message, createdAt'
    });

    // Hooks para auditoría
    this.projects.hook('creating', (_primKey, obj) => {
      obj.createdAt = new Date();
      obj.updatedAt = new Date();
    });

    this.projects.hook('updating', (modifications: any) => {
      modifications.updatedAt = new Date();
    });

    // Aplicar hooks a todas las tablas
    this.applyHooksToTable(this.scenes);
    this.applyHooksToTable(this.tasks);
    this.applyHooksToTable(this.teams);
    this.applyHooksToTable(this.users);
    this.applyHooksToTable(this.comments);
  }

  private applyHooksToTable<T>(table: Table<T>) {
    table.hook('creating', (_primKey, obj: any) => {
      obj.createdAt = new Date();
      obj.updatedAt = new Date();
    });

    table.hook('updating', (modifications: any) => {
      modifications.updatedAt = new Date();
    });
  }

  // Métodos de utilidad
  async clearAllData(): Promise<void> {
    await this.transaction('rw', this.tables, async () => {
      await Promise.all(this.tables.map(table => table.clear()));
    });
  }

  async exportData(): Promise<any> {
    const data: any = {};
    for (const table of this.tables) {
      data[table.name] = await table.toArray();
    }
    return data;
  }

  async importData(data: any): Promise<void> {
    await this.transaction('rw', this.tables, async () => {
      for (const [tableName, records] of Object.entries(data)) {
        const table = (this as any)[tableName];
        if (table && table.clear && table.bulkAdd) {
          await table.clear();
          await table.bulkAdd(records);
        }
      }
    });
  }
}

// Instancia global de la base de datos
export const db = new PMStudioDatabase();

// Tipos para sincronización
export interface SyncItem {
  id?: number;
  entityType: 'project' | 'scene' | 'task' | 'team' | 'user' | 'comment';
  entityId: string;
  action: 'create' | 'update' | 'delete';
  priority: 'high' | 'medium' | 'low';
  createdAt: Date;
  retryCount: number;
  data?: any;
}

export interface SyncLog {
  id?: number;
  entityType: string;
  entityId: string;
  action: string;
  status: 'success' | 'error' | 'pending';
  message: string;
  createdAt: Date;
  errorDetails?: string;
}