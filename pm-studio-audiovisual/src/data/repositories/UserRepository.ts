import { BaseRepository } from './BaseRepository';
import { Task, User } from '@domain/entities';

export class UserRepository extends BaseRepository<User> {
  protected getEntityType(): 'user' {
    return 'user';
  }

  // Métodos específicos para usuarios
  async findUserByEmail(email: string): Promise<User | undefined> {
    const users = await this.findByField('email', email);
    return users[0];
  }

  async findUserByJiraId(jiraUserId: string): Promise<User | undefined> {
    const users = await this.findByField('jiraUserId', jiraUserId);
    return users[0];
  }

  async findUsersByRole(role: User['role']): Promise<User[]> {
    return this.table
      .where('role')
      .equals(role)
      .and((user: User) => user.isActive)
      .toArray();
  }

  async findUsersByTeam(teamId: string): Promise<User[]> {
    return this.table
      .where('teamId')
      .equals(teamId)
      .and((user: User) => user.isActive)
      .toArray();
  }

  async findActiveUsers(): Promise<User[]> {
    return this.table
      .where('isActive')
      .equals(true)
      .toArray();
  }

  async findUsersWithoutTeam(): Promise<User[]> {
    return this.table
      .where('teamId')
      .equals(undefined)
      .and((user: User) => user.isActive)
      .toArray();
  }

  // Métodos de gestión de usuarios
  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const user = await this.create(userData);
    
    // Marcar para sincronización con Jira
    await this.markForSync(user.id!.toString(), 'create', 'high');
    
    return user;
  }

  async updateUserRole(userId: string, role: User['role']): Promise<User | undefined> {
    const user = await this.update(Number(userId), { role });
    
    if (user) {
      await this.markForSync(userId, 'update', 'medium');
    }
    
    return user;
  }

  async assignUserToTeam(userId: string, teamId: string): Promise<User | undefined> {
    const user = await this.update(Number(userId), { teamId });
    
    if (user) {
      await this.markForSync(userId, 'update', 'medium');
    }
    
    return user;
  }

  async removeUserFromTeam(userId: string): Promise<User | undefined> {
    const user = await this.update(Number(userId), { teamId: undefined });
    
    if (user) {
      await this.markForSync(userId, 'update', 'medium');
    }
    
    return user;
  }

  async deactivateUser(userId: string): Promise<User | undefined> {
    const user = await this.update(Number(userId), { isActive: false });
    
    if (user) {
      await this.markForSync(userId, 'update', 'low');
    }
    
    return user;
  }

  async reactivateUser(userId: string): Promise<User | undefined> {
    const user = await this.update(Number(userId), { isActive: true });
    
    if (user) {
      await this.markForSync(userId, 'update', 'medium');
    }
    
    return user;
  }

  async getUserWorkload(userId: string): Promise<{
    assignedTasks: number;
    completedTasks: number;
    overdueTasks: number;
    totalProjects: number;
  }> {
    const db = (this.table as any).db;
    
    const [assignedTasks, completedTasks, overdueTasks, totalProjects] = await Promise.all([
      db.tasks.where('assigneeId').equals(userId).and((task: Task) => task.status !== 'completed').count(),
      db.tasks.where('assigneeId').equals(userId).and((task: Task) => task.status === 'completed').count(),
      db.tasks.where('assigneeId').equals(userId).and((task: Task) => {
        const now = new Date();
        return task.dueDate && task.dueDate < now && task.status !== 'completed';
      }).count(),
      db.projects.where('teamId').equals((await this.findById(Number(userId)))?.teamId).count()
    ]);
    
    return {
      assignedTasks,
      completedTasks,
      overdueTasks,
      totalProjects
    };
  }
}