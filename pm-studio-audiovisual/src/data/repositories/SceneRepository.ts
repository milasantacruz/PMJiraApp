import { db } from '../database/PMStudioDatabase';
import { BaseRepository } from './BaseRepository';
import { Scene } from '@domain/entities';

export class SceneRepository extends BaseRepository<Scene> {
  protected getEntityType(): 'scene' {
    return 'scene';
  }

  // Métodos específicos para escenas
  async findScenesByProject(projectId: string): Promise<Scene[]> {
    return this.table
      .where('projectId')
      .equals(projectId)
      .orderBy('order')
      .toArray();
  }

  async findSceneByJiraId(jiraEpicId: string): Promise<Scene | undefined> {
    const scenes = await this.findByField('jiraEpicId', jiraEpicId);
    return scenes[0];
  }

  async updateSceneOrder(_projectId: string, sceneOrders: { id: number; order: number }[]): Promise<void> {
    await db.transaction('rw', this.table, async () => {
      for (const { id, order } of sceneOrders) {
        await this.table.update(id, { order });
      }
    });
  }

  async findScenesByStatus(projectId: string, status: Scene['status']): Promise<Scene[]> {
    return this.table
      .where(['projectId', 'status'])
      .equals([projectId, status])
      .toArray();
  }

  // Métodos de gestión de escenas
  async createScene(sceneData: Omit<Scene, 'id' | 'createdAt' | 'updatedAt'>): Promise<Scene> {
    // Obtener el siguiente orden disponible
    const existingScenes = await this.findScenesByProject(sceneData.projectId);
    const nextOrder = existingScenes.length + 1;
    
    const scene = await this.create({
      ...sceneData,
      order: sceneData.order || nextOrder
    });
    
    await this.markForSync(scene.id!.toString(), 'create', 'high');
    return scene;
  }

  async moveScene(sceneId: number, newOrder: number): Promise<Scene | undefined> {
    const scene = await this.findById(sceneId);
    if (!scene) return undefined;

    // Reordenar todas las escenas del proyecto
    const projectScenes = await this.findScenesByProject(scene.projectId);
    const updatedOrders = projectScenes
      .filter(s => s.id !== sceneId)
      .map((s, index) => ({
        id: s.id!,
        order: index >= newOrder - 1 ? index + 2 : index + 1
      }));

    await this.updateSceneOrder(scene.projectId, [
      ...updatedOrders,
      { id: sceneId, order: newOrder }
    ]);

    const updatedScene = await this.update(sceneId, { order: newOrder });
    if (updatedScene) {
      await this.markForSync(sceneId.toString(), 'update', 'medium');
    }

    return updatedScene;
  }
}