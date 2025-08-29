import { BaseRepository } from './BaseRepository';
import { Project, Team, User } from '@domain/entities';

export class TeamRepository extends BaseRepository<Team> {
  protected getEntityType(): 'team' {
    return 'team';
  }

  // Métodos específicos para equipos
  async findTeamByJiraId(jiraGroupId: string): Promise<Team | undefined> {
    const teams = await this.findByField('jiraGroupId', jiraGroupId);
    return teams[0];
  }

  async findTeamsWithMembers(): Promise<(Team & { memberCount: number })[]> {
    const teams = await this.findAll();
    const db = (this.table as any).db;
    
    const teamsWithMembers = await Promise.all(
      teams.map(async (team) => {
        const memberCount = await db.users
          .where('teamId')
          .equals(team.id)
          .count();
        
        return { ...team, memberCount };
      })
    );
    
    return teamsWithMembers;
  }

  async findTeamMembers(teamId: string): Promise<User[]> {
    const db = (this.table as any).db;
    return db.users
      .where('teamId')
      .equals(teamId)
      .and((user: User) => user.isActive)
      .toArray();
  }

  async findActiveTeams(): Promise<Team[]> {
    const db = (this.table as any).db;
    const teams = await this.findAll();
    
    // Filtrar equipos que tienen al menos un miembro activo
    const activeTeams = await Promise.all(
      teams.map(async (team) => {
        const memberCount = await db.users
          .where('teamId')
          .equals(team.id)
          .and((user: User) => user.isActive)
          .count();
        
        return memberCount > 0 ? team : null;
      })
    );
    
    return activeTeams.filter(Boolean) as Team[];
  }

  // Métodos de gestión de equipos
  async createTeam(teamData: Omit<Team, 'id' | 'createdAt' | 'updatedAt'>): Promise<Team> {
    const team = await this.create(teamData);
    
    // Marcar para sincronización con Jira
    await this.markForSync(team.id!.toString(), 'create', 'high');
    
    return team;
  }

  async addMemberToTeam(teamId: string, userId: string): Promise<boolean> {
    const db = (this.table as any).db;
    const user = await db.users.get(userId);
    
    if (!user) return false;
    
    await db.users.update(userId, { teamId });
    
    // Marcar para sincronización
    await this.markForSync(userId, 'update', 'medium');
    
    return true;
  }

  async removeMemberFromTeam(userId: string): Promise<boolean> {
    const db = (this.table as any).db;
    const user = await db.users.get(userId);
    
    if (!user) return false;
    
    await db.users.update(userId, { teamId: undefined });
    
    // Marcar para sincronización
    await this.markForSync(userId, 'update', 'medium');
    
    return true;
  }

  async getTeamStatistics(teamId: string): Promise<{
    totalMembers: number;
    activeMembers: number;
    totalProjects: number;
    activeProjects: number;
  }> {
    const db = (this.table as any).db;
    
    const [totalMembers, activeMembers, totalProjects, activeProjects] = await Promise.all([
      db.users.where('teamId').equals(teamId).count(),
      db.users.where('teamId').equals(teamId).and((user: User) => user.isActive).count(),
      db.projects.where('teamId').equals(teamId).count(),
      db.projects.where('teamId').equals(teamId).and((project: Project) => 
        ['planning', 'active'].includes(project.status)
      ).count()
    ]);
    
    return {
      totalMembers,
      activeMembers,
      totalProjects,
      activeProjects
    };
  }
}