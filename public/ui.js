// ui.js - UI features: Theme, Particles, Sidebar

const themeToggle = document.getElementById('themeToggle');
const htmlEl = document.documentElement;

const savedTheme = localStorage.getItem('theme') || 'dark'; 
htmlEl.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const currentTheme = htmlEl.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlEl.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
        updateParticlesColor();
    });
}

function updateThemeIcon(theme) {
    if (themeToggle) {
        themeToggle.innerHTML = theme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }
}

const mobileToggle = document.getElementById('mobileToggle');
const sidebar = document.querySelector('.sidebar');

if (mobileToggle && sidebar) {
    mobileToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });
    
    document.addEventListener('click', (e) => {
        if(window.innerWidth <= 768 && !sidebar.contains(e.target) && e.target !== mobileToggle && !mobileToggle.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });
}

function initParticles() {
    if (typeof tsParticles === 'undefined') return;
    
    const theme = htmlEl.getAttribute('data-theme');
    const pColor = theme === 'dark' ? '#ffffff' : '#3b82f6';
    
    tsParticles.load("tsparticles", {
        fpsLimit: 60,
        interactivity: {
            events: {
                onClick: { enable: true, mode: "push" },
                onHover: { enable: true, mode: "repulse" },
                resize: true,
            },
            modes: {
                push: { quantity: 3 },
                repulse: { distance: 100, duration: 0.4 },
            },
        },
        particles: {
            color: { value: pColor },
            links: {
                color: pColor,
                distance: 150,
                enable: true,
                opacity: 0.15,
                width: 1,
            },
            collisions: { enable: false },
            move: {
                direction: "none",
                enable: true,
                outModes: { default: "bounce" },
                random: false,
                speed: 0.8,
                straight: false,
            },
            number: {
                density: { enable: true, area: 800 },
                value: 40,
            },
            opacity: { value: 0.3 },
            shape: { type: "circle" },
            size: {
                random: true,
                value: 2,
            },
        },
        detectRetina: true,
    });
}

function updateParticlesColor() {
    initParticles();
}

window.addEventListener('load', initParticles);
