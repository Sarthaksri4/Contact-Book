import { Response } from "express";
import { PrismaClient } from "@prisma/client";
import { CreateTaskSchema, UpdateTaskSchema } from "../utils/validation";
import { AuthRequest } from "../middleware/auth";

const prisma = new PrismaClient();

export async function createTask(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
      return;
    }

    const validation = CreateTaskSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
      return;
    }

    const { title, description, status = "PENDING" } = validation.data;

    const task = await prisma.task.create({
      data: {
        title,
        description: description || null,
        status: (status || "PENDING") as any,
        userId,
      },
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
}

export async function getTasks(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
      return;
    }

    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, parseInt(req.query.limit as string) || 10);
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = { userId };

    if (status && ["PENDING", "IN_PROGRESS", "COMPLETED"].includes(status)) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
          },
        },
        {
          description: {
            contains: search,
          },
        },
      ];
    }

    // Get total count for pagination
    const total = await prisma.task.count({ where });

    // Get paginated tasks
    const tasks = await prisma.task.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get tasks error:", error);
    const err = error instanceof Error ? error.message : JSON.stringify(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
      error: err,
    });
  }
}

export async function getTaskById(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.userId;
    const { id } = req.params as { id: string };

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
      return;
    }

    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      res.status(404).json({
        success: false,
        message: "Task not found",
      });
      return;
    }

    // Check if task belongs to user
    if (task.userId !== userId) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this task",
      });
      return;
    }

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    console.error("Get task error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch task",
    });
  }
}

export async function updateTask(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.userId;
    const { id } = req.params as { id: string };

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
      return;
    }

    // Check if task exists and belongs to user
    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      res.status(404).json({
        success: false,
        message: "Task not found",
      });
      return;
    }

    if (existingTask.userId !== userId) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to update this task",
      });
      return;
    }

    const validation = UpdateTaskSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
      return;
    }

    const updateData: any = {};
    const data = validation.data;

    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.status !== undefined) updateData.status = data.status;

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updateData,
    });

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update task",
    });
  }
}

export async function deleteTask(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.userId;
    const { id } = req.params as { id: string };

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
      return;
    }

    // Check if task exists and belongs to user
    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      res.status(404).json({
        success: false,
        message: "Task not found",
      });
      return;
    }

    if (existingTask.userId !== userId) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to delete this task",
      });
      return;
    }

    await prisma.task.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete task",
    });
  }
}

export async function toggleTask(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.userId;
    const { id } = req.params as { id: string };

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
      return;
    }

    // Check if task exists and belongs to user
    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      res.status(404).json({
        success: false,
        message: "Task not found",
      });
      return;
    }

    if (existingTask.userId !== userId) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to toggle this task",
      });
      return;
    }

    // Toggle status: PENDING -> IN_PROGRESS -> COMPLETED -> PENDING
    let newStatus: any = "PENDING";
    if (existingTask.status === "PENDING") {
      newStatus = "IN_PROGRESS";
    } else if (existingTask.status === "IN_PROGRESS") {
      newStatus = "COMPLETED";
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: { status: newStatus },
    });

    res.status(200).json({
      success: true,
      message: "Task toggled successfully",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Toggle task error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to toggle task",
    });
  }
}
