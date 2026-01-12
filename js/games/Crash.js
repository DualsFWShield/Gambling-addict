import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';
import { Toast } from '../ui/Toast.js';

export class Crash {
    constructor(container) {
        this.container = container;
        this.bet = 50;
        this.active = false;
        this.multiplier = 1.0;
        this.crashPoint = 0;
        this.canvas = null;
        this.ctx = null;
        this.rafId = null;
    }

    render() {
        this.container.innerHTML = '';
        const section = document.createElement('section');
        section.className = 'game-interface flex-center';
        section.style.flexDirection = 'column';
        section.style.padding = '20px';
        section.style.minHeight = '100vh';

        section.innerHTML = `
            <button id="back-btn" style="position: absolute; top: 100px; left: 20px; background: none; color: white; font-size: 1.2rem; cursor:pointer; z-index:10;">← Back</button>
            <div class="glass-panel" style="width: 100%; max-width: 800px; padding: 20px; border-radius: 15px; position: relative;">
                <h2 class="text-gold" style="position: absolute; top: 20px; left: 20px; margin: 0;">CRASH</h2>
                <div style="position: absolute; top: 20px; right: 20px; font-weight: bold; font-size: 1.2rem;">€${bank.state.balance.toFixed(2)}</div>
                
                <div style="position: relative; height: 400px; background: #111; border-radius: 10px; margin-top: 50px; overflow: hidden;">
                    <canvas id="crash-canvas" width="800" height="400"></canvas>
                    <div id="multiplier-display" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 5rem; font-weight: bold; color: white;">1.00x</div>
                    <div id="crashed-msg" class="hidden" style="position: absolute; top: 65%; left: 50%; transform: translate(-50%, -50%); font-size: 2rem; color: #d44; font-weight: bold;">CRASHED</div>
                </div>

                <div class="controls" style="margin-top: 20px; display: flex; gap: 20px;">
                    <div style="flex: 1;">
                         <label>Bet Amount</label>
                         <input type="number" id="bet-input" value="${this.bet}" style="width: 100%; padding: 15px; background: #222; border: 1px solid #444; color: white; border-radius: 5px; font-size: 1.2rem;">
                    </div>
                    <button id="btn-action" class="btn-primary" style="flex: 2; font-size: 1.5rem; font-weight: bold;">PLACE BET</button>
                </div>
            </div>
        `;

        this.container.appendChild(section);
        this.canvas = section.querySelector('#crash-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.bindEvents(section);
    }

    bindEvents(el) {
        el.querySelector('#back-btn').onclick = () => {
            cancelAnimationFrame(this.rafId);
            bus.emit('CLOSE_GAME');
        };

        const btn = el.querySelector('#btn-action');
        const input = el.querySelector('#bet-input');

        btn.onclick = () => {
            if (!this.active) {
                this.bet = parseInt(input.value);
                if (bank.state.mode === 'REAL' && bank.state.balance < this.bet) { bus.emit('OPEN_BANK'); return; }

                bank.transaction(-this.bet);
                this.startGame(btn);
            } else {
                this.cashout(btn);
            }
        };
    }

    startGame(btn) {
        this.active = true;
        this.multiplier = 1.0;
        this.crashPoint = this.getCrashPoint();

        btn.textContent = "CASHOUT";
        btn.style.background = "#eca90d";

        const disp = this.container.querySelector('#multiplier-display');
        const crashedMsg = this.container.querySelector('#crashed-msg');
        crashedMsg.classList.add('hidden');
        disp.style.color = "white";

        // Animation Loop
        let startTime = Date.now();
        const loop = () => {
            if (!this.active) return; // Cashed out or crashed

            let elapsed = (Date.now() - startTime) / 1000;
            // Exponential growth function
            this.multiplier = 1.0 + (elapsed * elapsed * 0.1);

            this.drawGraph(elapsed);
            disp.textContent = this.multiplier.toFixed(2) + 'x';

            // Random tick sound
            if (Math.random() < 0.1) sfx.spinTick();

            if (this.multiplier >= this.crashPoint) {
                this.crash(btn, disp, crashedMsg);
            } else {
                this.rafId = requestAnimationFrame(loop);
            }
        };
        this.rafId = requestAnimationFrame(loop);
    }

    crash(btn, disp, msg) {
        this.active = false;
        disp.style.color = "#d44";
        msg.classList.remove('hidden');
        sfx.error();

        btn.textContent = "PLACE BET";
        btn.style.background = "";

        Toast.error(`Crashed at ${this.multiplier.toFixed(2)}x`);
    }

    cashout(btn) {
        this.active = false;
        const win = Math.floor(this.bet * this.multiplier);
        bank.transaction(win);
        sfx.winBig();
        Toast.win(`Cashed out at ${this.multiplier.toFixed(2)}x! (+€${win})`);

        btn.textContent = "PLACE BET";
        btn.style.background = "";
    }

    drawGraph(t) {
        const w = this.canvas.width;
        const h = this.canvas.height;
        this.ctx.clearRect(0, 0, w, h);

        this.ctx.beginPath();
        this.ctx.moveTo(0, h);

        // Simple parabolic curve visualization
        // x = time, y = curve
        this.ctx.quadraticCurveTo(w * 0.5, h, w * 0.8, h * 0.1);

        this.ctx.strokeStyle = "#4d4";
        this.ctx.lineWidth = 5;
        this.ctx.stroke();
    }

    getCrashPoint() {
        // E^x distribution roughly
        // 1% chance of instant crash (1.0x)
        if (Math.random() < 0.03) return 1.0;
        return 1 / (1 - Math.random()) * 0.95; // Capped slightly
    }
}
