export class Timer {
    constructor() {
        this.duration = 68;
        this.timeLeft = 68;
        this.isRunning = false;
        this.timerId = null;
        
        // DOM Elements
        this.display = document.getElementById('timerDisplay');
        this.label = document.getElementById('timerLabel');
        this.progressCircle = document.getElementById('progressCircle');
        this.statusText = document.getElementById('statusText');
        this.startBtn = document.getElementById('startBtn');
        
        this.circ = 2 * Math.PI * 140; // 880
        
        this.phases = [
            { time: 68, msg: '純粋な思考を17秒保つことから始めましょう' },
            { time: 51, msg: '波動が活性化し始めました。そのまま維持して...' },
            { time: 34, msg: '勢いが増しています。引き寄せが強まっています！' },
            { time: 17, msg: '燃焼点まであと少し。思考を澄み渡らせて...' },
            { time: 0,  msg: '達成！あなたの意図は物質化のプロセスに入りました。' }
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
        // Display update
        this.display.textContent = this.timeLeft.toFixed(1);
        this.label.textContent = `残り ${Math.ceil(this.timeLeft)}秒`;

        // Progress ring update
        const progress = this.timeLeft / this.duration;
        const offset = this.circ * (1 - progress);
        this.progressCircle.style.strokeDashoffset = offset;

        // Color shift based on progress
        if (this.timeLeft <= 17) {
            this.progressCircle.style.stroke = 'var(--accent-color)';
        } else {
            this.progressCircle.style.stroke = 'url(#gradient)';
        }

        // Status message update
        const currentPhase = this.phases.find(p => this.timeLeft >= p.time - 0.1) || this.phases[this.phases.length - 1];
        if (this.statusText.textContent !== currentPhase.msg && this.timeLeft > 0) {
            this.statusText.textContent = currentPhase.msg;
            this.statusText.style.opacity = 1;
        }
    }

    complete() {
        this.isRunning = false;
        this.statusText.textContent = this.phases[this.phases.length - 1].msg;
        this.statusText.style.color = 'var(--accent-color)';
        if (this.onComplete) this.onComplete();
        
        // Final UI state
        this.display.textContent = "0.0";
        this.progressCircle.style.strokeDashoffset = 0;
    }
}
