import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';
import { Toast } from '../ui/Toast.js';

export class Scratch {
    constructor(container) {
        this.container = container;
        this.bet = 20;
    }

    render() {
        this.container.innerHTML = '';
        const section = document.createElement('section');
        section.className = 'game-interface flex-center';
        section.style.flexDirection = 'column';
        section.style.padding = '20px';

        section.innerHTML = `
            <button id="back-btn" style="position: absolute; top: 100px; left: 20px; background: none; color: white; font-size: 1.2rem; cursor:pointer;">← Back</button>
            <div class="glass-panel" style="padding: 20px;">
                <h2 class="text-gold text-center">LUCKY SCRATCH</h2>
                <p class="text-center">Match 3 to Win Prize</p>
                
                <div style="position: relative; width: 300px; height: 150px; background: white; margin: 20px auto; border-radius: 10px; overflow: hidden; display: flex; align-items: center; justify-content: center; gap: 20px;">
                    <!-- Hidden Prizes -->
                    <div id="prizes" style="display: flex; gap: 20px; font-size: 1.5rem; font-weight: bold; color: black;">
                        <span>...</span><span>...</span><span>...</span>
                    </div>

                    <!-- Scratch Cover -->
                     <canvas id="scratch-canvas" width="300" height="150" style="position: absolute; top: 0; left: 0; cursor: crosshair;"></canvas>
                </div>

                <div class="text-center">
                    <button id="btn-buy" class="btn-primary" style="padding: 10px 30px;">BUY CARD (€${this.bet})</button>
                </div>
            </div>
        `;

        this.container.appendChild(section);
        this.bindEvents(section);
    }

    bindEvents(el) {
        el.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME');
        el.querySelector('#btn-buy').onclick = () => this.buyCard(el);
    }

    buyCard(el) {
        if (bank.state.mode === 'REAL' && bank.state.balance < this.bet) { bus.emit('OPEN_BANK'); return; }
        bank.transaction(-this.bet);
        sfx.click();

        const canvas = el.querySelector('#scratch-canvas');
        const ctx = canvas.getContext('2d');
        const prizesEl = el.querySelector('#prizes');

        // Reset Cover
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(0, 0, 300, 150);
        ctx.fillStyle = '#444';
        ctx.font = "20px Arial";
        ctx.fillText("SCRATCH HERE", 80, 80);

        // Generate Prizes
        const opts = [10, 20, 50, 100, 1000];
        const res = [
            opts[Math.floor(Math.random() * 5)],
            opts[Math.floor(Math.random() * 5)],
            opts[Math.floor(Math.random() * 5)]
        ];

        // Force win sometimes?
        // Pure random means matching 3 is rare (1/25).

        prizesEl.innerHTML = res.map(r => `<span>€${r}</span>`).join('');

        // Scratch Logic
        let isDrawing = false;
        const scratch = (e) => {
            if (!isDrawing) return;
            const rectifier = canvas.getBoundingClientRect();
            const x = e.clientX - rectifier.left;
            const y = e.clientY - rectifier.top;

            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(x, y, 20, 0, Math.PI * 2);
            ctx.fill();
        };

        canvas.onmousedown = () => isDrawing = true;
        canvas.onmouseup = () => {
            isDrawing = false;
            // Check finish?
            // Assuming user scratches...
            // Auto-reveal after a few secs?
            if (res[0] === res[1] && res[1] === res[2]) {
                setTimeout(() => {
                    bank.transaction(res[0]);
                    Toast.win(`Match! Won €${res[0]}`);
                }, 1000);
            }
        };
        canvas.onmousemove = scratch;
    }
}
