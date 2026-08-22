// ===========================
// PARTICLE / STAR BACKGROUND
// ===========================
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
let W, H, stars = [], scrollY = 0;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

// Create subtle gold/warm star particles
class Star {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.r = Math.random() * 1.2 + 0.2;
    this.alpha = Math.random() * 0.5 + 0.05;
    this.twinkle = Math.random() * 0.015 + 0.003;
    this.dir = 1;
    this.vy = (Math.random() - 0.5) * 0.08;
    this.vx = (Math.random() - 0.5) * 0.05;
    // Mostly white/silver, some gold-ish
    const isGold = Math.random() > 0.7;
    this.color = isGold ? `201,168,76` : `220,210,195`;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy - scrollY * 0.00008;
    this.alpha += this.twinkle * this.dir;
    if (this.alpha > 0.65 || this.alpha < 0.03) this.dir *= -1;
    if (this.x < 0) this.x = W;
    if (this.x > W) this.x = 0;
    if (this.y < 0) this.y = H;
    if (this.y > H) this.y = 0;
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
    ctx.fill();
  }
}

// Create 200 stars
for (let i = 0; i < 200; i++) stars.push(new Star());

// Gold dust lines (thin, sparse)
class DustLine {
  constructor() { this.reset(); }
  reset() {
    this.x1 = Math.random() * W;
    this.y1 = Math.random() * H;
    this.len = Math.random() * 120 + 40;
    this.angle = Math.random() * Math.PI * 2;
    this.alpha = 0;
    this.maxAlpha = Math.random() * 0.06 + 0.01;
    this.speed = Math.random() * 0.004 + 0.002;
    this.life = 0;
    this.maxLife = Math.random() * 200 + 100;
    this.fadeIn = 0.02;
  }
  update() {
    this.life++;
    if (this.life < this.maxLife * 0.3) {
      this.alpha = Math.min(this.alpha + this.fadeIn, this.maxAlpha);
    } else {
      this.alpha = Math.max(this.alpha - this.fadeIn * 0.5, 0);
    }
    if (this.life >= this.maxLife) this.reset();
  }
  draw() {
    if (this.alpha <= 0) return;
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(
      this.x1 + Math.cos(this.angle) * this.len,
      this.y1 + Math.sin(this.angle) * this.len
    );
    ctx.strokeStyle = `rgba(201,168,76,${this.alpha})`;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }
}

const dustLines = [];
for (let i = 0; i < 12; i++) dustLines.push(new DustLine());

// Animate loop
function animate() {
  ctx.clearRect(0, 0, W, H);

  // Very subtle dark vignette
  const vg = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  // Stars
  stars.forEach(s => { s.update(); s.draw(); });

  // Dust lines
  dustLines.forEach(d => { d.update(); d.draw(); });

  requestAnimationFrame(animate);
}
animate();

// ===========================
// SCROLL EFFECTS
// ===========================
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  scrollY = window.scrollY;

  // Navbar scroll effect
  if (scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ===========================
// REVEAL ON SCROLL
// ===========================
const revealEls = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      // Find siblings and stagger
      const siblings = entry.target.parentElement.querySelectorAll('.reveal:not(.visible)');
      let idx = 0;
      siblings.forEach((s, i) => { if (s === entry.target) idx = i; });
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, idx * 90);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

revealEls.forEach(el => revealObs.observe(el));

// ===========================
// COUNTER ANIMATION
// ===========================
function animateNum(el, target, dur = 2000) {
  let start = 0;
  const step = target / (dur / 16);
  const iv = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = Math.floor(start);
    if (start >= target) clearInterval(iv);
  }, 16);
}

const counterObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('[data-target]').forEach(el => {
        animateNum(el, parseInt(el.dataset.target));
      });
      counterObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.hero-stats-bar, .impact-grid').forEach(el => {
  counterObs.observe(el);
});

// ===========================
// COUNTDOWN TIMER
// ===========================
// Target: Sep 14, 2025
const targetDate = new Date('2025-09-14T00:00:00');

function updateCountdown() {
  const now = new Date();
  let diff = targetDate - now;

  if (diff < 0) diff = 0;

  const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins  = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const secs  = Math.floor((diff % (1000 * 60)) / 1000);

  const pad = n => String(n).padStart(2, '0');
  document.getElementById('cd-days').textContent  = pad(days);
  document.getElementById('cd-hours').textContent = pad(hours);
  document.getElementById('cd-mins').textContent  = pad(mins);
  document.getElementById('cd-secs').textContent  = pad(secs);
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ===========================
// HAMBURGER MENU
// ===========================
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

// Close mobile menu on link click
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ===========================
// SMOOTH SCROLL
// ===========================
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ===========================
// FORM SUBMIT
// ===========================
function handleSubmit(e) {
  e.preventDefault();
  const toast = document.getElementById('toast');
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
  e.target.reset();
}

// ===========================
// PARALLAX HERO BG TEXT
// ===========================
const heroBgText = document.querySelector('.hero-bg-text');
const impactBgText = document.querySelector('.impact-bg-text');

window.addEventListener('scroll', () => {
  const sy = window.scrollY;
  if (heroBgText) {
    heroBgText.style.transform = `translate(-50%, calc(-52% + ${sy * 0.15}px))`;
  }
  if (impactBgText) {
    const rect = impactBgText.parentElement.getBoundingClientRect();
    const offset = rect.top * 0.1;
    impactBgText.style.transform = `translate(-50%, calc(-50% + ${offset}px))`;
  }
});

// ===========================
// HORIZONTAL SCROLL — Summits
// (Drag to scroll on desktop)
// ===========================
const summitsWrap = document.querySelector('.summits-scroll-wrap');
if (summitsWrap) {
  let isDown = false, startX, scrollLeft;
  summitsWrap.addEventListener('mousedown', e => {
    isDown = true;
    summitsWrap.style.cursor = 'grabbing';
    startX = e.pageX - summitsWrap.offsetLeft;
    scrollLeft = summitsWrap.scrollLeft;
  });
  summitsWrap.addEventListener('mouseleave', () => { isDown = false; summitsWrap.style.cursor = 'default'; });
  summitsWrap.addEventListener('mouseup', () => { isDown = false; summitsWrap.style.cursor = 'grab'; });
  summitsWrap.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - summitsWrap.offsetLeft;
    summitsWrap.scrollLeft = scrollLeft - (x - startX) * 1.5;
  });
  summitsWrap.style.cursor = 'grab';
}

// ===========================
// EVENT ROWS — hover line
// ===========================
document.querySelectorAll('.event-row').forEach(row => {
  row.addEventListener('mouseenter', () => {
    row.style.transition = 'all 0.3s ease';
  });
});

console.log('%c CodeX Club 🚀 ', 'background:#0e0e0e;color:#c9a84c;font-size:16px;font-family:serif;padding:8px 16px;border:1px solid #c9a84c;border-radius:4px;');
