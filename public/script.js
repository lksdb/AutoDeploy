document.getElementById("deployForm").addEventListener("submit", async function(e) {
    e.preventDefault(); // stop normal form submission

    const input = e.target.projectLink.value.trim();
    const match = input.match(/github\.com[:\/]([^\/]+)\/(.+)\.git$/);

    if (!match) {
        document.getElementById("responseLink").textContent = "Invalid GitHub URL";
        return;
    }

    const username = match[1];
    const repoName = match[2];

    let dockerfile;

    try {
        dockerfile = await openDockerModal(username, repoName);
    } catch (err) {
        console.log("User cancelled Dockerfile editing");
        return;
    }

    openDockerModal(username, repoName);

    // Send extracted values to server
    try {
        const res = await fetch("/home/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, repoName, dockerfile })
        });
        console.log(res);
        const data = await res.json(); 
        if(data.status){
            getProjects();
        }else{
            document.getElementById("responseLink").innerHTML =  `Error : ${data.message}`;
        }
    } catch (err) {
        document.getElementById("responseLink").innerHTML = "Error: " + err.message;
    }
});

//create table of projects
async function getProjects(){
    const container = document.getElementById("project-container");
    container.innerHTML = "";

    try{
        const res = await fetch("/home/getProjects", {
            method : "GET"
        });
        const data = await res.json();
        if(!data.foundProjects){
            container.innerHTML = `
            <div style="
            height: 60vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            font-family: Arial, sans-serif;
            color: #444;
        ">
            <h2 style="margin-bottom: 10px; font-size: 28px; color: #222;">
                No Projects Found
            </h2>
            <p style="font-size: 18px; margin: 0;">
                Deploy your first project to get started.
            </p>
        </div>`;
            return;
            
        }
        console.log(data);
        
        const table = document.createElement("table");
        const tableHeaders = ["Repository", "Live at", "Created"];
        
        //create headers
        const header = table.insertRow();
        tableHeaders.forEach(text => {
            const th = document.createElement("th");
            th.innerText = text;
            header.appendChild(th);
        });

        //fill table
        for(i=0; i<data.rows.length; i++){
            const row = table.insertRow();
            const cell1 = row.insertCell();
            const cell2 = row.insertCell();
            const cell3 = row.insertCell();

            cell1.innerHTML = `<a href="${data.rows[i].repo_url}" target="_blank">${data.rows[i].repo_name}</a>`;
            cell2.innerHTML = `<a href="${data.rows[i].live_link}" target="_blank">${decodeURIComponent(data.rows[i].live_link)}</a>`;
            cell3.innerText = new Date(data.rows[i].created_at).toLocaleString();    //convert to human readable format

        }
        container.appendChild(table);
    }catch{
        container.innerText = "ERROR FETCHING PROJECTS, TRY AGAIN";

    }
}

function openDockerModal(username, repoName) {
    return new Promise((resolve, reject) => {
        const modal = document.getElementById("dockerModal");
        modal.style.display = "flex";

        // Deploy button
        document.getElementById("saveDockerfile").onclick = () => {
            const dockerfile = document.getElementById("dockerfileEditor").value;
            modal.style.display = "none";
            resolve(dockerfile);     // send Dockerfile back to caller
        };

        // Cancel button
        document.getElementById("closeModal").onclick = () => {
            modal.style.display = "none";
            reject("cancelled");     // tell caller user cancelled
        };
    });
}



document.addEventListener("DOMContentLoaded", () => {
  getProjects();
});

