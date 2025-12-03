// controllers/authController.js
const bcrypt = require('bcrypt');
const AuthModel = require('../models/authModel');

const AuthController = {
  async login(req, res) {
    const { username, password } = req.body;
    try {
      const user = await AuthModel.getUserByUsername(username);
      if (!user) return res.status(401).json({ status:false, error: 'User not found' });

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) return res.status(401).json({ status:false, error: 'Invalid credentials' });
      
      req.session.userId = user.id;
      res.json({ message: 'Login successful', status:true, user: { id: user.id, email: user.email } });
    } catch (err) {
      res.status(500).json({status:false, error: err.message });
    }
  }
};

module.exports = AuthController;
