const TaskModel = require('../models/taskModel');

const taskController = {
  // إنشاء مهمة جديدة
  create: async (req, res) => {
    try {
      const { title, description, priority, due_date } = req.body;
      const user_id = req.user.id;

      if (!title) {
        return res.status(400).json({ error: 'Title is required.' });
      }
      if (priority && !['low', 'medium', 'high'].includes(priority)) {
        return res.status(400).json({ error: 'Priority must be low, medium, or high.' });
      }

      const task = await TaskModel.create(title, description, priority || 'medium', due_date, user_id);
      res.status(201).json({ message: 'Task created successfully.', task });
    } catch (err) {
      res.status(500).json({ error: 'Failed to create task.', details: err.message });
    }
  },

  // جلب كل المهام
  getAll: async (req, res) => {
    try {
      const user_id = req.user.id;
      const tasks = await TaskModel.findAllByUser(user_id);
      res.status(200).json({ tasks });
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch tasks.', details: err.message });
    }
  },

  // جلب مهمة واحدة
  getOne: async (req, res) => {
    try {
      const { id } = req.params;
      const user_id = req.user.id;

      const task = await TaskModel.findById(id, user_id);
      if (!task) {
        return res.status(404).json({ error: 'Task not found.' });
      }
      res.status(200).json({ task });
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch task.', details: err.message });
    }
  },

  // تعديل مهمة
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { title, description, priority, due_date, status } = req.body;
      const user_id = req.user.id;

      if (!title) {
        return res.status(400).json({ error: 'Title is required.' });
      }
      if (priority && !['low', 'medium', 'high'].includes(priority)) {
        return res.status(400).json({ error: 'Priority must be low, medium, or high.' });
      }
      if (status && !['pending', 'completed'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status value.' });
      }

      const result = await TaskModel.update(id, title, description, priority, due_date, status, user_id);
      if (result.changes === 0) {
        return res.status(404).json({ error: 'Task not found.' });
      }
      res.status(200).json({ message: 'Task updated successfully.' });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update task.', details: err.message });
    }
  },

  // حذف مهمة
  delete: async (req, res) => {
    try {
      const { id } = req.params;
      const user_id = req.user.id;

      const result = await TaskModel.delete(id, user_id);
      if (result.changes === 0) {
        return res.status(404).json({ error: 'Task not found.' });
      }
      res.status(200).json({ message: 'Task deleted successfully.' });
    } catch (err) {
      res.status(500).json({ error: 'Failed to delete task.', details: err.message });
    }
  },

  // بحث في المهام
  search: async (req, res) => {
    try {
      const { keyword } = req.query;
      const user_id = req.user.id;

      if (!keyword) {
        return res.status(400).json({ error: 'Keyword is required.' });
      }

      const tasks = await TaskModel.search(keyword, user_id);
      res.status(200).json({ tasks });
    } catch (err) {
      res.status(500).json({ error: 'Search failed.', details: err.message });
    }
  }
};

module.exports = taskController;