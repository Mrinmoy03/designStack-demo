// --- 1. SMOOTH SCROLL (LENIS) ---
const lenis = new Lenis();
function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// --- 1.1 CINEMATIC PRELOADER ---
function initPreloader() {
  const tl = gsap.timeline();

  // Show Greeting and Tagline
  tl.to(".preloader-greeting", { opacity: 1, y: 0, duration: 1.2, ease: "power4.out" })
    .to(".preloader-tagline", { opacity: 1, y: 0, duration: 1, ease: "power4.out" }, "-=0.6")
    .to(".loader-line", { left: "100%", duration: 2.5, ease: "power1.inOut" }, "-=1");

  // Force visible for a few seconds as requested
  gsap.delayedCall(4, () => {
    exitPreloader();
  });
}

function exitPreloader() {
  const tl = gsap.timeline();

  tl.to(".preloader-content", {
    opacity: 0,
    y: -50,
    scale: 0.95,
    duration: 1,
    ease: "power2.in"
  })
    .to("#preloader", {
      yPercent: -100,
      duration: 1.5,
      ease: "expo.inOut",
      onComplete: () => {
        document.getElementById("preloader").style.display = "none";
        startHeroAnimations();
      }
    }, "-=0.3");
}

function startHeroAnimations() {
  gsap.to("#hero .split-text", { opacity: 1, y: 0, duration: 1.5, stagger: 0.1, ease: "power4.out" });
  gsap.to("#hero .fade-up", { opacity: 1, y: 0, duration: 1.2, delay: 0.5, ease: "power4.out" });
}


initPreloader();


const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector("#webgl-canvas"),
  antialias: true,
  alpha: true,
});
renderer.setSize(window.innerWidth, window.innerHeight);

const geo = new THREE.BufferGeometry();
const posArray = new Float32Array(5000 * 3);
for (let i = 0; i < 15000; i++) posArray[i] = (Math.random() - 0.5) * 20;
geo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));

const mat = new THREE.PointsMaterial({ size: 0.03, color: 0xFF7722, transparent: true, opacity: 0 });
const particles = new THREE.Points(geo, mat);
scene.add(particles);

const starGeo = new THREE.BufferGeometry();
const starCount = 2000;
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 600;
  starPos[i * 3 + 1] = (Math.random() - 0.5) * 600;
  starPos[i * 3 + 2] = (Math.random() - 0.5) * 400 - 100;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.2,
  transparent: true,
  opacity: 0.8
});
const backgroundStars = new THREE.Points(starGeo, starMat);
scene.add(backgroundStars);
camera.position.z = 10;

// Fade In Particles after Hero
gsap.to(mat, {
  opacity: 1,
  scrollTrigger: {
    trigger: "#hero",
    start: "80% top", // Start fading in near end of hero
    end: "bottom top",
    scrub: 1
  }
});

// --- 2.5 BLACK HOLE SUPERNOVA (HERO CENTERPIECE) ---
const supernovaGroup = new THREE.Group();
scene.add(supernovaGroup);

// Function to create gradient texture for Accretion Disk
function createBlackHoleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grd = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
  grd.addColorStop(0, "rgba(0,0,0,0)");
  grd.addColorStop(0.4, "rgba(255, 100, 20, 1)"); // Orange/Red Accretion
  grd.addColorStop(0.8, "rgba(255, 200, 50, 0.4)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

// 1. Black Hole Component (The Progenitor)
const blackHoleGroup = new THREE.Group();

// Event Horizon
const bhGeo = new THREE.SphereGeometry(4, 64, 64); // Increased from 2
const bhMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
const blackHole = new THREE.Mesh(bhGeo, bhMat);
blackHoleGroup.add(blackHole);

// Accretion Disk
const diskGeo = new THREE.RingGeometry(4.2, 12, 64); // Increased from 2.2, 6
const diskMat = new THREE.MeshBasicMaterial({
  map: createBlackHoleTexture(),
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 0.9,
  blending: THREE.AdditiveBlending
});
const accretionDisk = new THREE.Mesh(diskGeo, diskMat);
accretionDisk.rotation.x = Math.PI / 1.7; // Tilt
blackHoleGroup.add(accretionDisk);

// Outer Glow
const glowGeo = new THREE.SphereGeometry(4.5, 32, 32); // Increased from 2.5
const glowMat = new THREE.MeshBasicMaterial({
  color: 0xff4d00,
  transparent: true,
  opacity: 0.2,
  side: THREE.BackSide,
  blending: THREE.AdditiveBlending
});
const blackHoleGlow = new THREE.Mesh(glowGeo, glowMat);
blackHoleGroup.add(blackHoleGlow);

supernovaGroup.add(blackHoleGroup);

// 2. Explosion Particles (Hidden initially)
const expGeo = new THREE.BufferGeometry();
const expCount = 3000;
const expPos = new Float32Array(expCount * 3);
const expColors = new Float32Array(expCount * 3);
const color1 = new THREE.Color(0xff4d00); // Red-Orange
const color2 = new THREE.Color(0xffaa00); // Gold

for (let i = 0; i < expCount; i++) {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos((Math.random() * 2) - 1);
  const r = 10 + Math.random() * 20;

  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);

  expPos[i * 3] = x;
  expPos[i * 3 + 1] = y;
  expPos[i * 3 + 2] = z;

  const mixedColor = color1.clone().lerp(color2, Math.random());
  expColors[i * 3] = mixedColor.r;
  expColors[i * 3 + 1] = mixedColor.g;
  expColors[i * 3 + 2] = mixedColor.b;
}

expGeo.setAttribute('position', new THREE.BufferAttribute(expPos, 3));
expGeo.setAttribute('color', new THREE.BufferAttribute(expColors, 3));

const expMat = new THREE.PointsMaterial({
  size: 0.2,
  vertexColors: true,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const explosionPoints = new THREE.Points(expGeo, expMat);
explosionPoints.scale.set(0.01, 0.01, 0.01);
supernovaGroup.add(explosionPoints);

supernovaGroup.position.set(3, 2, -5);

// --- 3. MATTER.JS: THE INTERACTIVE PHYSICS ---
const { Engine, World, Bodies, Mouse, MouseConstraint } = Matter;
const engine = Engine.create();
const world = engine.world;

// Creating walls relative to viewport
const ground = Bodies.rectangle(
  window.innerWidth / 2,
  window.innerHeight,
  window.innerWidth,
  100,
  { isStatic: true }
);
const leftWall = Bodies.rectangle(
  0,
  window.innerHeight / 2,
  100,
  window.innerHeight,
  { isStatic: true }
);
const rightWall = Bodies.rectangle(
  window.innerWidth,
  window.innerHeight / 2,
  100,
  window.innerHeight,
  { isStatic: true }
);

World.add(world, [ground, leftWall, rightWall]);

const skillDivs = document.querySelectorAll(".physics-box");
const skillBodies = Array.from(skillDivs).map((el, i) => {
  const body = Bodies.rectangle(200 + i * 200, -200 - i * 300, 250, 60, {
    restitution: 0.6,
    frictionAir: 0.05,
    chamfer: { radius: 30 },
  });
  World.add(world, body);
  return { el, body };
});

// Interactive mouse connection
const physicsContainer = document.querySelector("#physics-scene");
const mouse = Mouse.create(physicsContainer);
const mouseConstraint = MouseConstraint.create(engine, {
  mouse: mouse,
  constraint: {
    stiffness: 0.2,
    render: { visible: false }
  }
});
World.add(world, mouseConstraint);

// Sync mouse with scroll
lenis.on('scroll', () => {
  Mouse.setOffset(mouse, { x: 0, y: 0 }); // Matter handles basic offset
});

// Touch support 
if (mouse.element) {
  mouse.element.addEventListener("touchstart", mouse.mousedown, { passive: true });
  mouse.element.addEventListener("touchmove", mouse.mousemove, { passive: true });
  mouse.element.addEventListener("touchend", mouse.mouseup, { passive: true });
}

// Cursor change on hover
Matter.Events.on(mouseConstraint, "mousemove", () => {
  const foundBody = Matter.Query.point(skillBodies.map(sb => sb.body), mouse.position)[0];
  physicsContainer.style.cursor = foundBody ? "grab" : "default";
});
Matter.Events.on(mouseConstraint, "mousedown", () => {
  const foundBody = Matter.Query.point(skillBodies.map(sb => sb.body), mouse.position)[0];
  if (foundBody) physicsContainer.style.cursor = "grabbing";
});
Matter.Events.on(mouseConstraint, "mouseup", () => {
  physicsContainer.style.cursor = "default";
});

// --- 3.5 THEME SWITCHER LOGIC ---
const themeToggle = document.querySelector("#theme-toggle");
const themeDot = document.querySelector(".theme-dot");

const updateThemeColors = () => {
  const isRed = document.body.getAttribute("data-theme") === "red";
  const primaryColor = isRed ? 0xff4d4d : 0xFF7722;

  // Update Three.js particles
  gsap.to(mat.color, {
    r: ((primaryColor >> 16) & 255) / 255,
    g: ((primaryColor >> 8) & 255) / 255,
    b: (primaryColor & 255) / 255,
    duration: 0.8,
    ease: "power2.inOut"
  });
};

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const currentTheme = document.body.getAttribute("data-theme");
    const newTheme = currentTheme === "red" ? "green" : "red";
    // --- Window Transition Animation ---
    const overlay = document.querySelector(".theme-transition-overlay");
    const tl = gsap.timeline();

    tl.to(overlay, {
      opacity: 0.8,
      duration: 0.1,
      ease: "power2.out"
    })
      .add(() => {
        document.body.setAttribute("data-theme", newTheme);
        updateThemeColors();
        ScrollTrigger.refresh();
      })
      .to(overlay, {
        opacity: 0,
        duration: 0.8,
        ease: "power2.inOut"
      });

    // Subtle Camera Shake/Impact (Relative to current position)
    gsap.to(camera.position, {
      y: "+=0.5",
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      ease: "power2.inOut"
    });

    // Animate dot hint
    gsap.fromTo(themeDot,
      { scale: 1.5, opacity: 0.5 },
      { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" }
    );
  });
}

// --- 3.6 MOUSE FOLLOWER ---
const mouseFollower = document.querySelector(".mouse-follower");
let mouseX = 0;
let mouseY = 0;
let followerX = 0;
let followerY = 0;

if (mouseFollower) {
  // Track mouse position
  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Smooth follower animation
  const updateFollower = () => {
    followerX += (mouseX - followerX) * 0.15;
    followerY += (mouseY - followerY) * 0.15;
    mouseFollower.style.left = followerX + "px";
    mouseFollower.style.top = followerY + "px";
    requestAnimationFrame(updateFollower);
  };
  updateFollower();

  // Detect hover on text elements (words, links, buttons, etc.)
  const textElements = document.querySelectorAll("p, h1, h2, h3, h4, h5, h6, a, button, span, div, .word-inner, .section-title, .physics-box");

  textElements.forEach((el) => {
    el.addEventListener("mouseenter", () => {
      mouseFollower.classList.add("hover");
    });
    el.addEventListener("mouseleave", () => {
      mouseFollower.classList.remove("hover");
    });
  });

  // Update follower color on theme change
  const updateFollowerColor = () => {
    const isRed = document.body.getAttribute("data-theme") === "red";
    const primaryColor = isRed ? "#ff4d4d" : "#FF7722";

    gsap.to(mouseFollower, {
      backgroundColor: primaryColor,
      boxShadow: `0 0 20px ${primaryColor}`,
      duration: 0.8,
      ease: "power2.inOut"
    });
  };

  // Watch for theme changes
  const observer = new MutationObserver(() => {
    updateFollowerColor();
  });
  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });

  // Initial follower color
  updateFollowerColor();
}

// --- 4. GSAP: SCROLL ANIMATIONS ---
gsap.registerPlugin(ScrollTrigger);

// Particle Camera Movement (Triggered, not scrubbed, to avoid refresh conflicts)
ScrollTrigger.create({
  trigger: "#interactive-skills",
  start: "top center",
  onEnter: () => {
    gsap.to(camera.position, { x: 2, z: 5, duration: 2, ease: "power2.inOut" });
  },
  onLeaveBack: () => {
    // Return to hero view if scrolling back up
    gsap.to(camera.position, { x: 0, z: 10, duration: 2, ease: "power2.inOut" });
  }
});

// Supernova Animation sequence
const supernovaTL = gsap.timeline({
  scrollTrigger: {
    trigger: "#hero",
    start: "top top",
    end: "bottom top",
    scrub: 0.5,
    onEnter: () => supernovaGroup.visible = true,
    onLeave: () => supernovaGroup.visible = false,
    onEnterBack: () => supernovaGroup.visible = true,
    onLeaveBack: () => supernovaGroup.visible = false
  }
});

// 1. Black Hole collapses
supernovaTL.to(blackHoleGroup.scale, { x: 1.2, y: 1.2, z: 1.2, duration: 0.1 })
  .to(blackHoleGroup.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.2, ease: "power4.in" });

// 2. Explosion expands
supernovaTL.to(explosionPoints.material, { opacity: 1, duration: 0.01 }, "-=0.1")
  .to(explosionPoints.scale, { x: 3, y: 3, z: 3, duration: 1.5, ease: "power1.out" }, "<")
  .to(explosionPoints.rotation, { y: 0.5, duration: 1.5 }, "<")
  // Fade out materials to avoid abrupt disappearance
  .to([diskMat, glowMat], { opacity: 0, duration: 0.1 }, "<")
  .to(blackHoleGroup, { visible: false, duration: 0 }, "<") // Hide BH
  .to(explosionPoints.material, { opacity: 0, duration: 0.5 }, "-=0.5");

// 3. Move group (Simulate fly-through)
supernovaTL.to(supernovaGroup.position, { z: 5, ease: "none", duration: 1 }, 0);

// Nav Year Centering Animation
const navYear = document.querySelector("#nav-year");
if (navYear) {
  // Capture initial position to avoid feedback loop in calculation
  const nav = document.querySelector("nav");
  let targetX = 0;

  const updateTargetX = () => {
    const navWidth = nav.offsetWidth;

    // Save current state
    const originalFontSize = window.getComputedStyle(navYear).fontSize;
    const currentX = gsap.getProperty(navYear, "x");

    // Set to target state to measure
    navYear.style.fontSize = "6rem";
    const rect = navYear.getBoundingClientRect();

    // Calculate natural center at target size
    const naturalLeft = rect.left - currentX;
    const naturalCenter = naturalLeft + rect.width / 2;
    targetX = (navWidth / 2) - naturalCenter + 73;

    // Restore
    navYear.style.fontSize = originalFontSize;
  };

  window.addEventListener("resize", updateTargetX);
  updateTargetX();

  gsap.to(navYear, {
    x: () => targetX,
    color: "var(--primary)",
    fontSize: "1.8rem", // Animate font-size to prevent pixelation    color: "var(--primary)",
    scrollTrigger: {
      trigger: "body",
      start: "top top",
      end: "350px top",
      scrub: 1,
      invalidateOnRefresh: true
    }
  });
}

// Text Splitting Utility
function splitText(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  const text = el.innerText;
  el.innerHTML = text
    .split(" ")
    .map((word) => {
      return `<span class="word-wrapper"><span class="word-inner">${word}</span></span>`;
    })
    .join(" ");
}

// Academy Sticky Highlight Effect
splitText("#academy-motion-text");
const academyTL = gsap.timeline({
  scrollTrigger: {
    trigger: "#academy",
    start: "top 18%",
    end: "+=100%", // Pin for 100vh of scroll
    pin: true,
    scrub: 1,
    anticipatePin: 1
  }
});

academyTL.to("#academy-motion-text .word-inner", {
  opacity: 1,
  stagger: 0.1,
  ease: "power1.inOut"
});

academyTL.to(".academy-signature", {
  opacity: 0.8,
  y: -10,
  duration: 1,
  ease: "power2.out"
}, "-=0.3");

academyTL.to(".academy-grid .physics-box", {
  opacity: 1,
  y: 0,
  duration: 0.5
});

// Extra "beat" at full brightness before unpinning
academyTL.to({}, { duration: 0.3 });

// Text Reveal
document.querySelectorAll(".section").forEach((sec) => {
  const h1 = sec.querySelector("h1");
  const p = sec.querySelector("p:not(#academy-motion-text)"); // Exclude already animated text

  if (h1 && p) {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec,
        start: "top 60%",
        toggleActions: "play none none reverse",
      },
    });

    tl.from(h1, {
      y: 100,
      opacity: 0,
      skewY: 7,
      duration: 1,
      ease: "power4.out",
    }).from(p, { y: 30, opacity: 0, duration: 0.8 }, "-=0.6");
  }
});

// --- 5. THE RENDER LOOP ---
function update() {
  // Optimization: Pause physics when viewing Solar System details
  if (!document.body.classList.contains("planet-focused")) {
    Engine.update(engine);
  }

  // Sync Matter.js with DOM Elements
  skillBodies.forEach((obj) => {
    const { x, y } = obj.body.position;
    const angle = obj.body.angle;
    obj.el.style.transform = `translate(${x - 125}px, ${y - 30
      }px) rotate(${angle}rad)`;
  });

  // Rotate Particles (Faster)
  particles.rotation.y += 0.005;
  particles.rotation.x += 0.002;

  // Rotate Black Hole
  // Rotate Black Hole & Particles
  if (accretionDisk) {
    accretionDisk.rotation.z -= 0.005;
    blackHoleGlow.rotation.y += 0.005;
  }
  if (explosionPoints) {
    explosionPoints.rotation.z += 0.001;
  }

  // Interactive Tilt for Black Hole
  if (blackHoleGroup && blackHoleGroup.visible) {
    const mX = (mouseX / window.innerWidth) * 2 - 1;
    const mY = -(mouseY / window.innerHeight) * 2 + 1;
    blackHoleGroup.rotation.x += (mY * 0.5 - blackHoleGroup.rotation.x) * 0.1;
    blackHoleGroup.rotation.y += (mX * 0.5 - blackHoleGroup.rotation.y) * 0.1;
  }

  renderer.render(scene, camera);
  requestAnimationFrame(update);
}
update();

// Horizontal Scroll Logic
const scrollWrap = document.querySelector(".horizontal-scroll-wrap");
gsap.to(scrollWrap, {
  x: () => -(scrollWrap.scrollWidth - window.innerWidth),
  ease: "none",
  scrollTrigger: {
    trigger: ".horizontal-scroll-container",
    pin: true,
    scrub: 1,
    start: "top top",
    end: () => "+=" + (scrollWrap.scrollWidth - window.innerWidth),
    invalidateOnRefresh: true
  }
});

// Interactive Card Effects
document.querySelectorAll(".glass-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Mouse Shimmer Position
    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);

    // Subtle 3D Tilt
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 25;
    const rotateY = (centerX - x) / 25;

    gsap.to(card, {
      rotateX: rotateX,
      rotateY: rotateY,
      duration: 0.5,
      ease: "power2.out",
    });
  });

  card.addEventListener("mouseleave", () => {
    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.8,
      ease: "elastic.out(1, 0.5)",
    });
  });
});

// Header Blur on Scroll
const nav = document.querySelector("nav");
window.addEventListener("scroll", () => {
  if (window.scrollY > 50) {
    nav.classList.add("nav-scrolled");
  } else {
    nav.classList.remove("nav-scrolled");
  }
});

// Interaction Hint Popup Logic
const hintPopup = document.querySelector(".interaction-hint");
if (hintPopup) {
  gsap.set(hintPopup, { opacity: 0, y: 20 });
  let hintTimeout = null;

  const showHint = () => {
    // Clear any existing timeout
    if (hintTimeout) {
      clearTimeout(hintTimeout);
    }

    gsap.to(hintPopup, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      ease: "power2.out"
    });

    // Auto-hide after 5 seconds
    hintTimeout = setTimeout(() => {
      gsap.to(hintPopup, {
        opacity: 0,
        y: 20,
        duration: 0.4,
        ease: "power2.in"
      });
    }, 5000);
  };

  const hideHint = () => {
    if (hintTimeout) {
      clearTimeout(hintTimeout);
      hintTimeout = null;
    }
    gsap.to(hintPopup, {
      opacity: 0,
      y: 20,
      duration: 0.4,
      ease: "power2.in"
    });
  };

  ScrollTrigger.create({
    trigger: "#interactive-skills",
    start: "top 80%",
    onEnter: showHint,
    onLeave: hideHint,
    onEnterBack: showHint,
    onLeaveBack: hideHint
  });
}

// --- 6. CTA INTERACTION: MAGNETIC & PULSE ---
const magneticBtn = document.querySelector(".magnetic-btn");
const magneticWrap = document.querySelector(".magnetic-wrap");

if (magneticBtn && magneticWrap) {
  magneticWrap.addEventListener("mousemove", (e) => {
    const rect = magneticWrap.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    gsap.to(magneticBtn, {
      x: x * 0.4,
      y: y * 0.4,
      duration: 0.6,
      ease: "power2.out"
    });

    gsap.to(magneticBtn.querySelector(".btn-text"), {
      x: x * 0.2,
      y: y * 0.2,
      duration: 0.6,
      ease: "power2.out"
    });
  });

  magneticWrap.addEventListener("mouseleave", () => {
    gsap.to([magneticBtn, magneticBtn.querySelector(".btn-text")], {
      x: 0,
      y: 0,
      duration: 1,
      ease: "elastic.out(1, 0.3)"
    });
  });
}

// Particle Gravity Well on CTA
ScrollTrigger.create({
  trigger: "#cta-section",
  start: "top 80%",
  onEnter: () => {
    // Pulse particles toward center
    gsap.to(particles.scale, {
      x: 0.5,
      y: 0.5,
      z: 0.5,
      duration: 2,
      ease: "power4.inOut"
    });
    gsap.to(particles.rotation, {
      y: "+=3",
      duration: 3,
      ease: "power2.inOut"
    });
  },
  onLeaveBack: () => {
    gsap.to(particles.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 2,
      ease: "power2.out"
    });
  }
});

// Resize Handling
window.addEventListener("resize", () => {
  // Update Camera
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  // Update Renderer
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Refresh ScrollTrigger
  ScrollTrigger.refresh();
});

// --- 7. DSA 3D ECOSYSTEM ---
const textureLoader = new THREE.TextureLoader();
const fontLoader = new THREE.FontLoader();
const solarGroup = new THREE.Group();
scene.add(solarGroup);

solarGroup.position.set(0, -50, 0);

// Helper: Create Text Texture (Used only for DSA Cube faces)
function createLogoTexture(text, bgColor, textColor) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 512);

  // Border
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 40;
  ctx.strokeRect(0, 0, 512, 512);

  ctx.fillStyle = textColor;
  ctx.font = "bold 150px 'Arial', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 256);

  return new THREE.CanvasTexture(canvas);
}

const techOrbitals = [
  { name: "DSA", radius: 5, distance: 0, speed: 0.002, description: "Design Stack Academy" },
  { name: "HTML", distance: 12, speed: 0.005, color: "#e34c26", description: "Structure" },
  { name: "CSS", distance: 16, speed: 0.004, color: "#264de4", description: "Style" },
  { name: "Ps", distance: 20, speed: 0.003, color: "#31a8ff", description: "Design" },
  { name: "REACT", distance: 26, speed: 0.002, color: "#61dafb", description: "Components" },
  { name: "FIGMA", distance: 32, speed: 0.0015, color: "#00d2ff", description: "Prototyping" }
];

const planetMeshes = [];

// Load Font and Init
fontLoader.load('https://threejs.org/examples/fonts/helvetiker_bold.typeface.json', (font) => {

  techOrbitals.forEach(data => {
    let mesh;

    if (data.name === "DSA") {
      // Central Cube
      const geometry = new THREE.BoxGeometry(7, 7, 7);
      // Darker Red Background, Bright White Text
      const texture = createLogoTexture("DSA", "#660000", "#ffffff");
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        emissiveMap: texture,
        roughness: 0.2,
        metalness: 0.1,
        transparent: true, // Required for fade
        emissive: 0xffffff,
        emissiveIntensity: 1.25
      });
      mesh = new THREE.Mesh(geometry, material);
    } else {
      // 3D Text
      const geometry = new THREE.TextGeometry(data.name, {
        font: font,
        size: 1.5,
        height: 0.5,
        curveSegments: 12,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.02,
        bevelOffset: 0,
        bevelSegments: 5
      });

      geometry.center();

      const material = new THREE.MeshStandardMaterial({
        color: data.color,
        roughness: 0.4,
        metalness: 0.3,
        transparent: true, // Required for fade
        emissive: data.color,
        emissiveIntensity: 0.6
      });

      mesh = new THREE.Mesh(geometry, material);
    }

    mesh.userData = data;
    mesh.position.x = data.distance;

    // Orbit Line
    if (data.distance > 0) {
      const orbitGeo = new THREE.RingGeometry(data.distance - 0.1, data.distance + 0.1, 128);
      const orbitMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        opacity: 0.3,
        transparent: true
      });
      const orbit = new THREE.Mesh(orbitGeo, orbitMat);
      orbit.rotation.x = Math.PI / 2;
      solarGroup.add(orbit);
    }

    solarGroup.add(mesh);
    planetMeshes.push({ mesh, data, angle: Math.random() * Math.PI * 2 });
  });

  // Store original opacities for Solar Group children AFTER they are created
  solarGroup.children.forEach(child => {
    if (child.material) {
      child.userData.origOpacity = child.material.opacity !== undefined ? child.material.opacity : 1;
    }
  });
});

// Force Shader Compilation
renderer.compile(scene, camera);

// Sun Light
const sunLight = new THREE.PointLight(0xffffff, 2, 100);
sunLight.position.set(0, 0, 0);
solarGroup.add(sunLight);

// Ambient Light for Solar System
const solarAmbient = new THREE.AmbientLight(0x404040, 0.5); // Soft white light
solarGroup.add(solarAmbient);

// --- 8. DIGITAL ABSTRACT EARTH (CTA SECTION) ---
const digitalEarthGroup = new THREE.Group();
digitalEarthGroup.position.set(-18, 0, 0);
digitalEarthGroup.visible = false;
digitalEarthGroup.scale.set(0, 0, 0); // Initial scale 0 for zoom-in
scene.add(digitalEarthGroup);

// 1. Holographic Continents (The Core)
// 1. Holographic Continents (The Core)
const holoGeo = new THREE.SphereGeometry(10, 64, 64);
const holoMat = new THREE.MeshBasicMaterial({
  map: textureLoader.load("assets/earth.jpg"),
  color: 0xFF7722, // Reddish Gold
  transparent: true,
  opacity: 0.6,
  blending: THREE.AdditiveBlending,
  side: THREE.FrontSide
});
const holoEarth = new THREE.Mesh(holoGeo, holoMat);
digitalEarthGroup.add(holoEarth);

// 2. Wireframe Network (Outer Shell)
const netGeo = new THREE.IcosahedronGeometry(11, 2);
const netMat = new THREE.LineBasicMaterial({
  color: 0xFF9933, // Lighter Gold
  transparent: true,
  opacity: 0.15, // Subtle connection lines
  blending: THREE.AdditiveBlending
});
const networkSphere = new THREE.LineSegments(new THREE.WireframeGeometry(netGeo), netMat);
digitalEarthGroup.add(networkSphere);

// 3. Floating Data Particles (Sparkles like reference)
const particleCount = 400;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  const r = 11 + Math.random() * 5; // Spread out from surface
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);

  pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  pPos[i * 3 + 2] = r * Math.cos(phi);
}
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const pMat = new THREE.PointsMaterial({
  color: 0xFFaa00, // Sparkly Gold
  size: 0.15,
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending
});
const dataParticles = new THREE.Points(pGeo, pMat);
digitalEarthGroup.add(dataParticles);

// 4. Atmosphere Glow (Outer Rim)
const atmoGeo = new THREE.SphereGeometry(12, 64, 64);
const atmoMat = new THREE.MeshBasicMaterial({
  color: 0xFF4400, // Deep Red/Orange Glow
  transparent: true,
  opacity: 0.1,
  side: THREE.BackSide, // Glow from behind
  blending: THREE.AdditiveBlending
});
const atmosphereGlow = new THREE.Mesh(atmoGeo, atmoMat);
digitalEarthGroup.add(atmosphereGlow);


// Scroll Trigger
gsap.to(digitalEarthGroup.position, {
  x: -18, // Move to Left Side (Further Left)
  y: 0,
  z: -2,
  scrollTrigger: {
    trigger: "#cta-section",
    start: "top 85%", // Start earlier
    end: "bottom center",
    onEnter: () => {
      digitalEarthGroup.visible = true;

      // 1. FOV Punch (Warp Feel)
      gsap.to(camera, {
        fov: 100,
        duration: 2.0,
        ease: "power2.inOut",
        onUpdate: () => camera.updateProjectionMatrix(),
        onComplete: () => {
          gsap.to(camera, { fov: 75, duration: 1.5, onUpdate: () => camera.updateProjectionMatrix() });
        }
      });

      // 2. FLY THROUGH Exit (Scaling UP and moving TOWARDS camera)
      solarGroup.children.forEach(child => {
        if (child.material) {
          gsap.to(child.material, { opacity: 0, duration: 2.0, ease: "power2.inOut" });
        }
      });
      // Move Ecosystem towards camera and scale up
      gsap.to(solarGroup.scale, { x: 5, y: 5, z: 5, duration: 2.5, ease: "power2.inOut" });
      gsap.to(solarGroup.position, { y: -20, z: 150, duration: 2.5, ease: "power2.inOut" });


      // 3. Earth APPROACH (Approach from distance)
      digitalEarthGroup.children.forEach(child => {
        if (child.material) {
          gsap.fromTo(child.material,
            { opacity: 0 },
            { opacity: child.userData.origOpacity || 0.6, duration: 2.5, ease: "power2.inOut" }
          );
        }
      });
      gsap.to(digitalEarthGroup.scale, { x: 1, y: 1, z: 1, duration: 2.5, ease: "power2.out" });

      // Camera Logic
      gsap.to(camera.position, {
        x: 0,
        y: 0,
        z: 22,
        duration: 3,
        overwrite: "auto", // Ensure absolute priority
        ease: "power2.inOut",
        onUpdate: () => camera.lookAt(-5, 0, 0)
      });
    },
    onLeave: () => {
      digitalEarthGroup.visible = false;
    },
    onEnterBack: () => {
      // Scroll UP into section
      digitalEarthGroup.visible = true;
      solarGroup.visible = true; // Need solar group for the fly-out/fly-in logic

      solarGroup.children.forEach(child => {
        if (child.material) {
          gsap.to(child.material, { opacity: 0, duration: 2.5 });
        }
      });
      gsap.to(solarGroup.scale, { x: 5, y: 5, z: 5, duration: 2.5 });
      gsap.to(solarGroup.position, { y: -20, z: 150, duration: 2.5 });

      digitalEarthGroup.children.forEach(child => {
        if (child.material) {
          gsap.to(child.material, { opacity: child.userData.origOpacity || 0.6, duration: 2.5 });
        }
      });
      gsap.to(digitalEarthGroup.scale, { x: 1, y: 1, z: 1, duration: 2.5 });

      gsap.to(camera.position, {
        x: 0,
        y: 0,
        z: 22,
        duration: 3,
        ease: "power2.inOut",
        onUpdate: () => camera.lookAt(-5, 0, 0)
      });
    },
    onLeaveBack: () => {
      // SCROLLING UP leaving the section -> Return to Ecosystem

      // Hide earth once it flies out
      gsap.delayedCall(1.5, () => {
        if (window.scrollY < document.getElementById("cta-section").offsetTop) {
          digitalEarthGroup.visible = false;
        }
      });

      // FOV Reverse Punch
      gsap.to(camera, {
        fov: 100,
        duration: 1.5,
        ease: "power2.inOut",
        onUpdate: () => camera.updateProjectionMatrix(),
        onComplete: () => {
          gsap.to(camera, { fov: 75, duration: 1, onUpdate: () => camera.updateProjectionMatrix() });
        }
      });

      // 1. Zoom OUT & Fade OUT Earth
      digitalEarthGroup.children.forEach(child => {
        if (child.material) {
          gsap.to(child.material, { opacity: 0, duration: 1.5 });
        }
      });
      gsap.to(digitalEarthGroup.scale, { x: 0, y: 0, z: 0, duration: 1.5, ease: "power2.in" });

      // 2. Zoom IN & Fade IN Ecosystem (Fly back from past camera)
      solarGroup.children.forEach(child => {
        if (child.material) {
          gsap.to(child.material, { opacity: child.userData.origOpacity || 1, duration: 2.0, delay: 0.5 });
        }
      });
      gsap.to(solarGroup.scale, { x: 1, y: 1, z: 1, duration: 2.5, delay: 0.2, ease: "power2.out" });
      // Restore Ecosystem Position
      gsap.to(solarGroup.position, { y: -50, z: 0, duration: 2.5, ease: "power2.out" });

      // Restore Solar View
      gsap.to(camera.position, {
        x: 0,
        y: -35,
        z: 40,
        duration: 2.5,
        ease: "power2.inOut",
        onUpdate: () => camera.lookAt(0, -50, 0)
      });
    }
  }
});

// Store original opacities for fade logic
digitalEarthGroup.children.forEach(child => {
  if (child.material) {
    child.userData.origOpacity = child.material.opacity;
    child.material.opacity = 0; // Start hidden
  }
});


// Interaction Logic
const raycaster = new THREE.Raycaster();
const tMouse = new THREE.Vector2();
let focusedPlanet = null;

window.addEventListener('mousemove', (event) => {
  tMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  tMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}, false);

// Zoom to Planet Click
window.addEventListener('click', () => {
  // Only interact if we are viewing the solar system
  if (window.scrollY < window.innerHeight * 2) return; // Simple check, better to use intersection observer or state

  raycaster.setFromCamera(tMouse, camera);
  const intersects = raycaster.intersectObjects(planetMeshes.map(p => p.mesh));

  if (intersects.length > 0) {
    const target = intersects[0].object;
    focusOnPlanet(target);
  }
});

function focusOnPlanet(mesh) {
  focusedPlanet = mesh;
  const data = mesh.userData;

  // Show Info
  const infoPanel = document.getElementById("planet-info");
  document.getElementById("planet-name").innerText = data.name;
  document.getElementById("planet-desc").innerText = data.description || "Exploring the cosmos.";
  infoPanel.classList.add("active");

  // Hide other UI
  document.body.classList.add("planet-focused");
}

document.getElementById("close-planet").addEventListener("click", () => {
  focusedPlanet = null;
  document.getElementById("planet-info").classList.remove("active");
  document.body.classList.remove("planet-focused");

  // Return to overview
  gsap.to(camera.position, {
    x: 0,
    y: -35, // High angle view
    z: 40,
    duration: 1.5,
    ease: "power2.inOut",
    onUpdate: () => camera.lookAt(0, -50, 0)
  });
});


// Solar System Animation Loop (Hook into existing update)
const originalUpdate = update; // Hook into the existing rendering loop logic if possible, or Add to it.
// Actually, 'update' function calls requestAnimationFrame(update). I strictly cannot redefine it easily without breaking re-declaration.
// I will inject the logic into the existing 'update' function or create a parallel loop?
// Parallel loop is bad for performance (double render).
// I should rely on the fact that existing 'update' is running.
// Wait, I cannot modify the 'update' function easily with replace_file_content unless I replace the whole function.
// Let's use a separate animation loop just for logic updates, but NOT for rendering.
// BUT 'update' calls renderer.render(). 
// I SHOULD REPLACE THE 'update' function to include solar system logic.

function updateSolarSystem() {
  planetMeshes.forEach(obj => {
    // Planet Orbit
    obj.angle += obj.data.speed;
    obj.mesh.position.x = Math.cos(obj.angle) * obj.data.distance;
    obj.mesh.position.z = Math.sin(obj.angle) * obj.data.distance;

    // Planet Rotate
    if (obj.data.name !== "DSA") {
      obj.mesh.lookAt(camera.position); // Text faces camera
    } else {
      obj.mesh.rotation.x += 0.005;
      obj.mesh.rotation.y += 0.005;
    }

    // Moons Orbit
    if (obj.moons) {
      obj.moons.forEach(moon => {
        moon.angle += moon.data.speed;
        // Moon position relative to planet
        moon.mesh.position.x = obj.mesh.position.x + Math.cos(moon.angle) * moon.data.distance;
        moon.mesh.position.z = obj.mesh.position.z + Math.sin(moon.angle) * moon.data.distance;
        moon.mesh.rotation.y += 0.01;
      });
    }
  });

  if (focusedPlanet) {
    // Camera follow logic
    const offset = 5; // Distance from planet
    // const targetPos = new THREE.Vector3().copy(focusedPlanet.position).add(solarGroup.position);
    // This is getting complex with world coordinates.
    // Let's keep it simple: if focused, look at planet.

    const targetPos = focusedPlanet.position.clone().add(solarGroup.position);
    const camPos = targetPos.clone().add(new THREE.Vector3(0, 2, 8)); // Offset

    gsap.to(camera.position, {
      x: camPos.x,
      y: camPos.y,
      z: camPos.z,
      duration: 0.1, // Smooth follow
    });
    camera.lookAt(targetPos);
  }

  // Digital Earth Rotate
  if (digitalEarthGroup.visible) {
    digitalEarthGroup.rotation.y += 0.002;

    // Rotate Particles independently
    if (typeof dataParticles !== 'undefined') {
      dataParticles.rotation.y -= 0.001;
      dataParticles.rotation.x += 0.0005;
    }

    // Mouse Tilt
    const targetX = (mouseY - window.innerHeight / 2) * 0.001;
    const targetZ = (mouseX - window.innerWidth / 2) * 0.001;
    digitalEarthGroup.rotation.x += (targetX - digitalEarthGroup.rotation.x) * 0.05;
    digitalEarthGroup.rotation.z += (targetZ - digitalEarthGroup.rotation.z) * 0.05;
  }
}

// Start a separate loop just for logic? No, let's piggyback on a new interval or just requestAnimFrame logic which doesn't render.
// OR, I can use gsap.ticker to run the updates?
gsap.ticker.add(updateSolarSystem);

// ScrollTrigger for Camera to visit Solar System
ScrollTrigger.create({
  trigger: "#solar-system",
  start: "top center",
  end: "bottom center",
  onEnter: () => {
    solarGroup.visible = true;
    // Fade out main particles
    gsap.to(mat, { opacity: 0.1, duration: 1 }); // Use 'mat' directly as defined earlier

    gsap.to(camera.position, {
      x: 0,
      y: -35,
      z: 40,
      duration: 2.5,
      ease: "power3.inOut",
      onUpdate: () => camera.lookAt(0, -50, 0)
    });
  },
  onLeave: () => {
    // Only hide if we aren't moving into CTA which uses solarGroup for transition
    if (window.scrollY > document.getElementById("solar-system").offsetTop + window.innerHeight) {
      // We are moving DOWN. The CTA section handles solarGroup visibility during its transition.
    } else {
      solarGroup.visible = false;
    }
  },
  onEnterBack: () => {
    solarGroup.visible = true;
    // Reset positions just in case
    gsap.to(solarGroup.scale, { x: 1, y: 1, z: 1, duration: 0.1 });
    gsap.to(solarGroup.position, { y: -50, z: 0, duration: 0.1 });
  },
  onLeaveBack: () => {
    solarGroup.visible = false;
    // Fade particles back in
    gsap.to(mat, { opacity: 1, duration: 1 });

    gsap.to(camera.position, {
      x: 2,
      z: 5,
      y: 0, // Reset to original Y logic
      duration: 2,
      ease: "power2.inOut"
    });
    gsap.to(particles.material, { opacity: 1, duration: 1 });
  }
});
