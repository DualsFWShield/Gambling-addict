import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';

export class RealityCheck {
    constructor(container) {
        this.container = container;
        this.items = [
            { name: "Meal Deal", cost: 12, icon: "fa-burger" },
            { name: "Netflix Month", cost: 18, icon: "fa-tv" },
            { name: "Video Game", cost: 70, icon: "fa-gamepad" },
            { name: "Running Shoes", cost: 120, icon: "fa-shoe-prints" },
            { name: "Smartphone", cost: 1000, icon: "fa-mobile-screen" },
            { name: "Used Car", cost: 5000, icon: "fa-car" },
            { name: "Year of Rent", cost: 12000, icon: "fa-house" },
            { name: "College Tuition", cost: 25000, icon: "fa-graduation-cap" }
        ];
    }

    render() {
        const netLoss = bank.state.debt - bank.state.balance;
        const lossValue = netLoss > 0 ? netLoss : 0;

        // Calculate what was lost
        const lostItemsHTML = this.items.map(item => {
            const count = Math.floor(lossValue / item.cost);
            if (count > 0) {
                return `
                    <div class="glass-panel flex-center" style="
                        flex-direction: column; 
                        padding: 15px; 
                        width: 100px; 
                        text-align: center;
                        border: 1px solid rgba(255,100,100,0.3);
                        background: rgba(40,0,0,0.4);
                    ">
                        <i class="fa-solid ${item.icon}" style="font-size: 1.5rem; margin-bottom: 10px; color: #d66;"></i>
                        <div style="font-size: 1.2rem; font-weight: bold; color: white;">x${count}</div>
                        <div style="font-size: 0.7rem; color: #aaa;">${item.name}s</div>
                    </div>
                `;
            }
            return '';
        }).join('');

        this.container.innerHTML = '';
        const section = document.createElement('div');
        section.className = 'flex-center';
        section.style.flexDirection = 'column';
        section.style.padding = '40px 20px';
        section.style.minHeight = '100vh';
        section.style.background = '#050505'; // Darker background

        section.innerHTML = `
            <div style="width: 100%; max-width: 800px;">
                <button id="back-btn" style="background: none; color: #888; border: none; font-size: 1.2rem; cursor: pointer; margin-bottom: 20px;">
                    <i class="fa-solid fa-arrow-left"></i> Return to Casino
                </button>

                <h1 style="font-family: var(--font-head); font-size: 3rem; margin-bottom: 10px;">Reality Check.</h1>
                <p style="color: #888; margin-bottom: 40px; font-size: 1.1rem;">
                    This is your actual financial standing. In a real casino, this money would be gone forever.
                </p>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px;">
                    <!-- Statistic Cards -->
                    <div class="glass-panel" style="padding: 20px; border-left: 5px solid #d44;">
                        <div style="font-size: 0.8rem; color: #aaa; text-transform: uppercase;">Total Debt</div>
                        <div style="font-size: 2rem; font-weight: bold; color: #f55;">€${bank.state.debt.toLocaleString()}</div>
                    </div>
                    
                    <div class="glass-panel" style="padding: 20px; border-left: 5px solid #4d4;">
                        <div style="font-size: 0.8rem; color: #aaa; text-transform: uppercase;">Current Wallet</div>
                        <div style="font-size: 2rem; font-weight: bold; color: #fff;">€${bank.state.balance.toLocaleString()}</div>
                    </div>

                    <div class="glass-panel" style="padding: 20px; border-left: 5px solid #d44; background: rgba(255,0,0,0.1);">
                        <div style="font-size: 0.8rem; color: #aaa; text-transform: uppercase;">Net Worth Impact</div>
                        <div style="font-size: 2rem; font-weight: bold; color: #f55;">-€${lossValue.toLocaleString()}</div>
                    </div>
                </div>

                ${lossValue > 0 ? `
                    <h3 style="margin-bottom: 20px; border-bottom: 1px solid #333; padding-bottom: 10px;">What you could have bought instead:</h3>
                    <div style="display: flex; flex-wrap: wrap; gap: 15px; margin-bottom: 40px;">
                        ${lostItemsHTML}
                    </div>
                ` : `
                    <div style="padding: 40px; text-align: center; border: 1px dashed #444; border-radius: 10px; color: #666;">
                        You are currently even or ahead. <br>The house always wins eventually.
                    </div>
                `}

                <div style="margin-top: 50px; background: #111; padding: 20px; border-radius: 10px; display: flex; align-items: center; gap: 20px;">
                    <i class="fa-solid fa-life-ring" style="font-size: 2rem; color: #888;"></i>
                    <div>
                        <h4 style="margin: 0 0 5px 0; color: #eee;">Need Help?</h4>
                        <p style="margin: 0; font-size: 0.8rem; color: #666;">
                            If you or someone you know has a gambling problem, this simulation represents the real mathematical certainty of loss.
                            <br>Visit <strong>begambleaware.org</strong>
                        </p>
                    </div>
                </div>

            </div>
        `;

        this.container.appendChild(section);

        // Bind Events
        section.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME'); // Returns to Lobby
    }
}
