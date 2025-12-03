const express = require('express');
const router = express.Router();
const utils = require('../utils');
const path = require('path')
const dockerController = require('../controllers/dockerController');
const authController = require("../controllers/authController");
const userController = require("../controllers/userController");
const homeController = require("../controllers/homeController");


router.post('/home/submit', utils.notLoggedIn,  dockerController.handleSubmit);
router.get('/home/getProjects', utils.notLoggedIn, homeController.getProject); 
router.get('/home', utils.notLoggedIn, homeController.home);

router.get('/login', utils.checkLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, "..", "public", "login.html"));
});
router.post('/login', utils.checkLoggedIn, authController.login);
router.post('/signup', utils.checkLoggedIn, userController.addUser);

router.get("/", (req, res) => {
  if (req.session && req.session.userid) {
    res.redirect("/home");
  } else {
    res.redirect("/login");
  }
});

module.exports = router;
