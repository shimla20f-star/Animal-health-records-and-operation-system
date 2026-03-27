// ====== PASSWORD TOGGLE ======
function togglePassword() {
    const loginPassword = document.getElementById('loginPassword');
    loginPassword.type = loginPassword.type === 'password' ? 'text' : 'password';
}

// ====== LOGIN ELEMENTS ======
const loginForm = document.getElementById('loginForm');
const loginUsername = document.getElementById('loginUsername');
const loginPassword = document.getElementById('loginPassword');
const rememberCheckbox = document.getElementById('remember');
const forgotPasswordLink = document.querySelector('.forgot-password');

// ====== ENABLE/DISABLE REMEMBER ME ======
function toggleRememberMe() {
    if(loginUsername.value.trim() && loginPassword.value.trim()) {
        rememberCheckbox.disabled = false;
    } else {
        rememberCheckbox.disabled = true;
        rememberCheckbox.checked = false;
    }
}
if(loginUsername) loginUsername.addEventListener('input', toggleRememberMe);
if(loginPassword) loginPassword.addEventListener('input', toggleRememberMe);

// ====== LOAD REMEMBERED USER ======
window.addEventListener('load', () => {
    const rememberedUser = localStorage.getItem('rememberedUser');
    if(rememberedUser){
        const userData = JSON.parse(localStorage.getItem(rememberedUser));
        if(userData){
            loginUsername.value = rememberedUser;
            loginPassword.value = userData.password;
            rememberCheckbox.checked = true;
            rememberCheckbox.disabled = false;
        }
    }
});

// ====== LOGIN FORM ======
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

const auth = getAuth(app); // your Firebase app
const db = getFirestore(app);

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = loginUsername.value.trim();
    const password = loginPassword.value.trim();

    try {
        // Firebase login
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Log login to Firestore
        await addDoc(collection(db, "loginHistory"), {
            email: user.email,
            timestamp: new Date()
        });

        alert("Login Successful!");
        window.location.href = "dashboardpage.html"; // redirect

    } catch (error) {
        alert("Login failed: " + error.message);
    }
});

// ====== FORGOT PASSWORD ======
if(forgotPasswordLink){
    forgotPasswordLink.addEventListener('click', function(e){
        e.preventDefault();
        const username = prompt("Enter your username to reset password:");
        if(!username) return alert("Username is required.");
        const storedUser = localStorage.getItem(username);
        if(!storedUser) return alert("Username not found.");
        const newPassword = prompt("Enter your new password (min 6 chars):");
        if(!newPassword || newPassword.length < 6) return alert("Password must be at least 6 characters.");
        const userData = JSON.parse(storedUser);
        userData.password = newPassword;
        localStorage.setItem(username, JSON.stringify(userData));
        alert("Password updated successfully! Please login.");
    });
}

// ====== SIGNUP FORM ======
const signupForm = document.getElementById('signupForm');
if(signupForm){
    signupForm.addEventListener('submit', function(e){
        e.preventDefault();

        const usernameInput = document.getElementById('signupUsername');
        const passwordInput = document.getElementById('signupPassword');
        const confirmPasswordInput = document.getElementById('confirmPassword');

        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();
        const confirmPassword = confirmPasswordInput.value.trim();

        if(!username || !password || !confirmPassword) return alert("Please fill all fields!");
        if(password !== confirmPassword) return alert("Passwords do not match!");
        if(localStorage.getItem(username)) return alert("Username already exists. Please choose another.");

        // Save user
        localStorage.setItem(username, JSON.stringify({ password }));

        alert("Signup Successful! Redirecting to login page...");

        // Animate slide out
        const container = document.getElementById("main-container");
        container.classList.add("slide-out-left");

        setTimeout(() => {
            window.location.href = "index.html"; // redirect to login page
        }, 800);
    });
}