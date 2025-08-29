import { BaseRepository } from './BaseRepository';
import { Comment } from '@domain/entities';

export class CommentRepository extends BaseRepository<Comment> {
  protected getEntityType(): 'comment' {
    return 'comment';
  }

  // Métodos específicos para comentarios
  async findCommentsByTask(taskId: string): Promise<Comment[]> {
    return this.table
      .where('taskId')
      .equals(taskId)
      .orderBy('createdAt')
      .toArray();
  }

  async findCommentsByUser(userId: string): Promise<Comment[]> {
    return this.table
      .where('userId')
      .equals(userId)
      .orderBy('createdAt')
      .reverse()
      .toArray();
  }

  async findRecentComments(limit: number = 10): Promise<Comment[]> {
    return this.table
      .orderBy('createdAt')
      .reverse()
      .limit(limit)
      .toArray();
  }

  async findCommentsByDateRange(startDate: Date, endDate: Date): Promise<Comment[]> {
    return this.table
      .where('createdAt')
      .between(startDate, endDate)
      .orderBy('createdAt')
      .toArray();
  }

  // Métodos de gestión de comentarios
  async createComment(commentData: Omit<Comment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Comment> {
    const comment = await this.create(commentData);
    
    // Marcar para sincronización con Jira
    await this.markForSync(comment.id!.toString(), 'create', 'medium');
    
    return comment;
  }

  async updateComment(commentId: number, content: string): Promise<Comment | undefined> {
    const comment = await this.update(commentId, { content });
    
    if (comment) {
      await this.markForSync(comment.id!.toString(), 'update', 'low');
    }
    
    return comment;
  }

  async deleteComment(commentId: number): Promise<boolean> {
    const comment = await this.findById(commentId);
    if (!comment) return false;
    
    const success = await this.delete(commentId);
    
    if (success) {
      await this.markForSync(commentId.toString(), 'delete', 'low');
    }
    
    return success;
  }

  async getTaskCommentCount(taskId: string): Promise<number> {
    return this.table
      .where('taskId')
      .equals(taskId)
      .count();
  }

  async getUserCommentCount(userId: string): Promise<number> {
    return this.table
      .where('userId')
      .equals(userId)
      .count();
  }

  async findCommentsWithUserInfo(taskId: string): Promise<(Comment & { userName: string; userRole: string })[]> {
    const comments = await this.findCommentsByTask(taskId);
    const db = (this.table as any).db;
    
    const commentsWithUserInfo = await Promise.all(
      comments.map(async (comment) => {
        const user = await db.users.get(comment.userId);
        return {
          ...comment,
          userName: user?.name || 'Usuario Desconocido',
          userRole: user?.role || 'Desconocido'
        };
      })
    );
    
    return commentsWithUserInfo;
  }
}