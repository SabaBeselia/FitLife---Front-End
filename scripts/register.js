const API_BASE_URL = "http://localhost:5276/api";


if (localStorage.getItem("authToken")) {
  window.location.href = "dashboard.html";
}


document.getElementById("dateOfBirth").max = new Date()
  .toISOString()
  .split("T")[0];


function createFloatingShapes() {
  const container = document.getElementById("floatingShapes");
  const shapes = ["circle", "triangle", "square"];
  const sizes = ["small", "medium", "large"];
  const shapeCount = 15;

  for (let i = 0; i < shapeCount; i++) {
    const shape = document.createElement("div");
    const shapeType = shapes[Math.floor(Math.random() * shapes.length)];
    const shapeSize = sizes[Math.floor(Math.random() * sizes.length)];

    shape.className = `shape ${shapeType} ${shapeSize}`;
    shape.style.left = Math.random() * 100 + "%";
    shape.style.animationDelay = Math.random() * 24 + "s";
    shape.style.animationDuration = Math.random() * 8 + 16 + "s";

    container.appendChild(shape);
  }
}


function createFloatingParticles() {
  const container = document.getElementById("floatingParticles");
  const particleCount = 30;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.top = Math.random() * 100 + "%";
    particle.style.animationDelay = Math.random() * 12 + "s";
    particle.style.animationDuration = Math.random() * 6 + 10 + "s";

    container.appendChild(particle);
  }
}


createFloatingShapes();
createFloatingParticles();


const passwordToggle = document.getElementById("passwordToggle");
const passwordInput = document.getElementById("password");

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


document
  .getElementById("registerForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = {
      email: document.getElementById("email").value,
      password: document.getElementById("password").value,
      firstName: document.getElementById("firstName").value,
      lastName: document.getElementById("lastName").value,
      dateOfBirth: document.getElementById("dateOfBirth").value,
      height: parseFloat(document.getElementById("height").value),
      weight: parseFloat(document.getElementById("weight").value),
      gender: document.getElementById("gender").value,
      activityLevel: document.getElementById("activityLevel").value,
    };

    const alertBox = document.getElementById("alertBox");
    const submitBtn = document.getElementById("submitBtn");
    const btnText = document.getElementById("btnText");
    const loading = document.getElementById("loading");


    submitBtn.disabled = true;
    btnText.style.display = "none";
    loading.style.display = "block";
    alertBox.style.display = "none";

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {

        localStorage.setItem("authToken", data.data);
        localStorage.setItem("userEmail", formData.email);


        alertBox.className = "alert alert-success";
        alertBox.textContent =
          "Registration successful! Redirecting to dashboard...";
        alertBox.style.display = "block";


        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 1500);
      } else {

        alertBox.className = "alert alert-danger";
        if (data.errors && data.errors.length > 0) {
          alertBox.textContent = data.errors.join(", ");
        } else {
          alertBox.textContent =
            data.message ||
            "Registration failed. Please check your information and try again.";
        }
        alertBox.style.display = "block";


        submitBtn.disabled = false;
        btnText.style.display = "block";
        loading.style.display = "none";
      }
    } catch (error) {
      console.error("Registration error:", error);
      alertBox.className = "alert alert-danger";
      alertBox.textContent =
        "Connection error. Please check your internet and try again.";
      alertBox.style.display = "block";


      submitBtn.disabled = false;
      btnText.style.display = "block";
      loading.style.display = "none";
    }
  });


document.addEventListener("mousemove", (e) => {
  const particles = document.querySelectorAll(".particle");
  const shapes = document.querySelectorAll(".shape");

  const x = e.clientX / window.innerWidth;
  const y = e.clientY / window.innerHeight;

  particles.forEach((particle, index) => {
    const speed = ((index % 3) + 1) * 0.3;
    particle.style.transform += ` translate(${x * speed * 10}px, ${
      y * speed * 10
    }px)`;
  });

  shapes.forEach((shape, index) => {
    const speed = ((index % 2) + 1) * 0.2;
    shape.style.transform += ` translate(${x * speed * 8}px, ${
      y * speed * 8
    }px)`;
  });
});


const inputs = document.querySelectorAll("input, select");
inputs.forEach((input) => {
  input.addEventListener("focus", () => {
    input.parentElement.style.transform = "scale(1.02)";
  });

  input.addEventListener("blur", () => {
    input.parentElement.style.transform = "scale(1)";
  });
});
