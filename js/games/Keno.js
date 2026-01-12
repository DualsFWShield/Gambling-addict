import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';
import { Toast } from '../ui/Toast.js';

export class Keno {
    constructor(container) {
        this.container = container;
        this.bet = 50;
        this.selected = new Set();
        this.drawing = false;
    }

    render() {
        this.container.innerHTML = '';
        const section = document.createElement('section');
        section.className = 'game-interface flex-center';
        section.style.flexDirection = 'column';
        section.style.padding = '20px';

        section.innerHTML = `
             <button id="back-btn" style="position: absolute; top: 100px; left: 20px; background: none; color: white; font-size: 1.2rem; cursor:pointer;">← Back</button>
             
             <div class="glass-panel" style="padding: 20px; max-width: 600px; width: 100%;">
                <h2 class="text-gold text-center">KENO 40</h2>
                <p class="text-center text-muted">Pick up to 10 numbers.</p>

                <div id="keno-grid" style="display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; margin: 20px 0;">
                    ${Array.from({ length: 40 }).map((_, i) => `
                        <button class="keno-ball" data-n="${i + 1}" style="
                            aspect-ratio: 1; border-radius: 50%; border: none; background: #333; color: white; font-weight: bold; cursor: pointer; transition: 0.2s;
                        ">${i + 1}</button>
                    `).join('')}
                </div>
                
                <div class="controls" style="display: flex; gap: 10px; margin-top: 20px;">
                    <button id="btn-clear" class="btn-danger" style="flex: 1;">CLEAR</button>
                    <button id="btn-play" class="btn-primary" style="flex: 3;">PLAY €${this.bet}</button>
                </div>
             </div>
        `;

        this.container.appendChild(section);
        this.bindEvents(section);
    }

    bindEvents(el) {
        el.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME');
        el.querySelector('#btn-clear').onclick = () => {
            this.selected.clear();
            this.updateGrid();
        };

        const playBtn = el.querySelector('#btn-play');
        playBtn.onclick = () => {
            if (this.selected.size === 0 || this.drawing) return;
            if (bank.state.mode === 'REAL' && bank.state.balance < this.bet) { bus.emit('OPEN_BANK'); return; }

            this.playGame(el);
        };

        el.querySelectorAll('.keno-ball').forEach(b => {
            b.onclick = () => {
                if (this.drawing) return;
                const n = parseInt(b.dataset.n);
                if (this.selected.has(n)) this.selected.delete(n);
                else if (this.selected.size < 10) {
                    this.selected.add(n);
                    sfx.click();
                }
                this.updateGrid();
            };
        });
    }

    updateGrid() {
        const balls = this.container.querySelectorAll('.keno-ball');
        balls.forEach(b => {
            const n = parseInt(b.dataset.n);
            b.style.background = this.selected.has(n) ? '#eca90d' : '#333';
            b.style.color = this.selected.has(n) ? 'black' : 'white';
            b.style.transform = this.selected.has(n) ? 'scale(1.1)' : 'none';
        });
    }

    playGame(el) {
        this.drawing = true;
        bank.transaction(-this.bet);

        // Reset non-selected visuals
        this.updateGrid();

        const drawn = new Set();
        let i = 0;
        const interval = setInterval(() => {
            // Draw random number 1-40
            let n;
            do { n = Math.floor(Math.random() * 40) + 1; } while (drawn.has(n));
            drawn.add(n);

            // Visualize
            const ball = el.querySelector(`.keno-ball[data-n="${n}"]`);
            if (this.selected.has(n)) {
                ball.style.background = '#4d4'; // HIT
                sfx.winSmall();
            } else {
                ball.style.background = '#d44'; // MISS
                sfx.spinTick();
            }

            i++;
            if (i >= 10) { // Draw 10 numbers
                clearInterval(interval);
                this.calculateWin(drawn);
                this.drawing = false;
            }
        }, 200);
    }

    calculateWin(drawn) {
        let hits = 0;
        this.selected.forEach(n => { if (drawn.has(n)) hits++; });

        let multiplier = 0;
        // Simple payout table
        if (hits >= 2) multiplier = hits; // 2x, 3x...
        if (hits >= 5) multiplier = hits * 2;
        if (hits >= 8) multiplier = 100;

        if (multiplier > 0) {
            const win = this.bet * multiplier;
            bank.transaction(win);
            sfx.winBig();
            Toast.win(`Keno! ${hits} Hits! Won €${win}`);
        } else {
            Toast.info(`Matched ${hits}. No prize.`);
        }
    }
}
