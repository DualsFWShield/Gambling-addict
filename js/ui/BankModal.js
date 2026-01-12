import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';
import { Toast } from './Toast.js';

export class BankModal {
    constructor(container) {
        this.container = container;
        this.el = null;
    }

    render() {
        if (this.el) return;

        this.el = document.createElement('div');
        this.el.className = 'modal-overlay';
        Object.assign(this.el.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(5px)',
            zIndex: '10000', // Ensure it's on top of everything including footer
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        });

        // Modal Content
        this.el.innerHTML = `
            <div class="glass-panel" style="width: 500px; padding: 30px; position: relative; border: 1px solid var(--color-primary-gold);">
                <button id="close-bank" style="position: absolute; top: 10px; right: 20px; background: none; color: white; font-size: 1.5rem;">&times;</button>
                
                <h2 class="text-gold" style="font-family: var(--font-head); margin-bottom: 20px; text-align: center;">Imperial Bank</h2>
                
                <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                    <div style="flex: 1; text-align: center; border: 1px solid #333; padding: 10px; border-radius: 8px;">
                        <small class="text-muted">CREDIT SCORE</small>
                        <div style="font-size: 1.2rem; font-weight: bold; color: ${(bank.getCreditScore && bank.getCreditScore() > 500) ? '#4d4' : '#d44'}">
                            ${bank.getCreditScore ? bank.getCreditScore() : '---'}
                        </div>
                    </div>
                    <div style="flex: 1; text-align: center; border: 1px solid #333; padding: 10px; border-radius: 8px;">
                        <small class="text-muted">INTEREST RATE</small>
                        <div style="font-size: 1.2rem; font-weight: bold; color: #eec911;">15%</div>
                    </div>
                </div>

                <!-- Action Tabs -->
                 <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                    <button class="btn-primary" id="act-deposit" style="flex: 1; padding: 10px; font-size: 0.9rem;">
                        <i class="fa-solid fa-money-bill-transfer"></i> Deposit
                    </button>
                     <button class="btn-danger" id="act-pay" style="flex: 1; padding: 10px; font-size: 0.9rem;">
                        <i class="fa-solid fa-file-invoice-dollar"></i> Repay Debt
                    </button>
                </div>


                <!-- Repay Section (Initially Hidden) -->
                <div id="section-repay" class="hidden" style="background: rgba(255,0,0,0.1); padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                     <label style="display: block; margin-bottom: 5px;">Repay Amount</label>
                     <div style="display: flex; gap: 10px;">
                        <input type="number" id="repay-amt" value="${bank.state.debt}" style="flex: 1; padding: 10px; border-radius: 4px; border:none;">
                        <button id="do-repay" class="btn-primary">PAY</button>
                     </div>
                </div>

                <p style="text-align: center; font-size: 0.8rem; color: #888;">
                    "We lend, you spend."
                </p>
            </div>
        `;

        this.container.appendChild(this.el);

        // Bind Events
        this.el.querySelector('#close-bank').onclick = () => { sfx.click(); this.close(); };

        this.el.querySelector('#act-deposit').onclick = () => {
            sfx.click();
            this.close();
            bus.emit('OPEN_PAYMENT'); // Redirect to Payment Modal
        };

        const repaySection = this.el.querySelector('#section-repay');
        this.el.querySelector('#act-pay').onclick = () => {
            sfx.click();
            repaySection.classList.toggle('hidden');
        };

        this.el.querySelector('#do-repay').onclick = () => {
            sfx.click();
            const amt = parseInt(this.el.querySelector('#repay-amt').value);
            if (amt > 0) {
                const result = bank.payDebt(amt);
                if (result) {
                    Toast.success("Debt Repaid Successfully!");
                    this.close();
                } else {
                    Toast.error("Insufficient Funds in Wallet.");
                }
            }
        };
    }

    close() {
        if (this.el) {
            this.el.remove();
            this.el = null;
        }
    }
}
