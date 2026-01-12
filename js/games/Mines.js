import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';
import { Toast } from '../ui/Toast.js';

export class Mines {
    constructor(container) {
        this.container = container;
        this.gridSize = 5;
        this.mineCount = 3;
        this.bet = 50;
        this.active = false;
        this.grid = []; // Stores {isMine: bool, revealed: bool}
        this.revealedCount = 0;
        this.currentMultiplier = 1.0;
    }

    render() {
        this.container.innerHTML = '';
        const section = document.createElement('section');
        section.className = 'game-interface flex-center';
        section.style.flexDirection = 'column';
        section.style.padding = '20px';
        section.style.minHeight = '100vh';

        section.innerHTML = `
            <button id="back-btn" style="position: absolute; top: 100px; left: 20px; background: none; color: white; font-size: 1.2rem; cursor:pointer;">← Back</button>
            <div class="glass-panel" style="padding: 30px; border-radius: 15px; width: 100%; max-width: 500px; border: 1px solid #444;">
                <h2 class="text-gold" style="text-align: center; margin-bottom: 20px;">DIAMOND MINES</h2>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 20px; background: #111; padding: 15px; border-radius: 10px;">
                    <div>
                        <div style="font-size: 0.8rem; color: #888;">BET</div>
                        <div style="font-weight: bold; font-size: 1.2rem;">€${this.bet}</div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 0.8rem; color: #888;">CURRENT WIN</div>
                        <div style="font-weight: bold; font-size: 1.2rem; color: #4d4;">€<span id="cashout-val">0</span></div>
                    </div>
                </div>

                <div id="mines-grid" style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 20px;">
                    ${Array.from({ length: 25 }).map((_, i) => `
                        <div class="mine-cell" data-i="${i}" style="aspect-ratio: 1; background: #333; border-radius: 8px; cursor: pointer; transition: 0.1s; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; box-shadow: 0 4px 0 #111;">
                        </div>
                    `).join('')}
                </div>

                <div class="controls" style="display: flex; gap: 10px;">
                    <div style="flex:1; display: flex; align-items: center; gap: 10px;">
                         <label>Mines:</label>
                         <select id="mine-count" style="background:#222; color:white; border: 1px solid #444; padding: 5px;">
                            <option value="1">1</option>
                            <option value="3" selected>3</option>
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="24">24 (WTF)</option>
                         </select>
                    </div>
                    <button id="btn-action" class="btn-primary" style="flex: 2; padding: 15px; font-weight: bold;">START GAME</button>
                </div>
            </div>
        `;

        this.container.appendChild(section);
        this.bindEvents(section);
    }

    bindEvents(el) {
        el.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME');

        const btn = el.querySelector('#btn-action');
        const mineSelect = el.querySelector('#mine-count');
        const cells = el.querySelectorAll('.mine-cell');

        mineSelect.onchange = () => { this.mineCount = parseInt(mineSelect.value); };

        btn.onclick = () => {
            sfx.click();
            if (!this.active) {
                this.startGame();
                btn.textContent = "CASHOUT";
                btn.classList.replace('btn-primary', 'btn-success');
                btn.style.background = '#28a745';
                mineSelect.disabled = true;
            } else {
                this.cashout();
            }
        };

        cells.forEach(cell => {
            cell.onclick = () => {
                if (!this.active || cell.classList.contains('revealed')) return;
                this.reveal(cell, parseInt(cell.dataset.i));
            };
        });
    }

    startGame() {
        if (bank.state.mode === 'REAL' && bank.state.balance < this.bet) {
            bus.emit('OPEN_BANK');
            return;
        }

        bank.transaction(-this.bet);
        this.active = true;
        this.revealedCount = 0;
        this.currentMultiplier = 1.0;

        // Generate Grid
        this.grid = Array(25).fill(null).map(() => ({ isMine: false, revealed: false }));
        let placed = 0;
        while (placed < this.mineCount) {
            const idx = Math.floor(Math.random() * 25);
            if (!this.grid[idx].isMine) {
                this.grid[idx].isMine = true;
                placed++;
            }
        }

        // Reset UI
        const cells = this.container.querySelectorAll('.mine-cell');
        cells.forEach(c => {
            c.className = 'mine-cell';
            c.style.background = '#333';
            c.innerHTML = '';
            c.style.boxShadow = '0 4px 0 #111';
            c.style.transform = 'none';
        });

        this.updateStats();
    }

    reveal(el, index) {
        const cellData = this.grid[index];
        cellData.revealed = true;
        el.classList.add('revealed');
        el.style.transform = 'translateY(4px)';
        el.style.boxShadow = 'none';

        if (cellData.isMine) {
            // BOOM
            sfx.error(); // Explosion sound?
            el.style.background = '#d44';
            el.innerHTML = '<i class="fa-solid fa-bomb" style="color: black;"></i>';
            this.gameOver(false);
        } else {
            // Gem
            sfx.playTone(800 + (this.revealedCount * 100), 'sine', 0.1, 0.3); // Pitch increments
            el.style.background = '#4d4';
            el.innerHTML = '<i class="fa-regular fa-gem" style="color: white;"></i>';
            this.revealedCount++;
            this.calculateMultiplier();
        }
    }

    calculateMultiplier() {
        // Simple multiplier logic: decreases odds = higher payout
        // Multiplier = (Total Cells / (Total Cells - Mines)) ^ GemsFound roughly
        // Simplified:
        const safeCells = 25 - this.mineCount;
        const remainingSafe = safeCells - this.revealedCount;
        // Basic increment for simulation
        const previousVal = this.bet * this.currentMultiplier;
        // Each step adds value based on risk
        const riskFactor = 1 + (this.mineCount / 25);
        this.currentMultiplier *= (1 + (0.1 * this.mineCount));

        this.updateStats();
    }

    updateStats() {
        const val = Math.floor(this.bet * this.currentMultiplier);
        this.container.querySelector('#cashout-val').textContent = this.active ? val : 0;
    }

    cashout() {
        if (!this.active) return;
        const winAmt = Math.floor(this.bet * this.currentMultiplier);
        bank.transaction(winAmt);
        sfx.winBig();
        Toast.win(`Cashed out €${winAmt}`);
        this.gameOver(true);
    }

    gameOver(won) {
        this.active = false;
        const btn = this.container.querySelector('#btn-action');
        const mineSelect = this.container.querySelector('#mine-count');

        btn.textContent = "START GAME";
        btn.classList.replace('btn-success', 'btn-primary');
        btn.style.background = '';
        mineSelect.disabled = false;

        if (!won) {
            Toast.error("BOOM! You lost.");
            // Reveal all mines
            this.grid.forEach((c, i) => {
                if (c.isMine) {
                    const cell = this.container.querySelector(`.mine-cell[data-i="${i}"]`);
                    cell.style.background = '#d44';
                    cell.innerHTML = '<i class="fa-solid fa-bomb"></i>';
                }
            });
        }
    }
}
