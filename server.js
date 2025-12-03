const express = require('express');
const path = require('path');
const app = express();
const session = require('express-session');

const dockerRoutes = require('./routes/dockerRoutes');
const PORT = process.env.PORT;

app.use(session({
  secret: process.env.COOKIE_SECRET,  
  resave: false,
  saveUninitialized: false,
  cookie: {
      maxAge: 1000 * 60 * 60, 
      httpOnly: true,
      secure: false //for http
  } 
}));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/", dockerRoutes);





app.listen(PORT, () => {
  console.log(`App listening on port ${PORT}`)
})