import { Request, Response } from 'express';
import prisma from '../prismaClient';

export async function createTask(req: Request, res: Response) {
  try {
    const userId = (req.user as any)?.userId;
    const { title, description } = req.body;
    
    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Title is required' });
    }

    const task = await prisma.task.create({ 
      data: { 
        title: title.trim(), 
        description: description?.trim() || null, 
        ownerId: userId 
      } 
    });
    return res.status(201).json(task);
  } catch (err) {
    console.error('Error creating task:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

export async function listTasks(req: Request, res: Response) {
  try {
    const userId = (req.user as any)?.userId;
    const page = Math.max(1, parseInt((req.query.page as string) || '1'));
    const limit = Math.max(1, Math.min(50, parseInt((req.query.limit as string) || '10')));
    const skip = (page - 1) * limit;
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;

    const where: any = { ownerId: userId };
    
    if (status === 'completed') {
      where.completed = true;
    } else if (status === 'pending') {
      where.completed = false;
    }
    
    if (search && search.trim()) {
      where.title = { contains: search.trim() };
    }

    const [total, items] = await Promise.all([
      prisma.task.count({ where }),
      prisma.task.findMany({ 
        where, 
        skip, 
        take: limit, 
        orderBy: { createdAt: 'desc' } 
      }),
    ]);

    return res.json({ 
      total, 
      page, 
      limit, 
      items,
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error('Error fetching tasks:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

export async function getTask(req: Request, res: Response) {
  try {
    const userId = (req.user as any)?.userId;
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }
    
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task || task.ownerId !== userId) {
      return res.status(404).json({ message: 'Task not found' });
    }
    return res.json(task);
  } catch (err) {
    console.error('Error fetching task:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

export async function updateTask(req: Request, res: Response) {
  try {
    const userId = (req.user as any)?.userId;
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }
    
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing || existing.ownerId !== userId) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { title, description, completed } = req.body;
    
    const updateData: any = {};
    if (title !== undefined) {
      if (title.trim() === '') {
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      updateData.title = title.trim();
    }
    if (description !== undefined) {
      updateData.description = description?.trim() || null;
    }
    if (completed !== undefined) {
      updateData.completed = Boolean(completed);
    }
    
    const updated = await prisma.task.update({ where: { id }, data: updateData });
    return res.json(updated);
  } catch (err) {
    console.error('Error updating task:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

export async function deleteTask(req: Request, res: Response) {
  try {
    const userId = (req.user as any)?.userId;
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }
    
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing || existing.ownerId !== userId) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await prisma.task.delete({ where: { id } });
    return res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error('Error deleting task:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

export async function toggleTask(req: Request, res: Response) {
  try {
    const userId = (req.user as any)?.userId;
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }
    
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing || existing.ownerId !== userId) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const updated = await prisma.task.update({ 
      where: { id }, 
      data: { completed: !existing.completed } 
    });
    return res.json(updated);
  } catch (err) {
    console.error('Error toggling task:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}
