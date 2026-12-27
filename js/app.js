/**
 * 68-Second Manifestation Timer
 * All-in-one script to bypass CORS issues on file:// protocol
 */

class VersionManager {
    constructor(currentVersion) {
        this.currentVersion = currentVersion;
        this.checkInterval = 60000;
    }

    async checkForUpdate() {
        try {
            const response = await fetch('./version.json', { cache: 'no-store' });
            if (!response.ok) return;
            const data = await response.json();
            if (data.version !== this.currentVersion) {
                const notice = document.getElementById('updateNotice');
                if (notice) notice.style.display = 'flex';
            }
        } catch (error) {
            console.warn('Version check skipped (local file)');
        }
    }

    startAutoCheck() {
        // Only check if served via http/https
        if (window.location.protocol.startsWith('http')) {
            setInterval(() => this.checkForUpdate(), this.checkInterval);
        }
    }
}

class SafetyGuard {
    constructor() {
        this.isActive = false;
        this.init();
    }

    init() {
        window.addEventListener('beforeunload', (e) => {
            if (this.isActive) {
                e.preventDefault();
                e.returnValue = 'タイマーが動作中です。ページを離れますか？';
                return e.returnValue;
            }
        });

        window.history.pushState(null, '', window.location.href);
        window.addEventListener('popstate', () => {
            if (this.isActive) {
                if (!confirm('タイマーを中断して戻りますか？')) {
                    window.history.pushState(null, '', window.location.href);
                }
            }
        });
    }

    activate() { this.isActive = true; }
    deactivate() { this.isActive = false; }
}

class Timer {
    constructor() {
        this.duration = 68;
        this.timeLeft = 68;
        this.isRunning = false;
        this.timerId = null;
        
        this.display = document.getElementById('timerDisplay');
        this.label = document.getElementById('timerLabel');
        this.progressCircle = document.getElementById('progressCircle');
        this.statusText = document.getElementById('statusText');
        
        this.circ = 2 * Math.PI * 140; // 880
        
        this.phases = [
            { time: 68, msg: '準備：願望を明確にし、リラックスして没入しましょう' },
            { time: 51, msg: '信号定着：波動が活性化。パワーが2倍に増大しています' },
            { time: 34, msg: '加速：勢いが増し、さらにパワーが3倍に達しました！' },
            { time: 17, msg: '臨界点：現実化が始まります。喜びの感情に浸りきりましょう' },
            { time: 0,  msg: '達成！宇宙が動き出しました。リラックスして受け取りましょう' }
        ];

        this.onComplete = null;
        this.onStart = null;
        this.onReset = null;
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.startTime = Date.now();
        this.initialTimeLeft = this.timeLeft;
        if (this.onStart) this.onStart();
        this.tick();
    }

    pause() {
        this.isRunning = false;
        cancelAnimationFrame(this.timerId);
    }

    reset() {
        this.pause();
        this.timeLeft = 68;
        this.updateUI();
        this.statusText.textContent = this.phases[0].msg;
        this.statusText.style.color = 'var(--text-secondary)';
        if (this.onReset) this.onReset();
    }

    tick() {
        if (!this.isRunning) return;
        const now = Date.now();
        const elapsed = (now - this.startTime) / 1000;
        this.timeLeft = Math.max(0, this.initialTimeLeft - elapsed);

        this.updateUI();

        if (this.timeLeft > 0) {
            this.timerId = requestAnimationFrame(() => this.tick());
        } else {
            this.complete();
        }
    }

    updateUI() {
        const parts = this.timeLeft.toFixed(1).split('.');
        this.display.innerHTML = `${parts[0]}<span class="decimal">.${parts[1]}</span>`;
        this.label.textContent = `残り ${Math.ceil(this.timeLeft)}秒`;

        const progress = this.timeLeft / this.duration;
        const offset = this.circ * (1 - progress);
        this.progressCircle.style.strokeDashoffset = offset;

        // Dynamic color transition based on phases (more distinct colors)
        if (this.timeLeft > 51) {
            this.progressCircle.style.stroke = '#4facfe'; // Phase 1: Deep Blue
        } else if (this.timeLeft > 34) {
            this.progressCircle.style.stroke = '#00f2fe'; // Phase 2: Cyan/Teal
        } else if (this.timeLeft > 17) {
            this.progressCircle.style.stroke = '#f093fb'; // Phase 3: High-Vibration Purple/Pink
        } else {
            this.progressCircle.style.stroke = 'var(--accent-color)'; // Phase 4: Combustion Gold
        }

        const currentPhase = this.phases.find(p => this.timeLeft >= p.time - 0.1) || this.phases[this.phases.length - 1];
        if (this.statusText.textContent !== currentPhase.msg && this.timeLeft > 0) {
            this.statusText.textContent = currentPhase.msg;
        }
    }

    complete() {
        this.isRunning = false;
        this.statusText.textContent = this.phases[this.phases.length - 1].msg;
        this.statusText.style.color = 'var(--accent-color)';
        if (this.onComplete) this.onComplete();
        this.display.textContent = "0.0";
        this.progressCircle.style.strokeDashoffset = 0;
    }
}

class SoundManager {
    constructor() {
        this.ctx = null;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playChime() {
        if (!this.ctx) return;
        
        const now = this.ctx.currentTime;
        const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5 (Major triad)
        
        frequencies.forEach((freq, index) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + (index * 0.1));
            
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.2, now + 0.05 + (index * 0.1));
            gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now);
            osc.stop(now + 2.0);
        });
    }
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    const timer = new Timer();
    const safety = new SafetyGuard();
    const sound = new SoundManager();
    
    const versionMeta = document.querySelector('meta[name="app-version"]');
    const version = versionMeta ? versionMeta.content : '1.0.0';
    const versionManager = new VersionManager(version);
    versionManager.startAutoCheck();

    const startBtn = document.getElementById('startBtn');
    const resetBtn = document.getElementById('resetBtn');

    const updateButtons = (running) => {
        const startText = startBtn.querySelector('span');
        const startIcon = startBtn.querySelector('svg');
        
        if (running) {
            startText.textContent = 'PAUSE';
            startIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
            startBtn.classList.add('btn-secondary');
            startBtn.classList.remove('btn-primary');
        } else {
            startText.textContent = 'START';
            startIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
            startBtn.classList.add('btn-primary');
            startBtn.classList.remove('btn-secondary');
        }
    };

    startBtn.addEventListener('click', () => {
        sound.init(); // Initialize audio on first user interaction
        if (timer.isRunning) {
            timer.pause();
            safety.deactivate();
            updateButtons(false);
        } else {
            timer.start();
            safety.activate();
            updateButtons(true);
        }
    });

    resetBtn.addEventListener('click', () => {
        timer.reset();
        safety.deactivate();
        updateButtons(false);
    });

    timer.onComplete = () => {
        safety.deactivate();
        updateButtons(false);
        sound.playChime();
        const container = document.getElementById('app');
        container.style.boxShadow = '0 0 100px rgba(255, 215, 0, 0.4)';
        setTimeout(() => {
            container.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.5)';
        }, 2000);
    };

    // Help Modal Logic
    const helpBtn = document.getElementById('helpBtn');
    const helpModal = document.getElementById('helpModal');
    const closeHelpBtn = document.getElementById('closeHelpBtn');

    helpBtn.addEventListener('click', () => {
        helpModal.style.display = 'flex';
    });

    closeHelpBtn.addEventListener('click', () => {
        helpModal.style.display = 'none';
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === helpModal) {
            helpModal.style.display = 'none';
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            startBtn.click();
        }
        if (e.code === 'Escape') {
            resetBtn.click();
        }
    });
});
