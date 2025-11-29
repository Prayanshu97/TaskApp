import express from 'express';
import { requireAuth } from '../middleware/auth';
import { createTask, listTasks, getTask, updateTask, deleteTask, toggleTask } from '../controllers/taskController';

const router = express.Router();

router.use(requireAuth);

router.get('/', listTasks);
router.post('/', createTask);
router.get('/:id', getTask);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);
router.post('/:id/toggle', toggleTask);

export default router;
