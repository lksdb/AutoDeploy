// Docker and file operations moved from utils.js
const fsp = require('node:fs/promises');
const fs = require('node:fs');
const tar = require('tar-fs');
const { pipeline } = require('stream/promises');
const path = require('path');
var Docker = require('dockerode');

async function createFolder(filePath){  
    try {
        await fsp.mkdir(filePath, { recursive: true });
        return console.log("Folder created!");
    } catch (err) {
        console.error("Error creating folder:", err);
        throw err; 
    }
}

//copies dockerfile to repo, if it already exists throws error
// async function dockerfileCopy(repoPath){
//     const dockerfile = path.join(__dirname, "..", "Dockerfile");
//     const dockerignore = path.join(__dirname, "..", ".dockerignore");
//     try {
//         await fsp.copyFile(dockerfile, path.join(repoPath, "Dockerfile"));
//         await fsp.copyFile(dockerignore, path.join(repoPath, ".dockignore"));
//         return console.log('Dockerfile copied to repo');
//     }catch(err) {
//         return console.error(err);
//     } 
// }

async function writeDockerFiles(repoPath, dockerfileString) {
    try {
        // Write the custom Dockerfile
        const dockerfilePath = path.join(repoPath, "Dockerfile");
        await fsp.writeFile(dockerfilePath, dockerfileString, "utf8");

        // Copy the template .dockerignore
        const templateIgnore = path.join(__dirname, "..", ".dockerignore");
        const targetIgnore = path.join(repoPath, ".dockerignore");
        await fsp.copyFile(templateIgnore, targetIgnore);

        console.log("Dockerfile + .dockerignore written");
        return true;

    } catch (err) {
        console.error("Failed to write docker files:", err);
        return false;
    }
}

async function createTar(repoPath){
  const tarName = path.basename(repoPath);
    const tarPath = path.join(repoPath, "..", `${tarName}.tar`);
    try{
        const packStream = tar.pack(repoPath);
        const writeStream = fs.createWriteStream(tarPath);
        await pipeline(packStream, writeStream);
        return tarPath;
    }catch(err){
        console.error(err);
    }
}

async function dockerize(tarPath, imageName) {
  return new Promise((resolve, reject) => {
    const docker = new Docker({ socketPath: '/var/run/docker.sock' });
    const tarStream = fs.createReadStream(tarPath);
    const imgName = `${imageName.toLowerCase()}:latest`; 

    docker.buildImage(tarStream, { t: imgName }, (err, output) => {
      if (err) return reject(err);

      docker.modem.followProgress(output, (err, res) => {
        if (err) return reject(err);
        console.log("Image built:", imgName);
        resolve(res);
      }, event => {
        if (event.stream) process.stdout.write(event.stream);
      });
    });
  });
}

module.exports = {createFolder, writeDockerFiles, dockerize, createTar};
