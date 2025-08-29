import { db } from '@data/database/PMStudioDatabase';

export abstract class BaseRepository<T> {
  protected table: any;

  constructor(tableName: keyof typeof db) {
    this.table = db[tableName];
  }

  // Operaciones CRUD básicas
  async create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T> {
    const id = await this.table.add(data);
    return this.table.get(id);
  }

  async findById(id: number): Promise<T | undefined> {
    return this.table.get(id);
  }

  async findAll(): Promise<T[]> {
    return this.table.toArray();
  }

  async update(id: number, data: Partial<T>): Promise<T | undefined> {
    await this.table.update(id, data);
    return this.table.get(id);
  }

  async delete(id: number): Promise<boolean> {
    try {
      await this.table.delete(id);
      return true;
    } catch (error) {
      console.error('Error deleting record:', error);
      return false;
    }
  }

  // Operaciones de búsqueda
  async findByField(field: keyof T, value: any): Promise<T[]> {
    return this.table.where(field).equals(value).toArray();
  }

  async findWhere(conditions: Partial<T>): Promise<T[]> {
    let query = this.table;
    
    for (const [field, value] of Object.entries(conditions)) {
      if (value !== undefined) {
        query = query.where(field).equals(value);
      }
    }
    
    return query.toArray();
  }

  // Operaciones de paginación
  async findWithPagination(page: number = 1, limit: number = 20): Promise<{
    data: T[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const total = await this.table.count();
    const offset = (page - 1) * limit;
    
    const data = await this.table
      .offset(offset)
      .limit(limit)
      .toArray();

    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  // Operaciones de sincronización
  async markForSync(entityId: string, action: 'create' | 'update' | 'delete', priority: 'high' | 'medium' | 'low' = 'medium'): Promise<void> {
    await db.syncQueue.add({
      entityType: this.getEntityType(),
      entityId,
      action,
      priority,
      createdAt: new Date(),
      retryCount: 0
    });
  }

  protected abstract getEntityType(): 'project' | 'scene' | 'task' | 'team' | 'user' | 'comment';
}