import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';
import { Toast } from '../ui/Toast.js';

export class HiLo {
    constructor(container) {
        this.container = container;
        this.currentCard = 0; // 1-13 (Ace-King)
        this.nextCard = 0;
        this.bet = 50;
        this.streak = 0;
        this.multiplier = 1.0;
        this.active = false;

        this.cards = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        this.suits = ['hearts', 'diamonds', 'clubs', 'spades'];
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
             
             <div class="glass-panel" style="width: 100%; max-width: 400px; padding: 30px; border-radius: 20px; text-align: center;">
                <h2 class="text-gold" style="margin-bottom: 30px;">HI-LO LIMITLESS</h2>

                <div id="card-display" style="
                    width: 140px; height: 190px; 
                    background: white; color: black; 
                    border-radius: 10px; margin: 0 auto 30px auto;
                    display: flex; flex-direction: column; align-items: center; justify-content: center;
                    font-size: 4rem; position: relative;
                    box-shadow: 0 10px 20px rgba(0,0,0,0.5);
                    transition: transform 0.3s;
                ">
                    <span id="card-val">?</span>
                    <i id="card-suit" class="fa-solid fa-diamond" style="font-size: 2rem; color: #d44; position: absolute; bottom: 10px; right: 10px;"></i>
                </div>

                <div class="info-bar" style="display: flex; justify-content: space-between; margin-bottom: 20px; font-weight: bold;">
                    <div>Streak: <span id="streak-disp" style="color: #4d4;">0</span></div>
                    <div>Win: €<span id="win-disp">0</span></div>
                </div>

                <div id="controls-start">
                     <button id="btn-start" class="btn-primary" style="width: 100%; padding: 15px;">START GAME (€${this.bet})</button>
                </div>

                <div id="controls-game" class="hidden" style="display: flex; flex-direction: column; gap: 10px;">
                    <div style="display: flex; gap: 10px;">
                        <button id="btn-lo" class="btn-primary" style="flex:1; background: #d44; padding: 15px;">LOWER</button>
                        <button id="btn-hi" class="btn-primary" style="flex:1; background: #4d4; padding: 15px;">HIGHER</button>
                    </div>
                    <button id="btn-cashout" style="width: 100%; padding: 15px; background: #eca90d; border:none; border-radius: 8px; font-weight: bold; cursor: pointer;">CASHOUT</button>
                </div>

             </div>
        `;

        this.container.appendChild(section);
        this.bindEvents(section);
    }

    bindEvents(el) {
        el.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME');

        const startBtn = el.querySelector('#btn-start');
        const gameCtrls = el.querySelector('#controls-game');

        startBtn.onclick = () => {
            if (bank.state.mode === 'REAL' && bank.state.balance < this.bet) { bus.emit('OPEN_BANK'); return; }
            sfx.click();
            bank.transaction(-this.bet);
            startBtn.parentElement.classList.add('hidden');
            gameCtrls.classList.remove('hidden');
            this.startGame();
        };

        el.querySelector('#btn-lo').onclick = () => this.guess(false);
        el.querySelector('#btn-hi').onclick = () => this.guess(true);
        el.querySelector('#btn-cashout').onclick = () => this.cashout();
    }

    startGame() {
        this.active = true;
        this.streak = 0;
        this.multiplier = 1.0;
        this.drawCard();
        this.updateUI();
    }

    drawCard() {
        this.currentCard = Math.floor(Math.random() * 13) + 1; // 1-13
        const suit = this.suits[Math.floor(Math.random() * 4)];
        const isRed = suit === 'hearts' || suit === 'diamonds';

        const cardEl = this.container.querySelector('#card-display');
        cardEl.style.transform = 'rotateY(90deg)';

        setTimeout(() => {
            this.container.querySelector('#card-val').textContent = this.cards[this.currentCard - 1];
            const suitEl = this.container.querySelector('#card-suit');
            suitEl.className = `fa-solid fa-${suit}`;
            suitEl.style.color = isRed ? '#d44' : '#333';
            cardEl.style.color = isRed ? '#d44' : '#333';
            cardEl.style.transform = 'rotateY(0deg)';
            sfx.playTone(600, 'triangle', 0.1, 0.2); // Flip sound
        }, 150);
    }

    guess(isHigher) {
        if (!this.active) return;

        const oldCard = this.currentCard;
        // Logic: Draw NEW card, compare.
        // Actually slightly rigged: in real HiLo we usually know the card. 
        // Here, let's just draw the NEXT card.

        // Save old card visual? No, instant flip for speed.

        const prev = this.currentCard;
        this.drawCard();
        // Wait for flip
        setTimeout(() => {
            const next = this.currentCard;

            let won = false;
            if (isHigher && next >= prev) won = true; // Tie wins? Usually pushing. Let's say >= is win
            if (!isHigher && next <= prev) won = true;

            if (won) {
                this.streak++;
                this.multiplier *= 1.3; // 30% gain per correct guess
                sfx.winSmall();
                this.updateUI();
            } else {
                this.active = false;
                sfx.error();
                Toast.error(`Lost! Card was ${this.cards[next - 1]}`);
                this.reset();
            }
        }, 200);
    }

    cashout() {
        if (!this.active) return;
        const profit = Math.floor(this.bet * this.multiplier);
        bank.transaction(profit);
        sfx.winBig();
        Toast.win(`Won €${profit}`);
        this.active = false;
        this.reset();
    }

    updateUI() {
        this.container.querySelector('#streak-disp').textContent = this.streak;
        this.container.querySelector('#win-disp').textContent = Math.floor(this.bet * this.multiplier);
    }

    reset() {
        this.container.querySelector('#controls-start').classList.remove('hidden');
        this.container.querySelector('#controls-game').classList.add('hidden');
    }
}
