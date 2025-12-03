//adds projects to users

const pool = require('../config/db');

const ProjectModel = {
  async addProject(userId, repoName, githubRepo, dockerImage, liveLink) {
    const result = await pool.query(
      `INSERT INTO projects (user_id, repo_name, repo_url, image_name, live_link)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [userId, repoName, githubRepo, dockerImage, liveLink]
    );
    return result.rows[0];
  },

  async getProjectsByUser(userId) {
    const result = await pool.query(
      `SELECT * FROM projects WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  }
};

module.exports = ProjectModel;

