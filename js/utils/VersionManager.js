export class VersionManager {
    constructor(currentVersion) {
        this.currentVersion = currentVersion;
        this.checkInterval = 60000; // Check every minute
    }

    async checkForUpdate() {
        try {
            const response = await fetch('./version.json', { cache: 'no-store' });
            if (!response.ok) return;
            const data = await response.json();
            
            if (data.version !== this.currentVersion) {
                this.notifyUpdate();
            }
        } catch (error) {
            console.error('Version check failed:', error);
        }
    }

    notifyUpdate() {
        const notice = document.getElementById('updateNotice');
        if (notice) notice.style.display = 'flex';
    }

    startAutoCheck() {
        setInterval(() => this.checkForUpdate(), this.checkInterval);
    }
}
