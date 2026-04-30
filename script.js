const skyCanvas = document.getElementById('sky-canvas');
const sCtx = skyCanvas.getContext('2d');
const starLabel = document.getElementById('star-label');
const receiver = document.getElementById('receiver');
const signalProgress = document.getElementById('signal-progress');
const storyContent = document.getElementById('story-content');
const starNameEl = document.getElementById('star-name');
const starStoryEl = document.getElementById('star-story');

let stars = [];
let showingGhosts = false;

function resizeSky() {
    skyCanvas.width = window.innerWidth;
    skyCanvas.height = window.innerHeight;
    initStars();
}
window.addEventListener('resize', resizeSky);

const starNames = ["Sirius", "Canopus", "Arcturus", "Vega", "Capella", "Rigel", "Procyon", "Achernar", "Betelgeuse", "Altair", "Aldebaran", "Spica", "Antares", "Pollux", "Fomalhaut", "Deneb"];
const starStories = [
    "I was born 4.6 billion years ago in the Orion Nebula. For 4 billion years I burned hydrogen. Then I swelled into a red giant, swallowing two planets. I collapsed. I am now a white dwarf. The light you just received left me in 1247 AD — when your species was building cathedrals.",
    "I am a ghost. I exploded in a violent supernova 2,000 years ago. The flash was seen by your ancestors as a 'guest star'. What you see now is my fading echo, traveling through the void to reach your eyes.",
    "A binary pair, we danced for eons until my partner's gravity tore me apart. I am now a neutron star, spinning 700 times a second. My light is a lighthouse beam from a grave.",
    "Once the brightest in my cluster, I burned fast and died young. My core is now a black hole, invisible but for the light of the stars I devour behind me."
];

function initStars() {
    stars = [];
    for (let i = 0; i < 200; i++) {
        stars.push({
            x: Math.random() * skyCanvas.width,
            y: Math.random() * skyCanvas.height,
            size: Math.random() * 2 + 0.5,
            name: starNames[Math.floor(Math.random() * starNames.length)] + "-" + Math.floor(Math.random() * 9999),
            isDead: Math.random() > 0.7,
            color: Math.random() > 0.5 ? '#FFFFF0' : (Math.random() > 0.5 ? '#00BFFF' : '#FF4500'),
            pulse: Math.random() * Math.PI
        });
    }
}

function drawSky() {
    sCtx.clearRect(0, 0, skyCanvas.width, skyCanvas.height);
    
    stars.forEach(star => {
        if (showingGhosts && !star.isDead) return;
        
        sCtx.beginPath();
        const brightness = 0.5 + Math.sin(Date.now() * 0.002 + star.pulse) * 0.5;
        sCtx.fillStyle = star.isDead ? `rgba(139, 0, 139, ${brightness * 0.8})` : star.color;
        
        // Ghost effect for dead stars
        if (star.isDead) {
            sCtx.shadowBlur = 10;
            sCtx.shadowColor = '#8B008B';
        }
        
        sCtx.arc(star.x, star.y, star.size * (star.isDead ? 1.5 : 1), 0, Math.PI * 2);
        sCtx.fill();
        sCtx.shadowBlur = 0;
    });
    
    requestAnimationFrame(drawSky);
}

resizeSky();
drawSky();

// Interaction
skyCanvas.addEventListener('mousemove', (e) => {
    const mx = e.clientX;
    const my = e.clientY;
    
    let found = false;
    stars.forEach(star => {
        const dist = Math.hypot(star.x - mx, star.y - my);
        if (dist < 10) {
            starLabel.classList.remove('hidden');
            starLabel.style.left = (mx + 15) + 'px';
            starLabel.style.top = (my + 15) + 'px';
            starLabel.innerText = `${star.name} ${star.isDead ? '[DECEASED]' : ''}`;
            found = true;
        }
    });
    
    if (!found) starLabel.classList.add('hidden');
});

skyCanvas.addEventListener('click', (e) => {
    const mx = e.clientX;
    const my = e.clientY;
    
    stars.forEach(star => {
        const dist = Math.hypot(star.x - mx, star.y - my);
        if (dist < 10) {
            receiveSignal(star);
        }
    });
});

function receiveSignal(star) {
    receiver.classList.remove('hidden');
    storyContent.classList.add('hidden');
    signalProgress.style.width = '0%';
    
    let prog = 0;
    const interval = setInterval(() => {
        prog += 2;
        signalProgress.style.width = prog + '%';
        if (prog >= 100) {
            clearInterval(interval);
            showStory(star);
        }
    }, 50);
}

function showStory(star) {
    storyContent.classList.remove('hidden');
    starNameEl.innerText = star.name;
    starStoryEl.innerText = starStories[Math.floor(Math.random() * starStories.length)];
}

document.getElementById('close-receiver').addEventListener('click', () => {
    receiver.classList.add('hidden');
});

// Controls
document.getElementById('toggle-ghosts').addEventListener('click', (e) => {
    showingGhosts = !showingGhosts;
    e.target.innerText = showingGhosts ? "Show All Stars" : "Show Dead Stars Only";
});

// Black Hole Section
const bhOverlay = document.getElementById('blackhole-overlay');
document.getElementById('view-blackholes').addEventListener('click', () => {
    bhOverlay.classList.remove('hidden');
});

document.getElementById('close-bh').addEventListener('click', () => {
    bhOverlay.classList.add('hidden');
});


// --- Procedural Ambient Audio Engine ---
const AmbientAudio = (() => {
    let ctx = null;
    let initialized = false;

    const init = () => {
        if (initialized) return;
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        
        // Create a deep drone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(55, ctx.currentTime); // A1 note

        lfo.frequency.setValueAtTime(0.5, ctx.currentTime);
        lfoGain.gain.setValueAtTime(10, ctx.currentTime);
        
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        lfo.start();
        initialized = true;
    };

    return {
        start: () => {
            if (ctx && ctx.state === 'suspended') ctx.resume();
            init();
        }
    };
})();

// Trigger on first interaction
['click', 'scroll', 'keydown'].forEach(evt => {
    window.addEventListener(evt, () => AmbientAudio.start(), { once: true });
});
