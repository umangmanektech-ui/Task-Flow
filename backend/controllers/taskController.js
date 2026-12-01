const mongoose = require('mongoose');
const Task = require('../models/Task');

async function getTasks(req, res, next) {
  try {
    const { status, priority, search } = req.query;
    const filter = { user: req.user.id };

    if (status && ['todo', 'in_progress', 'review', 'done'].includes(status)) {
      filter.status = status;
    }
    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      filter.priority = priority;
    }
    if (search && String(search).trim()) {
      const q = String(search).trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ];
    }

    const tasks = await Task.find(filter).sort({ position: 1, createdAt: -1 });
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

async function getTaskStats(req, res, next) {
  try {
    const userId = req.user.id;
    const tasks = await Task.find({ user: userId }).sort({ createdAt: -1 });
    const now = new Date();

    const stats = {
      total: tasks.length,
      todo: 0,
      in_progress: 0,
      review: 0,
      done: 0,
      overdue: 0,
      highPriority: 0,
    };

    for (const task of tasks) {
      if (stats[task.status] !== undefined) {
        stats[task.status] += 1;
      }
      if (task.priority === 'high' && task.status !== 'done') {
        stats.highPriority += 1;
      }
      if (task.dueDate && task.status !== 'done' && new Date(task.dueDate) < now) {
        stats.overdue += 1;
      }
    }

    res.json({
      stats,
      recentTasks: tasks.slice(0, 6),
    });
  } catch (err) {
    next(err);
  }
}

async function reorderTasks(req, res, next) {
  try {
    const { updates } = req.body;
    if (!Array.isArray(updates)) {
      return res.status(400).json({ message: 'Updates array is required' });
    }

    const ops = updates
      .filter((item) => item && mongoose.Types.ObjectId.isValid(item.id))
      .map((item) => ({
        updateOne: {
          filter: { _id: item.id, user: req.user.id },
          update: {
            $set: {
              ...(item.status ? { status: item.status } : {}),
              ...(typeof item.position === 'number' ? { position: item.position } : {}),
            },
          },
        },
      }));

    if (ops.length > 0) {
      await Task.bulkWrite(ops);
    }

    const tasks = await Task.find({ user: req.user.id }).sort({ position: 1, createdAt: -1 });
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

async function getTaskById(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Task not found' });
    }
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

async function createTask(req, res, next) {
  try {
    const { title, description, status, priority, dueDate, tags } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    const targetStatus = ['todo', 'in_progress', 'review', 'done'].includes(status)
      ? status
      : 'todo';
    const countInColumn = await Task.countDocuments({
      user: req.user.id,
      status: targetStatus,
    });

    const parsedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean)
      : [];

    const task = await Task.create({
      user: req.user.id,
      title: String(title).trim(),
      description: description ? String(description).trim() : '',
      status: targetStatus,
      priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
      dueDate: dueDate ? new Date(dueDate) : null,
      position: countInColumn,
      tags: parsedTags,
    });

    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { title, description, status, priority, dueDate, position, tags } = req.body;

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ message: 'Task title cannot be empty' });
      }
      task.title = String(title).trim();
    }
    if (description !== undefined) {
      task.description = String(description).trim();
    }
    if (status && ['todo', 'in_progress', 'review', 'done'].includes(status)) {
      task.status = status;
    }
    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      task.priority = priority;
    }
    if (dueDate !== undefined) {
      task.dueDate = dueDate ? new Date(dueDate) : null;
    }
    if (typeof position === 'number') {
      task.position = position;
    }
    if (Array.isArray(tags)) {
      task.tags = tags.map((t) => String(t).trim()).filter(Boolean);
    }

    await task.save();
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Task not found' });
    }
    const deleted = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted', id: req.params.id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTasks,
  getTaskStats,
  reorderTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
