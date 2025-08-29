// Entidades principales del dominio
export interface Project {
    id?: number;
    name: string;
    description?: string;
    startDate: Date;
    endDate: Date;
    teamId: string;
    jiraProjectId?: string;
    status: 'planning' | 'active' | 'completed' | 'cancelled';
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface Scene {
    id?: number;
    projectId: string;
    name: string;
    description?: string;
    order: number;
    jiraEpicId?: string;
    status: 'pending' | 'in-progress' | 'completed';
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface Task {
    id?: number;
    sceneId: string;
    name: string;
    description?: string;
    type: 'environment' | 'object' | 'simulation' | 'sequence';
    assigneeId?: string;
    status: 'todo' | 'in-progress' | 'review' | 'completed';
    priority: 'low' | 'medium' | 'high' | 'critical';
    dueDate?: Date;
    jiraTaskId?: string;
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface Team {
    id?: number;
    name: string;
    description?: string;
    jiraGroupId?: string;
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface User {
    id?: number;
    email: string;
    name: string;
    role: 'producer' | 'realizador';
    teamId?: string;
    jiraUserId?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface Comment {
    id?: number;
    taskId: string;
    userId: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
  }