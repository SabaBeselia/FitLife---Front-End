const API_BASE_URL = "https://localhost:7293/api";
let authToken = localStorage.getItem("authToken");
let currentUser = null;


function createFloatingParticles() {
  const container = document.getElementById("floatingParticles");
  const particleCount = 40;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.top = Math.random() * 100 + "%";
    particle.style.animationDelay = Math.random() * 15 + "s";
    particle.style.animationDuration = Math.random() * 8 + 12 + "s";

    container.appendChild(particle);
  }
}


createFloatingParticles();

function parseJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );

    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error("Error parsing JWT:", e);
    return null;
  }
}

if (!authToken) {
  window.location.href = "login.html";
}


window.onload = async () => {
  await loadUserProfile();
  await loadDashboardData();
};


async function apiRequest(endpoint, method = "GET", body = null) {
  const decoded = parseJwt(authToken);
  const token = localStorage.getItem("authToken");
  const options = {
    method: method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}${endpoint}?userId=${decoded.nameid}`,
      options
    );
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "API request failed");
    }

    return data;
  } catch (error) {
    throw error;
  }
}


async function loadUserProfile() {
  try {
    const response = await apiRequest("/User/profile");
    if (response.success) {
      currentUser = response.data;
      document.getElementById(
        "userName"
      ).textContent = `${currentUser.firstName} ${currentUser.lastName}`;
      document.getElementById("userAvatar").textContent =
        currentUser.firstName[0] + currentUser.lastName[0];


      document.getElementById("profileFirstName").value = currentUser.firstName;
      document.getElementById("profileLastName").value = currentUser.lastName;
      document.getElementById("profileEmail").value = currentUser.email;
      document.getElementById("profileHeight").value = currentUser.height;
      document.getElementById("profileWeight").value = currentUser.weight;
      document.getElementById("profileActivity").value =
        currentUser.activityLevel;


      document.getElementById("currentWeight").textContent = currentUser.weight;
      document.getElementById("bmi").textContent = currentUser.bmi;
      document.getElementById("profileBMR").textContent = currentUser.bmr;
      document.getElementById("profileTDEE").textContent = currentUser.tdee;
      document.getElementById("dailyCalories").textContent = Math.round(
        currentUser.tdee
      );
    }
  } catch (error) {
    showAlert("Failed to load profile", "danger");
  }
}


async function loadDashboardData() {
  try {
    const response = await apiRequest("/dashboard");
    if (response.success) {
      const data = response.data;


      if (data.todayStats) {
        document.getElementById("caloriesConsumed").textContent = Math.round(
          data.todayStats.caloriesConsumed
        );
        document.getElementById("caloriesBurned").textContent = Math.round(
          data.todayStats.caloriesBurned
        );
        document.getElementById("exerciseTime").textContent =
          data.todayStats.exerciseMinutes;
      }


      if (data.weeklyStats) {
        document.getElementById("weeklyWorkouts").textContent =
          data.weeklyStats.totalWorkouts;
      }


      if (data.activeGoals) {
        displayActiveGoals(data.activeGoals);
      }
    }
  } catch (error) {
    console.error("Dashboard load error:", error);
  }


  await loadExercises();
  await loadFoodEntries();
}


async function loadExercises() {
  try {
    const response = await apiRequest("/exercise");
    if (response.success) {
      const tbody = document.getElementById("exerciseList");
      if (response.data.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="7" style="text-align: center;">No exercises recorded yet</td></tr>';
        return;
      }

      tbody.innerHTML = response.data
        .map(
          (exercise) => `
                        <tr>
                            <td>${exercise.name}</td>
                            <td>${exercise.category}</td>
                            <td>${exercise.duration} min</td>
                            <td>${
                              exercise.sets > 0
                                ? `${exercise.sets} x ${exercise.reps}`
                                : "-"
                            }</td>
                            <td>${
                              exercise.weight > 0
                                ? `${exercise.weight} kg`
                                : "-"
                            }</td>
                            <td>${Math.round(
                              exercise.totalCaloriesBurned
                            )} kcal</td>
                            <td>${new Date(
                              exercise.date
                            ).toLocaleDateString()}</td>
                        </tr>
                    `
        )
        .join("");
    }
  } catch (error) {
    console.error("Load exercises error:", error);
  }
}

async function loadFoodEntries() {
  try {
    const response = await apiRequest("/nutrition/food-entries");
    if (response.success) {
      const tbody = document.getElementById("foodList");
      if (response.data.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="8" style="text-align: center;">No food entries recorded yet</td></tr>';
        return;
      }

      tbody.innerHTML = response.data
        .map(
          (food) => `
                        <tr>
                            <td>${food.foodName}</td>
                            <td>${food.quantity} ${food.unit}</td>
                            <td>${Math.round(food.calories)} kcal</td>
                            <td>${food.protein}g</td>
                            <td>${food.carbs}g</td>
                            <td>${food.fat}g</td>
                            <td>${food.mealType}</td>
                            <td>${new Date(food.date).toLocaleDateString()}</td>
                        </tr>
                    `
        )
        .join("");
    }
  } catch (error) {
    console.error("Load food entries error:", error);
  }
}


async function addExercise(event) {
  event.preventDefault();

  const exerciseData = {
    name: document.getElementById("exerciseName").value,
    category: document.getElementById("exerciseCategory").value,
    duration: parseInt(document.getElementById("exerciseDuration").value),
    sets: parseInt(document.getElementById("exerciseSets").value) || 0,
    reps: parseInt(document.getElementById("exerciseReps").value) || 0,
    weight: parseFloat(document.getElementById("exerciseWeight").value) || 0,
    date: new Date().toISOString(),
    description: "",
    muscleGroup: "",
    caloriesPerMinute: 0,
  };

  try {
    const response = await apiRequest("/exercise", "POST", exerciseData);
    if (response.success) {
      showAlert("Exercise added successfully!", "success");
      hideExerciseForm();
      document.getElementById("exerciseForm").querySelector("form").reset();
      await loadExercises();
      await loadDashboardData();
    }
  } catch (error) {
    showAlert("Failed to add exercise", "danger");
  }
}


async function addFood(event) {
  event.preventDefault();

  const foodData = {
    foodName: document.getElementById("foodName").value,
    quantity: parseFloat(document.getElementById("foodQuantity").value),
    unit: document.getElementById("foodUnit").value,
    calories: parseFloat(document.getElementById("foodCalories").value),
    protein: parseFloat(document.getElementById("foodProtein").value) || 0,
    carbs: parseFloat(document.getElementById("foodCarbs").value) || 0,
    fat: parseFloat(document.getElementById("foodFat").value) || 0,
    fiber: 0,
    mealType: document.getElementById("mealType").value,
    date: new Date().toISOString(),
  };

  try {
    const response = await apiRequest(
      "/nutrition/food-entries",
      "POST",
      foodData
    );
    if (response.success) {
      showAlert("Food entry added successfully!", "success");
      hideFoodForm();
      document.getElementById("foodForm").querySelector("form").reset();
      await loadFoodEntries();
      await loadDashboardData();
    }
  } catch (error) {
    showAlert("Failed to add food entry", "danger");
  }
}


async function updateProfile(event) {
  event.preventDefault();

  const profileData = {
    ...currentUser,
    firstName: document.getElementById("profileFirstName").value,
    lastName: document.getElementById("profileLastName").value,
    height: parseFloat(document.getElementById("profileHeight").value),
    weight: parseFloat(document.getElementById("profileWeight").value),
    activityLevel: document.getElementById("profileActivity").value,
  };

  try {
    const response = await apiRequest("/user/profile", "PUT", profileData);
    if (response.success) {
      showAlert("Profile updated successfully!", "success");
      await loadUserProfile();
      await loadDashboardData();
    }
  } catch (error) {
    showAlert("Failed to update profile", "danger");
  }
}


function showSection(sectionName) {

  document.querySelectorAll(".content-section").forEach((section) => {
    section.classList.remove("active");
  });


  document.getElementById(sectionName).classList.add("active");


  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.remove("active");
  });
  event.target.classList.add("active");


  const titles = {
    overview: "Dashboard Overview",
    exercises: "Exercise Tracking",
    nutrition: "Nutrition Tracking",
    goals: "My Goals",
    profile: "My Profile",
  };
  document.getElementById("pageTitle").textContent =
    titles[sectionName] || "Dashboard";


  document.getElementById("sidebar").classList.remove("active");
}

function showExerciseForm() {
  document.getElementById("exerciseForm").style.display = "block";
}

function hideExerciseForm() {
  document.getElementById("exerciseForm").style.display = "none";
}

function showFoodForm() {
  document.getElementById("foodForm").style.display = "block";
}

function hideFoodForm() {
  document.getElementById("foodForm").style.display = "none";
}

function showGoalForm() {
  document.getElementById("goalForm").style.display = "block";
}

function hideGoalForm() {
  document.getElementById("goalForm").style.display = "none";
}


function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("active");
}


function showAlert(message, type) {
  const alertContainer = document.getElementById("alertContainer");
  const alert = document.createElement("div");
  alert.className = `alert alert-${type}`;
  alert.textContent = message;
  alert.style.display = "block";

  alertContainer.innerHTML = "";
  alertContainer.appendChild(alert);

  setTimeout(() => {
    alert.style.display = "none";
  }, 5000);
}


function logout() {
  localStorage.removeItem("authToken");
  localStorage.removeItem("userEmail");
  window.location.href = "login.html";
}


document
  .getElementById("goalDate")
  ?.setAttribute("min", new Date().toISOString().split("T")[0]);
