import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';

export class Slots {
    constructor(container) {
        this.container = container;
        this.symbols = ['🍒', '🍋', '🍇', '💎', '7️⃣'];
        this.reelCount = 3;
        this.cost = 50;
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

             <div class="glass-panel" style="padding: 40px; border-radius: 20px; text-align: center; width: 100%; max-width: 600px; position: relative; border: 2px solid var(--color-primary-gold);">
                <div style="position: absolute; top: -15px; left: 50%; transform: translateX(-50%); background: var(--color-primary-gold); color: black; padding: 5px 20px; font-weight: bold; border-radius: 20px; box-shadow: 0 0 10px var(--color-primary-gold);">
                    ROYAL SLOTS
                </div>

                <div class="slots-window" style="
                    display: flex; 
                    gap: 10px; 
                    background: #000; 
                    padding: 20px; 
                    border-radius: 10px; 
                    border: 4px solid #333; 
                    box-shadow: inset 0 0 20px rgba(0,0,0,0.8);
                    margin: 30px 0;
                    overflow: hidden;
                    height: 200px;
                    justify-content: center;
                ">
                    ${[0, 1, 2].map(i => `
                        <div class="reel reel-${i}" style="
                            width: 100px; 
                            background: white; 
                            color: black; 
                            font-size: 4rem; 
                            display: flex; 
                            align-items: center; 
                            justify-content: center;
                            border-radius: 5px;
                            position: relative;
                        ">
                            <span class="symbol">7️⃣</span>
                        </div>
                    `).join('')}
                </div>

                <div class="controls">
                    <div style="margin-bottom: 20px; display:flex; justify-content: center; gap: 20px;">
                        <div>
                             <span class="text-muted" style="font-size:0.8rem;">BET</span>
                             <div style="font-size: 1.5rem; font-weight: bold;">€${this.cost}</div>
                        </div>
                         <div>
                             <span class="text-muted" style="font-size:0.8rem;">WIN</span>
                             <div id="win-display" class="text-gold" style="font-size: 1.5rem; font-weight: bold;">€0</div>
                        </div>
                    </div>
                    
                    <button id="btn-spin" class="btn-primary" style="
                        width: 100%; 
                        font-size: 1.5rem; 
                        padding: 20px; 
                        box-shadow: 0 5px 0 #886a08;
                        transition: 0.1s;
                    ">SPIN</button>
                </div>
            </div>
        `;

        this.container.appendChild(section);
        section.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME');

        const btnSpin = section.querySelector('#btn-spin');
        btnSpin.onmousedown = () => { btnSpin.style.transform = 'translateY(5px)'; btnSpin.style.boxShadow = 'none'; };
        btnSpin.onmouseup = () => { btnSpin.style.transform = 'translateY(0)'; btnSpin.style.boxShadow = '0 5px 0 #886a08'; this.spin(); };
    }

    spin() {
        if (bank.state.mode === 'REAL' && bank.state.balance < this.cost) {
            bus.emit('OPEN_BANK');
            return;
        }

        const btn = this.container.querySelector('#btn-spin');
        if (btn.dataset.spinning === "true") return;
        btn.dataset.spinning = "true";

        bank.transaction(-this.cost);
        sfx.spinTick(); // Start sound
        this.container.querySelector('#win-display').textContent = '€0';

        const reels = this.container.querySelectorAll('.reel .symbol');
        const results = [];

        reels.forEach((reel, index) => {
            let steps = 0;
            const maxSteps = 20 + (index * 10);
            const interval = setInterval(() => {
                reel.textContent = this.getRandomSymbol();
                reel.style.filter = 'blur(5px)';
                if (steps % 2 === 0) sfx.spinTick(); // Tick sound
                steps++;

                if (steps > maxSteps) {
                    clearInterval(interval);
                    const finalSymbol = this.getRandomSymbol();
                    reel.textContent = finalSymbol;
                    reel.style.filter = 'none';
                    results[index] = finalSymbol;
                    sfx.buttonPress(); // Stop thud

                    if (index === this.reelCount - 1) {
                        this.checkWin(results);
                        btn.dataset.spinning = "false";
                    }
                }
            }, 50);
        });
    }

    getRandomSymbol() {
        return this.symbols[Math.floor(Math.random() * this.symbols.length)];
    }

    checkWin(results) {
        const isWin = results[0] === results[1] && results[1] === results[2];

        if (isWin) {
            const sym = results[0];
            let multiplier = 5;
            if (sym === '7️⃣') multiplier = 50;
            if (sym === '💎') multiplier = 20;

            const winAmt = this.cost * multiplier;
            bank.transaction(winAmt);

            sfx.winBig(); // Win Sound

            const winDisplay = this.container.querySelector('#win-display');
            winDisplay.innerHTML = `<span style="font-size: 2rem;">€${winAmt} !!!</span>`;
            winDisplay.classList.add('pulse');
        } else {
            // Near miss logic?
        }
    }
}
