// Handles request logic for Docker operations
const dockerModel = require('../models/dockerModel');
const path = require("path");
const DeployModel = require("../models/deployModel.js");
const simpleGit = require("simple-git");
const utils = require("../utils.js");
var Docker = require('dockerode');
var docker = new Docker({ socketPath: '/var/run/docker.sock' });

const git = simpleGit();

async function handleSubmit(req, res) {
    console.log(req.body);
    try {
        const { username, repoName, dockerfile } = req.body;
        if (!username || !repoName) {
            return res.status(400).send('Missing username or repoName in request body.');
        }
        const userid = req.session.userId;
        const repolink = `https://github.com/${username}/${repoName}.git`
        const repoPath = path.join(__dirname, "..", "projects", userid, username,`proj_${repoName}`, repoName);
        const imageName = `${username.toLowerCase()}_${repoName.toLowerCase()}`.replace(/[^a-zA-Z0-9_-]/g, "_");   //safe name for docker 
        
        //create folder and clone the repo
        try{
            await fsp.access(path.join(repoPath, ".git"));
            console.log("Repo already exists");
        }catch{   
            try {
                await dockerModel.createFolder(repoPath);
                await git.clone(repolink, repoPath);
                console.log("Cloned successfully!");
            } catch (err) {
                console.error("Clone failed:", err);
            } 
        } 

        await dockerModel.writeDockerFiles(repoPath, dockerfile);
        const tarPath = await dockerModel.createTar(repoPath);
        await dockerModel.dockerize(tarPath, imageName);

        const hostPort = await utils.findFreePort();
        
        const container = await docker.createContainer({
        Image: imageName,
        ExposedPorts: { "3000/tcp": {} },
        HostConfig: {
            PortBindings: { "3000/tcp": [{ HostPort: hostPort.toString() }] }
        }
        });
        await container.start();
        const liveLink = `${process.env.SITE_ADDRESS}:${hostPort}`;

        //add the project info to database
        DeployModel.addProject(req.session.userId, repoName, repolink, imageName, liveLink);

        res.status(200).json({status : true, link : liveLink});
        
    } catch (err) {
        res.status(500).json({status : false, message : 'Error: ' + err.message}); 
    }
}

module.exports = { handleSubmit };
