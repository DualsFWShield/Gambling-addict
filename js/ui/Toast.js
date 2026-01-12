import { sfx } from '../state/SoundManager.js';

export class Toast {
    static container = null;

    static init() {
        if (this.container) return;
        this.container = document.createElement('div');
        Object.assign(this.container.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: '20000',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            pointerEvents: 'none'
        });
        document.body.appendChild(this.container);
    }

    static show(message, type = 'info', duration = 3000) {
        this.init();

        const el = document.createElement('div');
        el.className = 'toast-notification glass-panel';

        let icon = 'fa-circle-info';
        let color = '#fff';
        let borderColor = '#888';

        if (type === 'success') {
            icon = 'fa-circle-check';
            color = '#4d4';
            borderColor = '#28a745';
        } else if (type === 'error') {
            icon = 'fa-circle-exclamation';
            color = '#d44';
            borderColor = '#dc3545';
            sfx.error(); // Auto play error sound
        } else if (type === 'win') {
            icon = 'fa-trophy';
            color = '#ffd700';
            borderColor = '#ffd700';
        }

        Object.assign(el.style, {
            padding: '15px 20px',
            borderRadius: '10px',
            borderLeft: `5px solid ${borderColor}`,
            background: 'rgba(20,20,20,0.95)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: '15px',
            minWidth: '250px',
            boxShadow: '0 5px 15px rgba(0,0,0,0.5)',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            pointerEvents: 'auto',
            backdropFilter: 'blur(10px)'
        });

        el.innerHTML = `
            <i class="fa-solid ${icon}" style="color: ${color}; font-size: 1.2rem;"></i>
            <span style="font-weight: 500; font-size: 0.95rem;">${message}</span>
        `;

        this.container.appendChild(el);

        // Animate In
        requestAnimationFrame(() => {
            el.style.transform = 'translateX(0)';
        });

        // Remove
        setTimeout(() => {
            el.style.transform = 'translateX(120%)';
            setTimeout(() => el.remove(), 300);
        }, duration);
    }

    static success(msg) { this.show(msg, 'success'); }
    static error(msg) { this.show(msg, 'error'); }
    static info(msg) { this.show(msg, 'info'); }
    static win(msg) { this.show(msg, 'win', 4000); }
}
