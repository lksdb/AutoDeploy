const net = require('net');
const bcrypt = require('bcrypt');


function findFreePort(start = 3010, end = 3100) {
    return new Promise((resolve, reject) => {
        function tryPort(port) {
            const server = net.createServer();
            server.unref();
            server.on('error', () => {
                if (port < end) {
                    tryPort(port + 1);
                } else {
                    reject(new Error('No free port found'));
                }
            });
            server.listen(port, () => {
                const freePort = server.address().port;
                server.close(() => resolve(freePort));
            });
        }
        tryPort(start);
    });
}

function checkLoggedIn(req, res, next) {
  if (req.session && req.session.userId) {
    return res.redirect('/home');
  }
  next();
}

function notLoggedIn(req, res, next) {
  if (req.session && req.session.userId) {
    next();
  }else{
    return res.redirect('/login');
  }
}


module.exports = {findFreePort, checkLoggedIn, notLoggedIn};