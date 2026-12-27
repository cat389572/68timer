export class SafetyGuard {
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

        // Push state to handle back button
        window.history.pushState(null, '', window.location.href);
        window.addEventListener('popstate', () => {
            if (this.isActive) {
                if (confirm('タイマーを中断して戻りますか？')) {
                    // Allow back
                } else {
                    window.history.pushState(null, '', window.location.href);
                }
            }
        });
    }

    activate() {
        this.isActive = true;
    }

    deactivate() {
        this.isActive = false;
    }
}
