import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
export declare function createTask(req: AuthRequest, res: Response): Promise<void>;
export declare function getTasks(req: AuthRequest, res: Response): Promise<void>;
export declare function getTaskById(req: AuthRequest, res: Response): Promise<void>;
export declare function updateTask(req: AuthRequest, res: Response): Promise<void>;
export declare function deleteTask(req: AuthRequest, res: Response): Promise<void>;
export declare function toggleTask(req: AuthRequest, res: Response): Promise<void>;
//# sourceMappingURL=task.d.ts.map