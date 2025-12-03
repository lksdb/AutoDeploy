const UserModel = require('../models/userModel');

const UserController = {
  async getUsers(req, res) {
    try {
      const users = await UserModel.getAll();
      res.json(users);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async addUser(req, res) {
    const { username, email, password } = req.body;
    try {
      const newUser = await UserModel.createUser(username, email, password);
      req.session.userId = newUser.id;
      res.json({status:true});
    } catch (err) {
      res.status(500).json({ error: err.message, status:false });
    }
  },
};

module.exports = UserController;
