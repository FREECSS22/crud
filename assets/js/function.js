function togglePassword(id, button) {
    const passwordField = document.getElementById(id);
    if (!passwordField) return;
    const icon = button ? button.querySelector("i") : null;
    const type = passwordField.getAttribute("type") === "password" ? "text" : "password";
    passwordField.setAttribute("type", type);
    if (icon) {
        icon.classList.toggle("bi-eye-fill", type === "password");
        icon.classList.toggle("bi-eye-slash-fill", type !== "password");
    }
    if (button) {
        button.setAttribute("aria-label", type === "password" ? "Show password" : "Hide password");
    }
}

function previewProfileImage(input, previewId = "previewImage") {
    const preview = document.getElementById(previewId);
    const removeBtn = document.getElementById("removeImage");
    if (!preview || !input) return;
    const file = input.files[0];
    if (file && file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = function (e) {
            preview.src = e.target.result;
            preview.style.display = "block";
            if (removeBtn) removeBtn.style.display = "inline-block";
        };
        reader.readAsDataURL(file);
    } else {
        preview.src = "#";
        preview.style.display = "none";
        if (removeBtn) removeBtn.style.display = "none";
    }
}

function clearProfileImage() {
    const input = document.getElementById("signup-profileImage");
    const preview = document.getElementById("previewImage");
    const removeBtn = document.getElementById("removeImage");
    if (input) input.value = "";
    if (preview) {
        preview.src = "#";
        preview.style.display = "none";
    }
    if (removeBtn) removeBtn.style.display = "none";
}

// function.js

let currentStep = 1;

function showStep(step) {
    document.querySelectorAll('.step').forEach((el, index) => {
        el.classList.toggle('d-none', index !== step - 1);
    });
}

function nextStep() {
    if (currentStep < 2) {
        currentStep++;
        showStep(currentStep);
    }
}

function prevStep() {
    if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    showStep(currentStep);

    const signinForm = document.getElementById("signinForm");
    const signupForm = document.getElementById("signupForm");
    const USERS_KEY = "demo_users_v1";
    const DUMMY_USER = { email: "demo@local.test", password: "demo1234" };

    const loadUsers = () => {
        const raw = localStorage.getItem(USERS_KEY);
        if (!raw) return [];
        try {
            return JSON.parse(raw);
        } catch {
            return [];
        }
    };

    const saveUsers = (users) => {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    };

    const showAlert = (title, text, icon = "info") => {
        if (window.Swal) {
            Swal.fire({ icon, title, text, confirmButtonText: "OK" });
        } else {
            alert(text);
        }
    };

    if (signinForm) {
        signinForm.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!signinForm.checkValidity()) {
                signinForm.reportValidity();
                return;
            }
            const email = signinForm.querySelector('input[name="email"]').value.trim().toLowerCase();
            const password = signinForm.querySelector('input[name="password"]').value;
            const users = loadUsers();
            const match = users.find(u => u.email === email && u.password === password)
                || (email === DUMMY_USER.email && password === DUMMY_USER.password);
            if (!match) {
                showAlert("Login failed", "Invalid email or password.", "error");
                return;
            }
            window.location.href = "dashboard.html";
        });
    }
    if (signupForm) {
        signupForm.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!signupForm.checkValidity()) {
                signupForm.reportValidity();
                return;
            }
            const email = signupForm.querySelector('input[name="email"]').value.trim().toLowerCase();
            const password = signupForm.querySelector('input[name="password"]').value;
            const users = loadUsers();
            if (users.some(u => u.email === email) || email === DUMMY_USER.email) {
                showAlert("Account exists", "That email is already registered.", "warning");
                return;
            }
            users.push({ email, password });
            saveUsers(users);
            showAlert("Account created", "Your account has been saved locally. Redirecting...", "success");
            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 800);
        });
    }
});
