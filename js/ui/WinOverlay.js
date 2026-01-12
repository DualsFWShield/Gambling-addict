import { sfx } from '../state/SoundManager.js';

export class WinOverlay {
    static container = null;

    static show(amount) {
        if (!this.container) {
            this.container = document.createElement('div');
            Object.assign(this.container.style, {
                position: 'fixed',
                top: '0',
                left: '0',
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: '50000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
            });
            document.body.appendChild(this.container);
        }

        const id = Date.now();
        const el = document.createElement('div');
        el.id = `win-${id}`;
        // CSS Animation for text pop
        // We inject styles dynamically if not present, but let's use inline for simplicity or assume styles exist.
        // Actually, let's inject a style tag once.
        if (!document.getElementById('win-styles')) {
            const s = document.createElement('style');
            s.id = 'win-styles';
            s.innerHTML = `
                @keyframes win-pop {
                    0% { transform: scale(0) rotate(-10deg); opacity: 0; }
                    50% { transform: scale(1.5) rotate(5deg); opacity: 1; }
                    80% { transform: scale(1) rotate(0deg); opacity: 1; }
                    100% { transform: scale(1.2) translateY(-50px); opacity: 0; }
                }
                @keyframes particle-explode {
                    0% { transform: translate(0,0) scale(1); opacity: 1; }
                    100% { transform: translate(var(--tx), var(--ty)) scale(0); opacity: 0; }
                }
            `;
            document.head.appendChild(s);
        }

        el.innerHTML = `
            <div style="text-align: center; animation: win-pop 1.5s forwards;">
                <div style="font-size: 3rem; color: gold; text-shadow: 0 0 20px orangered; font-weight: 900; font-family: var(--font-head);">BIG WIN!</div>
                <div style="font-size: 4rem; color: white; text-shadow: 0 0 10px black;">€${amount}</div>
            </div>
        `;

        this.container.appendChild(el);

        // Particles
        const count = 50;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('div');
            const color = ['gold', 'red', 'white', 'orange'][Math.floor(Math.random() * 4)];
            const tx = (Math.random() - 0.5) * 800 + 'px';
            const ty = (Math.random() - 0.5) * 800 + 'px';

            Object.assign(p.style, {
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: Math.random() * 10 + 5 + 'px',
                height: Math.random() * 10 + 5 + 'px',
                background: color,
                borderRadius: '50%',
                setProperty: p.style.setProperty('--tx', tx),
                setProperty: p.style.setProperty('--ty', ty),
                animation: `particle-explode 1s ease-out forwards`
            });
            // Manual set property for older browsers/inline quirks
            p.style.setProperty('--tx', tx);
            p.style.setProperty('--ty', ty);

            this.container.appendChild(p);
            setTimeout(() => p.remove(), 1000);
        }

        sfx.winBig();

        setTimeout(() => {
            el.remove();
        }, 1500);
    }
}
