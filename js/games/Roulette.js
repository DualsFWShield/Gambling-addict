import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';
import { Toast } from '../ui/Toast.js';

export class Roulette {
    constructor(container) {
        this.container = container;
        this.bets = {};
        this.chips = [10, 50, 100, 500];
        this.selectedChip = 10;
        this.numbers = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
        this.colors = {
            0: 'green',
            1: 'red', 2: 'black', 3: 'red', 4: 'black', 5: 'red', 6: 'black', 7: 'red', 8: 'black', 9: 'red', 10: 'black',
            11: 'black', 12: 'red', 13: 'black', 14: 'red', 15: 'black', 16: 'red', 17: 'black', 18: 'red', 19: 'red', 20: 'black',
            21: 'red', 22: 'black', 23: 'red', 24: 'black', 25: 'red', 26: 'black', 27: 'red', 28: 'black', 29: 'black', 30: 'red',
            31: 'black', 32: 'red', 33: 'black', 34: 'red', 35: 'black', 36: 'red'
        };
    }

    render() {
        this.container.innerHTML = '';
        const section = document.createElement('section');
        section.className = 'game-interface';
        section.style.padding = '80px 20px 20px 20px';
        section.style.display = 'flex';
        section.style.flexDirection = 'column';
        section.style.alignItems = 'center';
        section.style.minHeight = '100vh';

        section.innerHTML = `
            <button id="back-btn" style="position: absolute; top: 100px; left: 20px; background: none; color: white; font-size: 1.2rem; cursor:pointer;">← Back</button>
            <div style="display: flex; flex-wrap: wrap; gap: 40px; justify-content: center; width: 100%; max-width: 1200px;">
                <!-- WHEEL SECTION -->
                <div class="wheel-stage" style="flex: 1; min-width: 300px; display: flex; flex-direction: column; align-items: center;">
                    <div class="wheel-outer" style="width: 300px; height: 300px; border-radius: 50%; background: #442200; border: 10px solid #D4AF37; box-shadow: 0 0 50px rgba(0,0,0,0.8); position: relative; overflow: hidden;">
                        <div id="wheel" style="width: 100%; height: 100%; border-radius: 50%; background: conic-gradient(green 0deg 9.7deg, red 9.7deg 19.4deg, black 19.4deg 29.1deg, red 29.1deg 38.8deg, black 38.8deg 48.5deg, red 48.5deg 58.2deg, black 58.2deg 67.9deg, red 67.9deg 77.6deg, black 77.6deg 87.3deg, red 87.3deg 97deg, black 97deg 106.7deg, black 106.7deg 116.4deg, red 116.4deg 126.1deg, black 126.1deg 135.8deg, red 135.8deg 145.5deg, black 145.5deg 155.2deg, red 155.2deg 164.9deg, black 164.9deg 174.6deg, red 174.6deg 184.3deg, red 184.3deg 194deg, black 194deg 203.7deg, red 203.7deg 213.4deg, black 213.4deg 223.1deg, red 223.1deg 232.8deg, black 232.8deg 242.5deg, red 242.5deg 252.2deg, black 252.2deg 261.9deg, red 261.9deg 271.6deg, black 271.6deg 281.3deg, black 281.3deg 291deg, red 291deg 300.7deg, black 300.7deg 310.4deg, red 310.4deg 320.1deg, black 320.1deg 329.8deg, red 329.8deg 339.5deg, black 339.5deg 349.2deg, red 349.2deg 360deg); transition: transform 4s cubic-bezier(0.25, 0.1, 0.25, 1);"></div>
                        <div style="position: absolute; top: 10px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 10px solid transparent; border-right: 10px solid transparent; border-top: 20px solid white; z-index: 10;"></div>
                        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 50px; height: 50px; background: #D4AF37; border-radius: 50%; z-index: 5;"></div>
                    </div>
                    <div id="last-number" style="margin-top: 20px; font-size: 2rem; font-weight: bold; height: 40px;">-</div>
                </div>

                <!-- BOARD SECTION -->
                <div class="board-stage" style="flex: 2; min-width: 300px;">
                    <div class="glass-panel" style="padding: 20px; text-align: center;">
                        <h3 class="text-gold">Place Bets</h3>
                        <div style="display: flex; gap: 10px; justify-content: center; margin-bottom: 20px;">
                            ${this.chips.map(c => `<div class="chip" data-val="${c}" style="width: 40px; height: 40px; border-radius: 50%; border: 4px dashed white; background: ${c === 10 ? 'blue' : c === 50 ? 'red' : c === 100 ? 'black' : 'gold'}; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.7rem; cursor: pointer; ${this.selectedChip === c ? 'transform: scale(1.2); box-shadow: 0 0 10px white;' : ''}">${c}</div>`).join('')}
                        </div>
                        <div class="roulette-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; background:green; padding: 2px; margin-bottom: 20px;">
                            <div class="bet-spot" data-bet="0" style="grid-column: span 3; background: green; padding: 10px; cursor: pointer; border: 1px solid rgba(255,255,255,0.2);">0</div>
                            ${Array.from({ length: 36 }, (_, i) => i + 1).map(n => `<div class="bet-spot" data-bet="${n}" style="background: ${this.colors[n]}; padding: 15px; cursor: pointer; color: white; font-weight: bold; position: relative;">${n}</div>`).join('')}
                        </div>
                        <div style="display: flex; gap: 2px; margin-bottom: 20px;">
                            <div class="bet-spot" data-bet="red" style="flex: 1; background: red; padding: 10px; cursor: pointer;">RED</div>
                            <div class="bet-spot" data-bet="black" style="flex: 1; background: black; padding: 10px; cursor: pointer;">BLACK</div>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div>Total Bet: <span id="total-bet">0</span></div>
                            <div>
                                <button id="btn-clear" class="btn-danger" style="margin-right: 10px;">Clear</button>
                                <button id="btn-spin-roulette" class="btn-primary">SPIN</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.container.appendChild(section);
        this.bindEvents(section);
    }

    bindEvents(el) {
        el.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME');

        el.querySelectorAll('.chip').forEach(chip => {
            chip.onclick = () => {
                this.selectedChip = parseInt(chip.dataset.val);
                this.render();
            };
        });

        el.querySelectorAll('.bet-spot').forEach(spot => {
            spot.onclick = () => {
                const betKey = spot.dataset.bet;
                if (bank.state.mode === 'REAL' && bank.state.balance < this.selectedChip) {
                    bus.emit('OPEN_BANK');
                    return;
                }

                sfx.click(); // Chip sound
                bank.transaction(-this.selectedChip);
                if (!this.bets[betKey]) this.bets[betKey] = 0;
                this.bets[betKey] += this.selectedChip;

                const indicator = document.createElement('div');
                indicator.className = 'chip-marker';
                indicator.textContent = this.selectedChip;
                indicator.style.cssText = 'position: absolute; width: 20px; height: 20px; background: gold; color: black; border-radius: 50%; font-size: 0.6rem; display: flex; align-items: center; justify-content: center; top: 5px; left: 5px; z-index: 10;';
                spot.appendChild(indicator);

                this.updateTotal(el);
            };
        });

        el.querySelector('#btn-clear').onclick = () => {
            let total = 0;
            for (let k in this.bets) total += this.bets[k];
            bank.transaction(total);
            this.bets = {};
            this.render();
        };

        el.querySelector('#btn-spin-roulette').onclick = () => {
            if (Object.keys(this.bets).length === 0) return;
            const wheel = el.querySelector('#wheel');
            const winNum = this.numbers[Math.floor(Math.random() * this.numbers.length)];
            const winIdx = this.numbers.indexOf(winNum);
            const targetRotation = 1440 + (winIdx * (360 / 37));

            sfx.spinTick(); // Sound
            wheel.style.transform = `rotate(-${targetRotation}deg)`;

            setTimeout(() => {
                this.resolveBets(winNum);
                const ln = el.querySelector('#last-number');
                ln.textContent = `${winNum} (${this.colors[winNum].toUpperCase()})`;
                ln.style.color = this.colors[winNum];
            }, 4000);
        };
    }

    updateTotal(el) {
        let total = 0;
        for (let k in this.bets) total += this.bets[k];
        el.querySelector('#total-bet').textContent = '€' + total;
    }

    resolveBets(winNum) {
        let winnings = 0;
        const color = this.colors[winNum];
        for (let betKey in this.bets) {
            const amt = this.bets[betKey];
            if (betKey === winNum.toString()) winnings += amt * 36;
            else if (betKey === 'red' && color === 'red') winnings += amt * 2;
            else if (betKey === 'black' && color === 'black') winnings += amt * 2;
        }

        if (winnings > 0) {
            bank.transaction(winnings);
            sfx.winBig(); // Win sound
            Toast.win(`You Won €${winnings}!`);
        } else {
            sfx.error(); // Lose sound
            Toast.info("No luck this time.");
        }

        this.bets = {};
        this.render();
    }
}
