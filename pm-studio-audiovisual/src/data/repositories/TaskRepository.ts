import { BaseRepository } from './BaseRepository';
import { Task } from '@domain/entities';

export class TaskRepository extends BaseRepository<Task> {
  protected getEntityType(): 'task' {
    return 'task';
  }

  // Métodos específicos para tareas
  async findTasksByScene(sceneId: string): Promise<Task[]> {
    return this.table
      .where('sceneId')
      .equals(sceneId)
      .orderBy('type')
      .toArray();
  }

  async findTasksByAssignee(assigneeId: string): Promise<Task[]> {
    return this.table
      .where('assigneeId')
      .equals(assigneeId)
      .orderBy('dueDate')
      .toArray();
  }

  async findTasksByStatus(status: Task['status']): Promise<Task[]> {
    return this.findByField('status', status);
  }

  async findTasksByType(type: Task['type']): Promise<Task[]> {
    return this.findByField('type', type);
  }

  async findTasksByPriority(priority: Task['priority']): Promise<Task[]> {
    return this.findByField('priority', priority);
  }

  async findOverdueTasks(): Promise<Task[]> {
    const now = new Date();
    return this.table
      .where('dueDate')
      .below(now)
      .and((task: Task) => task.status !== 'completed')
      .toArray();
  }

  async findTasksByJiraId(jiraTaskId: string): Promise<Task | undefined> {
    const tasks = await this.findByField('jiraTaskId', jiraTaskId);
    return tasks[0];
  }

  // Métodos de gestión de tareas
  async createTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const task = await this.create(taskData);
    
    // Marcar para sincronización con Jira
    await this.markForSync(task.id!.toString(), 'create', 'high');
    
    return task;
  }

  async assignTask(taskId: number, assigneeId: string): Promise<Task | undefined> {
    const task = await this.update(taskId, { 
      assigneeId,
      status: 'todo' // Resetear estado al asignar
    });
    
    if (task) {
      await this.markForSync(task.id!.toString(), 'update', 'medium');
    }
    
    return task;
  }

  async updateTaskStatus(taskId: number, status: Task['status']): Promise<Task | undefined> {
    const task = await this.update(taskId, { status });
    
    if (task) {
      await this.markForSync(task.id!.toString(), 'update', 'medium');
    }
    
    return task;
  }

  async updateTaskProgress(taskId: number, updates: Partial<Task>): Promise<Task | undefined> {
    const task = await this.update(taskId, updates);
    
    if (task) {
      await this.markForSync(task.id!.toString(), 'update', 'medium');
    }
    
    return task;
  }

  async findTasksByProject(projectId: string): Promise<Task[]> {
    // Necesitamos hacer join con la tabla de escenas
    const db = (this.table as any).db;
    const scenes = await db.scenes.where('projectId').equals(projectId).toArray();
    const sceneIds = scenes.map((s: any) => s.id);
    
    return this.table
      .where('sceneId')
      .anyOf(sceneIds)
      .toArray();
  }

  async getTaskStatistics(projectId?: string): Promise<{
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
    overdue: number;
  }> {
    let tasks: Task[];
    
    if (projectId) {
      tasks = await this.findTasksByProject(projectId);
    } else {
      tasks = await this.findAll();
    }

    const now = new Date();
    
    return {
      total: tasks.length,
      completed: tasks.filter(t => t.status === 'completed').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      pending: tasks.filter(t => t.status === 'todo').length,
      overdue: tasks.filter(t => t.dueDate && t.dueDate < now && t.status !== 'completed').length
    };
  }
}