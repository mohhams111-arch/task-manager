const db = require('../database');

const TaskModel = {
  // إنشاء مهمة جديدة
  create: (title, description, priority, due_date, user_id) => {
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO tasks (title, description, priority, due_date, user_id) VALUES (?, ?, ?, ?, ?)`;
      db.run(sql, [title, description, priority, due_date, user_id], function (err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, title, description, priority, due_date, user_id });
      });
    });
  },

  // جلب كل مهام مستخدم معين
  findAllByUser: (user_id) => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC`;
      db.all(sql, [user_id], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },

  // جلب مهمة واحدة
  findById: (id, user_id) => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM tasks WHERE id = ? AND user_id = ?`;
      db.get(sql, [id, user_id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  // تعديل مهمة
  update: (id, title, description, priority, due_date, status, user_id) => {
    return new Promise((resolve, reject) => {
      const sql = `
        UPDATE tasks 
        SET title = ?, description = ?, priority = ?, due_date = ?, status = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ? AND user_id = ?
      `;
      db.run(sql, [title, description, priority, due_date, status, id, user_id], function (err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  },

  // حذف مهمة
  delete: (id, user_id) => {
    return new Promise((resolve, reject) => {
      const sql = `DELETE FROM tasks WHERE id = ? AND user_id = ?`;
      db.run(sql, [id, user_id], function (err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  },

  // بحث في المهام
  search: (keyword, user_id) => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM tasks WHERE user_id = ? AND (title LIKE ? OR description LIKE ?) ORDER BY created_at DESC`;
      db.all(sql, [user_id, `%${keyword}%`, `%${keyword}%`], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
};

module.exports = TaskModel;