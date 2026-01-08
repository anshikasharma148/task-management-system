import { Response } from 'express';
import { PrismaClient, TaskStatus } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import {
  createTaskSchema,
  updateTaskSchema,
} from '../utils/validation';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.userId!;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const status = req.query.status as TaskStatus | undefined;
  const search = req.query.search as string | undefined;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {
    userId,
  };

  if (status && Object.values(TaskStatus).includes(status)) {
    where.status = status;
  }

  if (search) {
    where.title = {
      contains: search,
      mode: 'insensitive',
    };
  }

  // Get tasks and total count
  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    }),
    prisma.task.count({ where }),
  ]);

  res.json({
    tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const getTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.userId!;
  const taskId = req.params.id;

  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId,
    },
  });

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  res.json(task);
};

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.userId!;
  const validatedData = createTaskSchema.parse(req.body);

  const task = await prisma.task.create({
    data: {
      ...validatedData,
      userId,
    },
  });

  res.status(201).json(task);
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.userId!;
  const taskId = req.params.id;
  const validatedData = updateTaskSchema.parse(req.body);

  // Check if task exists and belongs to user
  const existingTask = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId,
    },
  });

  if (!existingTask) {
    throw new AppError('Task not found', 404);
  }

  const task = await prisma.task.update({
    where: { id: taskId },
    data: validatedData,
  });

  res.json(task);
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.userId!;
  const taskId = req.params.id;

  // Check if task exists and belongs to user
  const existingTask = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId,
    },
  });

  if (!existingTask) {
    throw new AppError('Task not found', 404);
  }

  await prisma.task.delete({
    where: { id: taskId },
  });

  res.json({
    message: 'Task deleted successfully',
  });
};

export const toggleTaskStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.userId!;
  const taskId = req.params.id;

  // Check if task exists and belongs to user
  const existingTask = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId,
    },
  });

  if (!existingTask) {
    throw new AppError('Task not found', 404);
  }

  // Determine next status
  let nextStatus: TaskStatus;
  switch (existingTask.status) {
    case TaskStatus.TODO:
      nextStatus = TaskStatus.IN_PROGRESS;
      break;
    case TaskStatus.IN_PROGRESS:
      nextStatus = TaskStatus.COMPLETED;
      break;
    case TaskStatus.COMPLETED:
      nextStatus = TaskStatus.TODO;
      break;
    default:
      nextStatus = TaskStatus.TODO;
  }

  const task = await prisma.task.update({
    where: { id: taskId },
    data: { status: nextStatus },
  });

  res.json(task);
};

