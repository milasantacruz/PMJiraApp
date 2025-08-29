import { BaseRepository } from './BaseRepository';
import { Project } from '@domain/entities';

export class ProjectRepository extends BaseRepository<Project> {
  protected getEntityType(): 'project' {
    return 'project';
  }

  // Métodos específicos para proyectos
  async findActiveProjects(): Promise<Project[]> {
    return this.table
      .where('status')
      .anyOf(['planning', 'active'])
      .toArray();
  }

  async findProjectsByTeam(teamId: string): Promise<Project[]> {
    return this.findByField('teamId', teamId);
  }

  async findProjectsByDateRange(startDate: Date, endDate: Date): Promise<Project[]> {
    return this.table
      .where('startDate')
      .belowOrEqual(endDate)
      .and((project: Project) => project.endDate >= startDate)
      .toArray();
  }

  async findProjectsByStatus(status: Project['status']): Promise<Project[]> {
    return this.findByField('status', status);
  }

  async findProjectByJiraId(jiraProjectId: string): Promise<Project | undefined> {
    const projects = await this.findByField('jiraProjectId', jiraProjectId);
    return projects[0];
  }

  // Métodos de gestión de proyectos
  async createProject(projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
    const project = await this.create(projectData);
    
    // Marcar para sincronización con Jira
    await this.markForSync(project.id!.toString(), 'create', 'high');
    
    return project;
  }

  async updateProjectStatus(id: number, status: Project['status']): Promise<Project | undefined> {
    const project = await this.update(id, { status });
    
    if (project) {
      await this.markForSync(project.id!.toString(), 'update', 'medium');
    }
    
    return project;
  }

  async archiveProject(id: number): Promise<boolean> {
    const project = await this.update(id, { status: 'completed' });
    
    if (project) {
      await this.markForSync(project.id!.toString(), 'update', 'low');
      return true;
    }
    
    return false;
  }
}