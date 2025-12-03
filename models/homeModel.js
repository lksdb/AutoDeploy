const pool = require('../config/db');

const homeModel = {
    async getProjects(userId){
        try{
            const result = await pool.query('SELECT repo_name, repo_url, created_at, live_link FROM projects WHERE user_id=$1', [userId]);
            return result;
        }catch(err){
            return console.error("Error in retrieving projects : ",err);
        }
    }
}

module.exports = homeModel;