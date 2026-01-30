"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const task_1 = require("../controllers/task");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// All task routes require authentication
router.use(auth_1.authMiddleware);
router.get("/", task_1.getTasks);
router.post("/", task_1.createTask);
router.get("/:id", task_1.getTaskById);
router.patch("/:id", task_1.updateTask);
router.delete("/:id", task_1.deleteTask);
router.patch("/:id/toggle", task_1.toggleTask);
exports.default = router;
//# sourceMappingURL=task.js.map