const homeModel = require('../models/homeModel');
const path = require('path');

const homeController = {
    async getProject(req, res){
        const results = await homeModel.getProjects(req.session.userId);
        if(results.rowCount === 0){
            res.json({foundProjects : false});
        }else{
        res.json({foundProjects:true, rows:results.rows });
        }
    },

    async home(req, res){
        res.sendFile(path.join(__dirname, "..", "public", 'home.html'));
    }
}

module.exports = homeController;