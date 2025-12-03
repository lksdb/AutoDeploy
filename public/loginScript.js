document.getElementById('show-signup').addEventListener('click', function (e) {
    e.preventDefault();
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.remove('hidden');
});

document.getElementById('show-login').addEventListener('click', function (e) {
    e.preventDefault();
    document.getElementById('signup-form').classList.add('hidden');
    document.getElementById('login-form').classList.remove('hidden');
});

// Handle form submissions 
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
        username : document.getElementById('login-username').value,
        password : document.getElementById('login-password').value
    };
    const response = await fetch('/login', {
        method: 'POST',
        headers: {'Content-Type' : 'application/json'}, 
        body: JSON.stringify(formData)
    })

    if (response.redirected) {
        window.location.replace(res.url);
        return; 
    }
    const data = await response.json();
    if(data.status){
        window.location.replace("/home");        
    }else{
        console.error("Login failed : ", data.error);
    }
});

document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
        username : document.getElementById('signup-username').value,
        email : document.getElementById('signup-email').value,
        password : document.getElementById('signup-password').value
    };

    const response = await fetch('/signup', {
        method: 'POST',
        headers: {'Content-Type' : 'application/json'}, 
        body: JSON.stringify(formData)
    });

    if (response.redirected) {
        window.location.replace(res.url);
        return; 
    }


    const data = await response.json();
    if(data.status){
        console.log("Account created successfully");
        window.location.replace("/home");

    }else{
        console.error("Account creation failed : ", data.error);
    }

});
