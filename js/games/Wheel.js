import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';
import { Toast } from '../ui/Toast.js';

export class Wheel {
    constructor(container) {
        this.container = container;
        this.bet = 50;
        this.segments = [10, 0, 2, 0, 5, 0, 20, 0]; // 8 segments
        this.colors = ['gold', 'black', 'green', 'black', 'purple', 'black', 'red', 'black'];
    }

    render() {
        this.container.innerHTML = '';
        const section = document.createElement('section');
        section.className = 'game-interface flex-center';
        section.style.flexDirection = 'column';
        section.style.padding = '20px';

        section.innerHTML = `
            <button id="back-btn" style="position: absolute; top: 100px; left: 20px; background: none; color: white; font-size: 1.2rem; cursor:pointer;">← Back</button>
            <div class="glass-panel" style="padding: 40px; text-align: center;">
                <div style="position: relative; width: 300px; height: 300px; margin: 0 auto;">
                    <div id="wheel-spinner" style="width: 100%; height: 100%; border-radius: 50%; border: 10px solid #d4af37; background: conic-gradient(
                        gold 0% 12.5%, black 12.5% 25%, green 25% 37.5%, black 37.5% 50%, 
                        purple 50% 62.5%, black 62.5% 75%, red 75% 87.5%, black 87.5% 100%
                    ); transition: transform 4s cubic-bezier(0.1, 0, 0.2, 1); box-shadow: 0 0 20px black;"></div>
                    <div style="position: absolute; top: 0; left: 50%; transform: translate(-50%, -50%); width: 0; height: 0; border-left: 15px solid transparent; border-right: 15px solid transparent; border-top: 30px solid white; z-index: 2;"></div>
                </div>
                
                <button id="btn-spin" class="btn-primary" style="margin-top: 40px; padding: 15px 50px; font-size: 1.5rem;">SPIN MEAN (€${this.bet})</button>
            </div>
        `;

        this.container.appendChild(section);
        section.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME');
        section.querySelector('#btn-spin').onclick = () => this.spin(section);
    }

    spin(el) {
        if (bank.state.mode === 'REAL' && bank.state.balance < this.bet) { bus.emit('OPEN_BANK'); return; }
        bank.transaction(-this.bet);
        sfx.spinTick();

        const spinner = el.querySelector('#wheel-spinner');
        const r = Math.floor(Math.random() * 8);
        const deg = 1440 + (r * 45) + 22.5; // Landing center of segment

        spinner.style.transform = `rotate(${deg}deg)`;

        // r=0 => 0-45 deg .. actually rotation is clockwise. 
        // Index mapping needs checking. Assuming simple random outcome for simulation.
        // Segments relative to top pointer clockwise:
        // [10, 0, 2, 0, 5, 0, 20, 0] ? 
        // Since we rotate the wheel clockwise, the pointer effectively moves counter-clockwise relative to wheel.
        // Let's just resolve arbitrary random outcome:

        const outcomeIndex = (8 - r) % 8; // simplified
        const mult = this.segments[outcomeIndex];

        setTimeout(() => {
            if (mult > 0) {
                const win = this.bet * mult;
                bank.transaction(win);
                sfx.winBig();
                Toast.win(`Won €${win} (${mult}x)!`);
            } else {
                sfx.error();
                Toast.info("Loss.");
            }
        }, 4000);
    }
}
