const db = require('../database');
const bcrypt = require('bcryptjs');

const UserModel = {
  // إنشاء مستخدم جديد
  create: (username, email, password) => {
    return new Promise((resolve, reject) => {
      const hashedPassword = bcrypt.hashSync(password, 10);
      const sql = `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`;
      db.run(sql, [username, email, hashedPassword], function (err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, username, email });
      });
    });
  },

  // البحث عن مستخدم بالإيميل
  findByEmail: (email) => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM users WHERE email = ?`;
      db.get(sql, [email], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  // البحث عن مستخدم بالـ ID
  findById: (id) => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT id, username, email, created_at FROM users WHERE id = ?`;
      db.get(sql, [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }
};

module.exports = UserModel;