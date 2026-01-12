import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';

export class DoubleOrNothing {
    constructor(container) {
        this.container = container;
        this.betAmount = 10;
        this.currentRotation = 0;
    }

    render() {
        // Cleanup existing if re-rendering
        const existing = this.container.querySelector('.game-interface');
        if (existing) existing.remove();

        const section = document.createElement('section');
        section.className = 'game-interface flex-center';
        section.style.flexDirection = 'column';
        section.style.padding = '20px';
        section.style.height = 'calc(100vh - 100px)';

        section.innerHTML = `
            <button id="back-btn" style="position: absolute; top: 100px; left: 20px; background: none; color: white; font-size: 1.2rem; cursor:pointer;">← Back</button>
            
            <div class="glass-panel" style="padding: 40px; text-align: center; width: 100%; max-width: 400px;">
                <h2 class="text-gold" style="margin-bottom: 20px;">X2 Double</h2>
                
                <div id="coin-container" style="perspective: 1000px; margin: 40px auto; width: 150px; height: 150px;">
                    <div id="coin" style="width: 100%; height: 100%; position: relative; transform-style: preserve-3d; transition: transform 3s ease-out;">
                        <div class="side front" style="position: absolute; width:100%; height:100%; backface-visibility: hidden; border-radius: 50%; background: #D4AF37; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 20px rgba(212, 175, 55, 0.5);">
                            <span style="font-size: 3rem; font-weight: bold; color: #5c4805;">WIN</span>
                        </div>
                        <div class="side back" style="position: absolute; width:100%; height:100%; backface-visibility: hidden; border-radius: 50%; background: #333; transform: rotateY(180deg); display: flex; align-items: center; justify-content: center; border: 4px solid #555;">
                            <span style="font-size: 3rem; font-weight: bold; color: #888;">LOSE</span>
                        </div>
                    </div>
                </div>

                <div class="controls" style="margin-top: 30px;">
                    <div style="margin-bottom: 20px;">
                        <label class="text-muted" style="font-size: 0.8rem;">BET AMOUNT</label>
                        <div style="display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 5px;">
                            <button id="dec-bet" style="background:#333; color:white; width:30px; height:30px; border-radius:4px; cursor:pointer;">-</button>
                            <input type="number" id="bet-input" value="10" style="width:80px; text-align: center; background: transparent; border: 1px solid #555; color: white; padding: 5px; font-size: 1.2rem;">
                            <button id="inc-bet" style="background:#333; color:white; width:30px; height:30px; border-radius:4px; cursor:pointer;">+</button>
                        </div>
                    </div>

                    <button id="btn-flip" class="btn-primary" style="width: 100%; font-size: 1.5rem; padding: 15px;">DOUBLE IT</button>
                    <div id="result-msg" style="height: 20px; margin-top: 15px; font-weight: bold;"></div>
                </div>
            </div>
        `;

        this.container.appendChild(section);

        // Binding
        const coin = section.querySelector('#coin');
        const btnFlip = section.querySelector('#btn-flip');
        const input = section.querySelector('#bet-input');
        const msg = section.querySelector('#result-msg');

        section.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME');
        section.querySelector('#inc-bet').onclick = () => { input.value = parseInt(input.value) + 10; };
        section.querySelector('#dec-bet').onclick = () => { input.value = Math.max(10, parseInt(input.value) - 10); };

        btnFlip.onclick = () => {
            const bet = parseInt(input.value);
            if (isNaN(bet) || bet <= 0) return;

            // Check funds (unless infinite)
            if (bank.state.mode === 'REAL' && bank.state.balance < bet) {
                bus.emit('OPEN_BANK'); // Prompt user to get money
                return;
            }

            // Deduct immediately
            bank.transaction(-bet);

            // UI Lock
            btnFlip.disabled = true;
            msg.textContent = '';

            // 50/50 Chance
            const isWin = Math.random() >= 0.5;

            // Animation Math
            // Force at least 5 spins (1800 deg)
            // If Win: land on multiple of 360 (0, 360, 720...)
            // If Lose: land on multiple of 360 + 180 (180, 540...)
            const spins = 5;
            const baseTarget = this.currentRotation + (spins * 360);

            // Normalize baseTarget to be a clean multiple of 360
            let target = Math.ceil(baseTarget / 360) * 360;

            if (!isWin) {
                target += 180;
            }

            this.currentRotation = target;
            coin.style.transform = `rotateY(${this.currentRotation}deg)`;

            setTimeout(() => {
                if (isWin) {
                    bank.transaction(bet * 2);
                    msg.innerHTML = `<span class="text-gold">YOU WON ${bet * 2}€!</span>`;
                } else {
                    msg.innerHTML = `<span class="text-danger">LOST ${bet}€...</span>`;
                }
                btnFlip.disabled = false;
            }, 3000);
        };
    }
}
