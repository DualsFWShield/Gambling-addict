import { bank } from '../state/Bank.js';

export class MainMenu {
    constructor(container) {
        this.container = container;
    }

    render() {
        const section = document.createElement('section');
        section.className = 'main-menu flex-center';
        section.style.height = '100vh';
        section.style.flexDirection = 'column';
        section.style.background = 'radial-gradient(circle at center, #1a1a1a 0%, #000000 100%)';

        section.innerHTML = `
            <div class="glass-panel" style="padding: 40px; text-align: center; max-width: 500px;">
                <h1 class="text-gold" style="font-size: 3rem; margin-bottom: 10px;">Gumbling Addict</h1>
                <p style="color: var(--color-text-muted); margin-bottom: 30px;">
                    The house always wins. Are you ready to lose?
                </p>

                <div style="display: flex; gap: 20px; justify-content: center;">
                    <div style="flex: 1;">
                        <button id="btn-fun" class="glass-panel" style="width: 100%; padding: 20px; transition: 0.3s;">
                            <h3 style="color: #fff;">Infinite Wealth</h3>
                            <p style="font-size: 0.8rem; color: #888;">No risk. Pure dopamine.</p>
                        </button>
                    </div>
                    <div style="flex: 1;">
                        <button id="btn-real" class="glass-panel" style="width: 100%; padding: 20px; border: 1px solid var(--color-primary-gold); box-shadow: var(--shadow-gold-glow);">
                            <h3 class="text-gold">Reality Mode</h3>
                            <p style="font-size: 0.8rem; color: #888;">Start with 100€. Debt is real.</p>
                        </button>
                    </div>
                </div>
            </div>
        `;

        this.container.appendChild(section);

        // Bind events
        section.querySelector('#btn-fun').onclick = () => {
            bank.init('FUN');
            location.reload(); // Simple reload to trigger App.init() route
        };

        section.querySelector('#btn-real').onclick = () => {
            bank.init('REAL');
            location.reload();
        };
    }
}
