const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particles = [];
let particleCount = calculateParticleCount();

class Particle {
    constructor() {
        this.reset();
        this.y = Math.random() * canvas.height;
        this.fadeDelay = Math.random() * 600 + 100;
        this.fadeStart = Date.now() + this.fadeDelay;
        this.fadingOut = false;
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.speed = Math.random() / 5 + 0.1;
        this.opacity = 1;
        this.fadeDelay = Math.random() * 600 + 100;
        this.fadeStart = Date.now() + this.fadeDelay;
        this.fadingOut = false;
    }

    update() {
        this.y -= this.speed;
        if (this.y < 0) {
            this.reset();
        }

        if (!this.fadingOut && Date.now() > this.fadeStart) {
            this.fadingOut = true;
        }

        if (this.fadingOut) {
            this.opacity -= 0.008;
            if (this.opacity <= 0) {
                this.reset();
            }
        }
    }

    draw() {
        ctx.fillStyle = `rgba(${255 - (Math.random() * 255/2)}, 255, 255, ${this.opacity})`;
        ctx.fillRect(this.x, this.y, 0.4, Math.random() * 2 + 1);
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });
    requestAnimationFrame(animate);
}

function calculateParticleCount() {
    return Math.floor((canvas.width * canvas.height) / 6000);
}

function onResize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    particleCount = calculateParticleCount();
    initParticles();
}

window.addEventListener('resize', onResize);

initParticles();
animate();
console.clear();

// Pricing cards overlay effect
const cardsContainer = document.querySelector(".cards");
const cardsContainerInner = document.querySelector(".cards__inner");
const cards = Array.from(document.querySelectorAll(".card"));
const overlay = document.querySelector(".overlay");

const applyOverlayMask = (e) => {
    const overlayEl = e.currentTarget;
    const x = e.pageX - cardsContainer.offsetLeft;
    const y = e.pageY - cardsContainer.offsetTop;

    overlayEl.style = `--opacity: 1; --x: ${x}px; --y:${y}px;`;
};

const createOverlayCta = (overlayCard, ctaEl) => {
    const overlayCta = document.createElement("div");
    overlayCta.classList.add("cta");
    overlayCta.textContent = ctaEl.textContent;
    overlayCta.setAttribute("aria-hidden", true);
    overlayCard.append(overlayCta);
};

const observer = new ResizeObserver((entries) => {
    entries.forEach((entry) => {
        const cardIndex = cards.indexOf(entry.target);
        let width = entry.borderBoxSize[0].inlineSize;
        let height = entry.borderBoxSize[0].blockSize;
        if (cardIndex >= 0) {
            overlay.children[cardIndex].style.width = `${width}px`;
            overlay.children[cardIndex].style.height = `${height}px`;
        }
    });
});

cards.forEach((card) => {
    const ctaEl = card.querySelector(".cta");
    if (ctaEl) {
        const clone = ctaEl.cloneNode(true);
        overlay.append(clone);
    } else {
        const placeholder = document.createElement("div");
        placeholder.classList.add("cta");
        placeholder.setAttribute("aria-hidden", "true");
        overlay.append(placeholder);
    }
    observer.observe(card);
});

cardsContainer.addEventListener("pointermove", applyOverlayMask);

// Light/Dark mode toggle
const toggleBtn = document.querySelector('.light-dark-toggle');
toggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const icon = toggleBtn.querySelector('i');
    if (document.body.classList.contains('light-mode')) {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    } else {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    }
});

// ==== 3D Circle Carousel Logic ====
(function(){
  const stage = document.querySelector('.circle-stage');
  const carousel = document.getElementById('circleCarousel');
  const cards = Array.from(carousel.querySelectorAll('.circle-card'));
  if(!stage || !carousel || !cards.length) return;

  const n = cards.length;
  const step = 360 / n;
  let angle = 0;
  let radius = 420; // will be recalculated responsively

  function computeRadius(){
    const w = stage.clientWidth;
    const cardW = cards[0].offsetWidth || 280;
    // تقريب نصف القطر حسب العرض المتاح وعدد الكروت
    const rByWidth = Math.max(260, w / 2.4);
    const rByCount = Math.max(260, (cardW) / (2 * Math.tan(Math.PI / n)) + 80);
    return Math.min(520, Math.max(300, Math.min(rByWidth, rByCount)));
  }

  function distribute(){
    radius = computeRadius();
    cards.forEach((card, i) => {
      const a = i * step;
      card.style.transform = `rotateY(${a}deg) translateZ(${radius}px)`;
    });
    updateFront();
  }

  function updateFront(){
    // حدّد أقرب كارت لزاوية المواجهة (0deg بعد دوران الكونتينر)
    let frontIndex = 0;
    let closest = 999;
    cards.forEach((card, i) => {
      const current = ((i * step + angle) % 360 + 360) % 360;
      const dist = Math.min(Math.abs(current), 360 - Math.abs(current));
      if(dist < closest){ closest = dist; frontIndex = i; }
      card.classList.remove('is-front');
      card.style.opacity = 0.65;
      card.style.zIndex = 1;
      card.style.transform = `rotateY(${i*step}deg) translateZ(${radius}px)`;
      const inner = card.querySelector('.card-inner');
      inner && inner.classList.remove('is-flipped');
    });
    const frontCard = cards[frontIndex];
    if(frontCard){
      frontCard.classList.add('is-front');
      frontCard.style.opacity = 1;
      frontCard.style.zIndex = 5;
      frontCard.style.transform = `rotateY(${frontIndex*step}deg) translateZ(${radius+20}px)`;
    }
  }

  function rotate(dir){
    angle += dir * step;
    carousel.style.transform = `rotateY(${angle}deg)`;
    setTimeout(updateFront, 320);
  }

  // أزرار التنقل
  const prev = stage.querySelector('.prev');
  const next = stage.querySelector('.next');
  prev && prev.addEventListener('click', () => rotate(1));
  next && next.addEventListener('click', () => rotate(-1));

  // اقلب الكارت عند الضغط إذا كان أمامي، وإلا لف عليه
  cards.forEach((card, i) => {
    const inner = card.querySelector('.card-inner');
    card.addEventListener('click', () => {
      const current = ((i * step + angle) % 360 + 360) % 360;
      const dist = Math.min(Math.abs(current), 360 - Math.abs(current));
      if(dist > step/2){
        const forwardSteps = Math.round((current)/step);
        angle -= forwardSteps * step;
        carousel.style.transform = `rotateY(${angle}deg)`;
        setTimeout(updateFront, 320);
      }else{
        inner && inner.classList.toggle('is-flipped');
      }
    });
  });

  // مفاتيح الاتجاه
  stage.addEventListener('keydown', (e) => {
    if(e.key === 'ArrowLeft'){ rotate(1); }
    if(e.key === 'ArrowRight'){ rotate(-1); }
  });
  stage.tabIndex = 0;

  // استجابة للحجم
  const ro = new ResizeObserver(() => { distribute(); });
  ro.observe(stage);

  distribute();
})();








