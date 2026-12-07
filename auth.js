
// ===================================
// 1. STUDENT REGISTRATION
// ===================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let name = document.getElementById("registerName").value.trim();
        let email = document.getElementById("registerEmail").value.trim().toLowerCase();
        let password = document.getElementById("registerPassword").value;
        let confirmPassword = document.getElementById("confirmPassword").value;

        let message = document.getElementById("registerMessage");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            message.style.color = "red";
            return;
        }

        if (password.length < 6) {
            message.textContent = "Password must contain at least 6 characters.";
            message.style.color = "red";
            return;
        }

        let users = [];

        try {
            users = JSON.parse(localStorage.getItem("campusUsers")) || [];
        } catch (error) {
            users = [];
        }

        let existingUser = users.find(function(user) {
            return user.email === email;
        });

        if (existingUser) {
            message.textContent = "This email is already registered!";
            message.style.color = "red";
            return;
        }

        let newUser = {
            name: name,
            email: email,
            password: password
        };

        users.push(newUser);

        try {

            localStorage.setItem("campusUsers", JSON.stringify(users));

            message.textContent = "Registration successful! Please login.";
            message.style.color = "green";

            registerForm.reset();

        } catch (error) {

            message.textContent = "Unable to create account!";
            message.style.color = "red";

            console.error(error);
        }

    });

}


// ===================================
// 2. STUDENT LOGIN
// ===================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let email = document.getElementById("loginEmail").value.trim().toLowerCase();
        let password = document.getElementById("loginPassword").value;

        let message = document.getElementById("loginMessage");

        let users = [];

        try {
            users = JSON.parse(localStorage.getItem("campusUsers")) || [];
        } catch (error) {
            users = [];
        }

        let loggedInUser = users.find(function(user) {
            return user.email === email && user.password === password;
        });

        if (loggedInUser) {

            let session = {
                name: loggedInUser.name,
                email: loggedInUser.email
            };

            sessionStorage.setItem(
                "campusLoggedInUser",
                JSON.stringify(session)
            );

            message.textContent = "Login successful! Welcome " + loggedInUser.name;
            message.style.color = "green";

            setTimeout(function() {
                window.location.href = "index.html";
            }, 1000);

        } else {

            message.textContent = "Invalid email or password!";
            message.style.color = "red";
        }

    });

}
