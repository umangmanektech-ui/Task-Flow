const express = require('express');
const authMiddleware = require('../middleware/auth');
const {
  getTasks,
  getTaskStats,
  reorderTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getTasks);
router.get('/stats', getTaskStats);
router.patch('/reorder', reorderTasks);
router.get('/:id', getTaskById);
router.post('/', createTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
