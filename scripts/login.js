const API_BASE_URL = "http://localhost:5276/api";

document.addEventListener("DOMContentLoaded", function () {

  if (localStorage.getItem("authToken")) {
    window.location.href = "dashboard.html";
  }

  initializeLogin();
});


function initializeLogin() {

  createFloatingShapes();
  createFloatingParticles();

 
  initializePasswordToggle();


  initializeFormSubmission();

  initializeMouseParallax();


  initializeInputAnimations();
}


function createFloatingShapes() {
  const container = document.getElementById("floatingShapes");
  const shapes = ["small", "medium", "large"];
  const shapeCount = 12;

  for (let i = 0; i < shapeCount; i++) {
    const shape = document.createElement("div");
    const shapeType = shapes[Math.floor(Math.random() * shapes.length)];

    shape.className = `shape ${shapeType}`;
    shape.style.left = Math.random() * 100 + "%";
    shape.style.animationDelay = Math.random() * 18 + "s";
    shape.style.animationDuration = Math.random() * 6 + 12 + "s";

    container.appendChild(shape);
  }
}


function createFloatingParticles() {
  const container = document.getElementById("floatingParticles");
  const particleCount = 25;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.top = Math.random() * 100 + "%";
    particle.style.animationDelay = Math.random() * 10 + "s";
    particle.style.animationDuration = Math.random() * 5 + 8 + "s";

    container.appendChild(particle);
  }
}


createFloatingShapes();
createFloatingParticles();


function initializePasswordToggle() {
  const passwordToggle = document.getElementById("passwordToggle");
  const passwordInput = document.getElementById("password");

  if (passwordToggle && passwordInput) {
    passwordToggle.addEventListener("click", () => {
      const type =
        passwordInput.getAttribute("type") === "password" ? "text" : "password";
      passwordInput.setAttribute("type", type);


      const svg = passwordToggle.querySelector("svg");
      if (type === "password") {
        svg.innerHTML = `
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        `;
      } else {
        svg.innerHTML = `
                            <path d="m9.88 9.88a3 3 0 1 0 4.24 4.24"/>
                            <path d="m10.73 5.08-1.17.73-1.17.73a10.99 10.99 0 0 0-7.39 6.16s4 8 11 8a13.16 13.16 0 0 0 4.49-.77"/>
                            <path d="M6.61 6.61 17.39 17.39"/>
                        `;
      }
    });
  }
}


function initializeFormSubmission() {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", handleFormSubmission);
  }
}

async function handleFormSubmission(e) {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const alertBox = document.getElementById("alertBox");
  const submitBtn = document.getElementById("submitBtn");
  const btnText = document.getElementById("btnText");
  const loading = document.getElementById("loading");

  submitBtn.disabled = true;
  btnText.style.display = "none";
  loading.style.display = "block";
  alertBox.style.display = "none";

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok && data.success) {

      localStorage.setItem("authToken", data.data);
      localStorage.setItem("userEmail", email);


      alertBox.className = "alert alert-success";
      alertBox.textContent = "Login successful! Redirecting to dashboard...";
      alertBox.style.display = "block";


      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1500);
    } else {

      alertBox.className = "alert alert-danger";
      alertBox.textContent =
        data.message || "Invalid email or password. Please try again.";
      alertBox.style.display = "block";


      submitBtn.disabled = false;
      btnText.style.display = "block";
      loading.style.display = "none";
    }
  } catch (error) {
    console.error("Login error:", error);
    alertBox.className = "alert alert-danger";
    alertBox.textContent =
      "Connection error. Please check your internet and try again.";
    alertBox.style.display = "block";


    submitBtn.disabled = false;
    btnText.style.display = "block";
    loading.style.display = "none";
  }
}


function initializeMouseParallax() {
  document.addEventListener("mousemove", (e) => {
    const particles = document.querySelectorAll(".particle");
    const shapes = document.querySelectorAll(".shape");

    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;

    particles.forEach((particle, index) => {
      const speed = ((index % 3) + 1) * 0.3;
      particle.style.transform += ` translate(${x * speed * 8}px, ${
        y * speed * 8
      }px)`;
    });

    shapes.forEach((shape, index) => {
      const speed = ((index % 2) + 1) * 0.2;
      shape.style.transform += ` translate(${x * speed * 6}px, ${
        y * speed * 6
      }px)`;
    });
  });
}


function initializeInputAnimations() {
  const inputs = document.querySelectorAll("input");
  inputs.forEach((input) => {
    input.addEventListener("focus", () => {
      input.parentElement.style.transform = "scale(1.02)";
    });

    input.addEventListener("blur", () => {
      input.parentElement.style.transform = "scale(1)";
    });
  });
}
