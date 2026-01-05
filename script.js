/* 
 * Cinematic Birthday Portfolio
 * Tech Stack: GSAP + ScrollTrigger + Lenis
 */

// --- STATE MANAGEMENT ---
const state = {
    audioStarted: false,
    textIndex: 0
};

// --- DOM ELEMENTS ---
const dom = {
    loader: document.getElementById('entry-overlay'),
    enterBtn: document.getElementById('enter-btn'),
    audio: document.getElementById('bg-music'),
    galleryItems: document.querySelectorAll('.gallery-item'),
    timelineSvg: document.querySelector('.timeline-draw')
};

// --- 1. INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    initSmoothScroll();
    initLoader();
});

// --- 2. SMOOTH SCROLL (LENIS) ---
// --- 2. SMOOTH SCROLL (LENIS) ---
function initSmoothScroll() {
    if (typeof Lenis === 'undefined') {
        console.warn("Lenis lib not found. Smooth scroll disabled.");
        document.body.style.overflow = "auto";
        return;
    }

    try {
        const lenis = new Lenis({
            duration: 1.5,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: 'vertical',
            gestureDirection: 'vertical',
            smooth: true,
            mouseMultiplier: 1,
            smoothTouch: false,
            touchMultiplier: 2,
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);
    } catch (err) {
        console.error("Lenis init error:", err);
    }
}

// --- 3. LOADER & ENTRY ---
function initLoader() {
    dom.enterBtn.addEventListener('click', () => {
        // A. Handle Audio
        dom.audio.volume = 0.5;
        dom.audio.play().then(() => {
            state.audioStarted = true;
        }).catch(err => console.log("Audio requires interaction"));

        // B. Animate Out Loader
        gsap.to(dom.loader, {
            opacity: 0,
            duration: 1.5,
            ease: "power2.inOut",
            onComplete: () => {
                dom.loader.style.display = 'none';
                initAnimations(); // Start main site animations
            }
        });
    });
}

// --- 4. MAIN ANIMATIONS ---
function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // A. HERO REVEAL (Staggered Text)
    const tlHero = gsap.timeline();
    tlHero.from(".hero-eyebrow", { y: 20, opacity: 0, duration: 1, ease: "power3.out" })
        .from(".hero-title", { y: 100, opacity: 0, duration: 1.5, ease: "power4.out" }, "-=0.8")
        .from(".hero-date", { y: 20, opacity: 0, duration: 1, ease: "power3.out" }, "-=1")
        .to(".scroll-hint", { opacity: 0.7, duration: 1 }, "-=0.5");

    // B. HERO PARALLAX
    gsap.to(".hero-bg-parallax", {
        scrollTrigger: {
            trigger: "#hero",
            start: "top top",
            end: "bottom top",
            scrub: true
        },
        y: 200 // Background moves slower than foreground
    });

    // C. INTRO TEXT (Blur to Clear + Pin)
    // We pin the section briefly to force the user to read
    const introTl = gsap.timeline({
        scrollTrigger: {
            trigger: "#intro",
            start: "top top",
            end: "+=100%", // Pin for 1 screen height
            scrub: true,
            pin: true
        }
    });
    introTl.fromTo(".intro-text",
        { filter: "blur(20px)", opacity: 0, scale: 0.9 },
        { filter: "blur(0px)", opacity: 1, scale: 1, ease: "power2.out" }
    );

    // D. GALLERY (Parallax & Grayscale)
    // 1. Grayscale Reveal via IntersectionObserver (more performant for distinct items)
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, { threshold: 0.2 });

    dom.galleryItems.forEach(item => observer.observe(item));

    // 2. Parallax columns
    // Moves "fast" items faster than scroll, "slow" items slower
    dom.galleryItems.forEach((item) => {
        let speed = 0;
        if (item.classList.contains('parallax-fast')) speed = -80;
        if (item.classList.contains('parallax-slow')) speed = 50;

        if (speed !== 0) {
            gsap.to(item, {
                y: speed,
                scrollTrigger: {
                    trigger: "#gallery",
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                }
            });
        }
    });

    // E. TIMELINE (SVG Draw)
    // Length of the active path
    const pathContent = dom.timelineSvg;
    const pathLength = pathContent.getTotalLength();

    // Set initial dash
    pathContent.style.strokeDasharray = pathLength;
    pathContent.style.strokeDashoffset = pathLength;

    gsap.to(pathContent, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
            trigger: ".timeline-container",
            start: "top 60%",
            end: "bottom 60%",
            scrub: 1
        }
    });

    // Nodes pop in
    // Nodes pop in
    gsap.utils.toArray('.timeline-node').forEach(node => {
        gsap.fromTo(node,
            { y: 50, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: "back.out(1.7)",
                scrollTrigger: {
                    trigger: node,
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // F. EMOTIONAL TYPEWRITER
    // We only trigger this once
    ScrollTrigger.create({
        trigger: "#emotional",
        start: "top 60%",
        onEnter: () => startTypewriter()
    });
}

// --- 5. TYPEWRITER ---
function startTypewriter() {
    const textTarget = document.getElementById('typewriter-target');
    const text = "Năm vừa qua là sự truởng thành lớn nhất nhất với bản thân em. Mong rằng bắt đầu một tuổi mới, với tuổi 22 này đối xử  với em nhẹ nhàng hơn, hạnh phúc hơn, xinh đẹp hơn, thành công hơn. Có thể em sẽ gặp những khó khăn trong cụôc sống nhưng anh tin chắc em luôn luôn mạnh mẽ bước qua như một bước trưởng thành đơn giản thôi. Anh tin em sẽ làm được!";

    // Split text for staggered reveal (better than charByChar DOM manipulation for performance?)
    // Actually charByChar is more classic cinematic.
    textTarget.innerHTML = "";
    let i = 0;

    function type() {
        if (i < text.length) {
            textTarget.innerHTML += text.charAt(i);
            i++;
            // Randomize typing speed for human feel
            setTimeout(type, Math.random() * 50 + 30);
        } else {
            // Typing done, reveal finale trigger
        }
    }
    type();
}

// --- 6. FINALE FIREWORKS (Canvas) ---
const canvas = document.getElementById('fireworks-canvas');
const ctx = canvas.getContext('2d');
let W = window.innerWidth;
let H = window.innerHeight;
canvas.width = W;
canvas.height = H;

window.addEventListener('resize', () => {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W;
    canvas.height = H;
});

let particles = [];
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        // Random velocity
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.alpha = 1;
        this.friction = 0.96;
        this.gravity = 0.05;
    }
    update() {
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= 0.015;
    }
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

function explode(x, y) {
    const colors = ['#ff4d4d', '#ffff99', '#99ccff', '#ff99cc']; // Pastel fireworks
    const c = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 40; i++) {
        particles.push(new Particle(x, y, c));
    }
}

let fwRunning = false;
function loopFireworks() {
    if (!fwRunning) return;

    // Clear with trail
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    // Auto launch
    if (Math.random() < 0.03) {
        explode(Math.random() * W, Math.random() * H * 0.5);
    }

    particles = particles.filter(p => {
        p.update();
        p.draw(ctx);
        return p.alpha > 0;
    });

    requestAnimationFrame(loopFireworks);
}

// Start fireworks when Finale Section enters
ScrollTrigger.create({
    trigger: "#finale",
    start: "top 50%",
    onEnter: () => {
        fwRunning = true;
        loopFireworks();
        gsap.to(".finale-content", { opacity: 1, y: 0, duration: 1 });
    },
    onLeaveBack: () => {
        fwRunning = false;
    }
});

// Back to Top (Replay)
document.getElementById('back-to-top').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // In Lenis:
    // lenis.scrollTo(0) if lenis was global. 
    // Since lenis isn't global scope here, we rely on native smooth scroll 
    // or we could make lenis global. For now native is fine as Lenis intercepts it.
});
