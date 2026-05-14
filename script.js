// Import Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getAuth, 
    GoogleAuthProvider, 
    signInWithPopup, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { 
    getDatabase, 
    ref, 
    onValue 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

// ===================== FIREBASE CONFIG =====================
const firebaseConfig = {
  apiKey: "AIzaSyCSbpKhS3sUr7_MxAj1DLzUQKLOyIy3Dmc",
  authDomain: "attendance-bf13c.firebaseapp.com",
  databaseURL: "https://attendance-bf13c-default-rtdb.firebaseio.com",
  projectId: "attendance-bf13c",
  storageBucket: "attendance-bf13c.firebasestorage.app",
  messagingSenderId: "603712682334",
  appId: "1:603712682334:web:3cde642b2e8e69f1c077cf",
  measurementId: "G-F7QKN7E1ZG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const provider = new GoogleAuthProvider();

// ===================== VARIABLES & UI ELEMENTS =====================
let currentUser = null;

const authModal = document.getElementById('authModal');
const loginView = document.getElementById('loginView');
const signupView = document.getElementById('signupView');
const authSection = document.getElementById('authSection');
const userSection = document.getElementById('userSection');
const userNameDisplay = document.getElementById('userName');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');

// Notifications
const notifBtn = document.getElementById('notifBtn');
const notifModal = document.getElementById('notifModal');
const notifContent = document.getElementById('notifContent');
const notifBadge = document.getElementById('notifBadge');

// ===================== MOBILE MENU LOGIC =====================
mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});
mobileMenu.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
});

// ===================== AUTH LOGIC =====================

// Check Auth State
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        authSection.classList.add('hidden');
        userSection.classList.remove('hidden');
        userSection.classList.add('flex');
        // Display name or part of email
        userNameDisplay.innerText = user.displayName || user.email.split('@')[0];
        closeAuthModal();
        console.log("User Logged In");
    } else {
        currentUser = null;
        authSection.classList.remove('hidden');
        userSection.classList.add('hidden');
        userSection.classList.remove('flex');
        console.log("User Logged Out");
    }
});

// Google Login
window.googleLogin = async () => {
    try {
        await signInWithPopup(auth, provider);
    } catch (error) {
        alert("Google Login Error: " + error.message);
    }
};

// Email Login
window.handleEmailLogin = async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPass').value;

    try {
        await signInWithEmailAndPassword(auth, email, pass);
    } catch (error) {
        alert("Login Failed: " + error.message);
    }
};

// Email Signup
window.handleEmailSignup = async (e) => {
    e.preventDefault();
    const email = document.getElementById('signupEmail').value;
    const pass = document.getElementById('signupPass').value;

    try {
        await createUserWithEmailAndPassword(auth, email, pass);
    } catch (error) {
        alert("Signup Failed: " + error.message);
    }
};

// Logout
window.logoutUser = () => {
    signOut(auth).then(() => {
        window.location.reload();
    });
};

// ===================== UI FUNCTIONS (MODAL & SWITCH) =====================

// Open Modal
window.openLoginModal = () => {
    authModal.classList.remove('hidden');
    switchView('login'); // Default to login view
};

// Close Modal
window.closeAuthModal = () => {
    authModal.classList.add('hidden');
};

// Switch between Login and Signup Views
window.switchView = (view) => {
    if (view === 'login') {
        loginView.classList.remove('hidden');
        signupView.classList.add('hidden');
    } else {
        loginView.classList.add('hidden');
        signupView.classList.remove('hidden');
    }
};

// ===================== FEATURE ACCESS & REDIRECT =====================
window.handleFeatureAccess = (userType) => {
    if (!currentUser) {
        alert("🔒 Please login first to access " + userType + " dashboard.");
        openLoginModal();
    } else {
        // Redirect logic
        console.log(`Redirecting to ${userType} dashboard...`);
        if (userType === 'student') {
            window.location.href = "student.html"; 
        } else if (userType === 'teacher') {
            window.location.href = "teacher.html";
        }
    }
};

// Nav Links Protection (Optional: agar nav links bhi block karne ho)
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        // Agar link sirf '#' hai to roko, warna jane do
        if(link.getAttribute('href') === '#') {
            if (!currentUser) {
                // e.preventDefault(); // Uncomment if you want to force login for nav links
                // openLoginModal();
            }
        }
    });
});

// ===================== NOTIFICATION SYSTEM =====================
notifBtn.addEventListener('click', () => {
    if(notifModal.classList.contains('hidden')){
        notifModal.classList.remove('hidden');
        notifBadge.classList.add('hidden');
    } else {
        notifModal.classList.add('hidden');
    }
});

window.closeNotifModal = () => {
    notifModal.classList.add('hidden');
};

const notifRef = ref(db, 'notifications');
onValue(notifRef, (snapshot) => {
    const data = snapshot.val();
    notifContent.innerHTML = "";
    
    if (data) {
        notifBadge.classList.remove('hidden');
        if (typeof data === 'string') {
             notifContent.innerHTML = `<div class="p-2 border-b border-gray-100 bg-blue-50 rounded mb-2">${data}</div>`;
        } else {
            Object.values(data).forEach(msg => {
                notifContent.innerHTML += `<div class="p-2 border-b border-gray-100 hover:bg-gray-50 rounded mb-2">${msg}</div>`;
            });
        }
    } else {
        notifContent.innerHTML = `<p class="italic text-gray-400">No new notifications.</p>`;
    }
});