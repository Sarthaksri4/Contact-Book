"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateTaskSchema = exports.CreateTaskSchema = exports.LoginSchema = exports.RegisterSchema = void 0;
const zod_1 = require("zod");
exports.RegisterSchema = zod_1.z.object({
    email: zod_1.z.string().email("Invalid email address"),
    password: zod_1.z.string().min(6, "Password must be at least 6 characters"),
});
exports.LoginSchema = zod_1.z.object({
    email: zod_1.z.string().email("Invalid email address"),
    password: zod_1.z.string().min(1, "Password is required"),
});
exports.CreateTaskSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, "Title is required").max(255, "Title too long"),
    description: zod_1.z.string().optional().nullable(),
    status: zod_1.z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
});
exports.UpdateTaskSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, "Title is required").max(255, "Title too long").optional(),
    description: zod_1.z.string().optional().nullable(),
    status: zod_1.z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
});
//# sourceMappingURL=validation.js.map