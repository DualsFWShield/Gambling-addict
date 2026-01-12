import { bus } from '../state/EventBus.js';
import { bank } from '../state/Bank.js';

export class HUD {
    constructor(container) {
        this.container = container;
        this.el = null;
        // Subscribe to bank updates
        bus.on('BANK_UPDATE', () => this.render());
    }

    render() {
        if (!this.el) {
            this.el = document.createElement('div');
            this.container.prepend(this.el); // Ensure it's at the top
        }

        this.el.innerHTML = `
            <div class="glass-panel hud-container" style="display: flex; justify-content: space-between; align-items: center; padding: 15px 30px; margin-bottom: 20px; position: sticky; top: 10px; z-index: 1000; border: 1px solid #333;">
                
                <!-- Left: Balance -->
                <div class="hud-left" style="display: flex; gap: 20px; align-items: center;">
                    <div>
                        <div style="font-size: 0.7rem; color: #888; letter-spacing: 1px;">BALANCE</div>
                        <div style="font-family: var(--font-head); font-size: 1.5rem; font-weight: bold; color: white;">
                            ${this.formatMoney(bank.state.balance)}
                        </div>
                    </div>
                </div>
                
                <!-- Right: Debt & Actions -->
                <div class="hud-right" style="display: flex; gap: 15px; align-items: center;">
                    <div style="text-align: right;">
                        <div style="font-size: 0.7rem; color: var(--color-accent-red); font-weight: bold;">DEBT: ${this.formatMoney(bank.state.debt)}</div>
                         ${bank.state.mode === 'REAL' && bank.state.debt > 0 ?
                '<button id="btn-reality" style="padding: 2px 8px; font-size: 0.7rem; background: rgba(255,0,0,0.2); border: 1px solid red; color: red;">REALITY CHECK</button>'
                : ''}
                    </div>

                    <button id="btn-bank" class="btn-primary" style="padding: 8px 20px; font-size: 0.9rem;">BANK</button>
                    <button id="btn-reset" style="background: none; border: 1px solid #333; color: #555; padding: 8px 15px; border-radius: 20px; font-size: 0.8rem;">RESET</button>
                </div>
            </div>
        `;

        this.el.querySelector('#btn-bank').onclick = () => bus.emit('OPEN_BANK');
        this.el.querySelector('#btn-reset').onclick = () => bus.emit('GAME_RESET');
        if (this.el.querySelector('#btn-reality')) {
            this.el.querySelector('#btn-reality').onclick = () => bus.emit('OPEN_REALITY');
        }
    }

    formatMoney(amount) {
        return new Intl.NumberFormat('en-DE', { style: 'currency', currency: 'EUR' }).format(amount);
    }
}
