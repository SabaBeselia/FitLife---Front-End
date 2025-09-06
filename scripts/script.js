
document.addEventListener("DOMContentLoaded", function () {

  if (document.getElementById("loadingScreen")) {
    initializeLandingPage();
  }
});

function initializeLandingPage() {

  window.addEventListener("load", () => {
    const loadingScreen = document.getElementById("loadingScreen");
    if (loadingScreen) {
      setTimeout(() => {
        loadingScreen.classList.add("hidden");
      }, 1500);
    }
  });

  window.addEventListener("scroll", () => {
    const scrollIndicator = document.getElementById("scrollIndicator");
    if (scrollIndicator) {
      const scrolled =
        (window.scrollY /
          (document.documentElement.scrollHeight - window.innerHeight)) *
        100;
      scrollIndicator.style.width = scrolled + "%";
    }
  });


  window.addEventListener("scroll", () => {
    const navbar = document.getElementById("navbar");
    if (navbar) {
      if (window.scrollY > 100) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    }
  });


  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const mobileNavClose = document.getElementById("mobileNavClose");
  let mobileMenuOpen = false;

  if (mobileMenuBtn && mobileNav) {
    function openMobileMenu() {
      mobileMenuOpen = true;
      mobileNav.classList.add("active");
      mobileMenuBtn.innerHTML = "✕";
      document.body.style.overflow = "hidden";
    }

    function closeMobileMenu() {
      mobileMenuOpen = false;
      mobileNav.classList.remove("active");
      mobileMenuBtn.innerHTML = "☰";
      document.body.style.overflow = "";
    }

    mobileMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (mobileMenuOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });


    if (mobileNavClose) {
      mobileNavClose.addEventListener("click", (e) => {
        e.stopPropagation();
        closeMobileMenu();
      });
    }


    mobileNav.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        closeMobileMenu();
      }
    });


    document.addEventListener("click", (e) => {
      if (
        mobileMenuOpen &&
        !mobileNav.contains(e.target) &&
        !mobileMenuBtn.contains(e.target)
      ) {
        closeMobileMenu();
      }
    });


    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        closeMobileMenu();
      }
    });
  }


  const animateElements = document.querySelectorAll(".animate-on-scroll");
  if (animateElements.length > 0) {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animated");
        }
      });
    }, observerOptions);

    animateElements.forEach((el) => {
      observer.observe(el);
    });
  }


  function animateCounter(element, target) {
    let count = 0;
    const increment = target / 100;
    const timer = setInterval(() => {
      count += increment;
      if (count >= target) {
        element.textContent =
          target.toLocaleString() +
          (target === 50000
            ? "+"
            : target === 2000000
            ? "+"
            : target === 750000
            ? "+"
            : "");
        clearInterval(timer);
      } else {
        element.textContent = Math.floor(count).toLocaleString();
      }
    }, 20);
  }


  const statsSection = document.querySelector(".stats");
  if (statsSection) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const counters = entry.target.querySelectorAll("[data-count]");
            counters.forEach((counter) => {
              const target = parseInt(counter.dataset.count);
              animateCounter(counter, target);
            });
            statsObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    statsObserver.observe(statsSection);
  }


  function createGeometricShapes() {
    const container = document.getElementById("geometricShapes");
    if (!container) return;

    const shapes = ["circle", "triangle", "square"];
    const shapeCount = 15;

    for (let i = 0; i < shapeCount; i++) {
      const shape = document.createElement("div");
      const shapeType = shapes[Math.floor(Math.random() * shapes.length)];
      const size = Math.random() * 60 + 20;

      shape.className = `shape ${shapeType}`;
      shape.style.width = size + "px";
      shape.style.height = size + "px";
      shape.style.left = Math.random() * 100 + "%";
      shape.style.animationDelay = Math.random() * 20 + "s";
      shape.style.animationDuration = Math.random() * 8 + 12 + "s";

      container.appendChild(shape);
    }
  }


  function createFloatingParticles() {
    const container = document.getElementById("floatingParticles");
    if (!container) return;

    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("div");
      particle.className = "particle";
      particle.style.left = Math.random() * 100 + "%";
      particle.style.top = Math.random() * 100 + "%";
      particle.style.animationDelay = Math.random() * 8 + "s";
      particle.style.animationDuration = Math.random() * 4 + 6 + "s";

      container.appendChild(particle);
    }
  }


  createGeometricShapes();
  createFloatingParticles();


  const token = localStorage.getItem("authToken");
  if (token) {
    window.location.href = "dashboard.html";
  }


  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });


  document.addEventListener("mousemove", (e) => {
    const particles = document.querySelectorAll(".particle");
    const shapes = document.querySelectorAll(".shape");

    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;

    particles.forEach((particle, index) => {
      const speed = ((index % 3) + 1) * 0.5;
      particle.style.transform = `translate(${x * speed * 10}px, ${
        y * speed * 10
      }px)`;
    });

    shapes.forEach((shape, index) => {
      const speed = ((index % 2) + 1) * 0.3;
      shape.style.transform += ` translate(${x * speed * 5}px, ${
        y * speed * 5
      }px)`;
    });
  });
}
