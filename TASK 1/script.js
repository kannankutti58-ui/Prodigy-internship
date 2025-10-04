function showLogin() {
  document.getElementById("signup").classList.add("hidden");
  document.getElementById("login").classList.remove("hidden");
}

function showSignup() {
  document.getElementById("login").classList.add("hidden");
  document.getElementById("signup").classList.remove("hidden");
}

function signup() {
  const username = document.getElementById("signup-username").value;
  const password = document.getElementById("signup-password").value;

  if (username && password) {
    const hashedPassword = btoa(password); // simple hash for demo
    localStorage.setItem(username, hashedPassword);
    alert("✅ Signup successful! Please login.");
    showLogin();
  } else {
    alert("⚠️ Please fill all fields.");
  }
}

function login() {
  const username = document.getElementById("login-username").value;
  const password = document.getElementById("login-password").value;
  const storedPassword = localStorage.getItem(username);

  if (storedPassword && storedPassword === btoa(password)) {
    sessionStorage.setItem("loggedInUser", username);
    document.getElementById("login").classList.add("hidden");
    document.getElementById("dashboard").classList.remove("hidden");
    document.getElementById("user-display").textContent = username;
  } else {
    alert("❌ Invalid credentials!");
  }
}

function logout() {
  sessionStorage.removeItem("loggedInUser");
  document.getElementById("dashboard").classList.add("hidden");
  document.getElementById("login").classList.remove("hidden");
}
