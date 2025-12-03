const bcrypt = require('bcrypt');
const pool = require('../config/db');

const UserModel = {
  async getAll() {
    const result = await pool.query('SELECT * FROM users');
    return result.rows;
  },

  async createUser(username, email, password) {
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING *',
      [username, email, hash]
    );
    const user = result.rows[0];
    delete user.password_hash;
    return user;
  } catch (err) {
    if (err.code === '23505') { // unique_violation
      throw new Error('Username or email already exists');
    }
    throw err;
    }
  } 

};

module.exports = UserModel;
