import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';
import { Toast } from '../ui/Toast.js';

export class Blackjack {
    constructor(container) {
        this.container = container;
        this.bet = 100;
        this.deck = [];
        this.playerHand = [];
        this.dealerHand = [];
        this.phase = 'BET'; // BET, ACTION, DONE
    }

    render() {
        this.container.innerHTML = '';
        const section = document.createElement('section');
        section.className = 'game-interface flex-center';
        section.style.flexDirection = 'column';
        section.style.padding = '20px';

        section.innerHTML = `
             <button id="back-btn" style="position: absolute; top: 100px; left: 20px; background: none; color: white; font-size: 1.2rem; cursor:pointer;">← Back</button>
             
             <div class="glass-panel" style="width: 100%; max-width: 800px; padding: 20px; min-height: 500px; display: flex; flex-direction: column; justify-content: space-between;">
                 <h3 class="text-gold text-center">BLACKJACK PAYS 3:2</h3>
                 
                 <!-- Dealer -->
                 <div style="text-align: center;">
                    <div style="font-size: 0.8rem; color: #888; margin-bottom: 10px;">DEALER</div>
                    <div id="dealer-hand" style="display: flex; justify-content: center; gap: 10px; height: 120px;"></div>
                    <div id="dealer-score" style="font-weight: bold; margin-top: 5px;"></div>
                 </div>

                 <!-- Player -->
                  <div style="text-align: center;">
                    <div id="player-score" style="font-weight: bold; margin-bottom: 5px;"></div>
                    <div id="player-hand" style="display: flex; justify-content: center; gap: 10px; height: 120px;"></div>
                    <div style="font-size: 0.8rem; color: #888; margin-top: 10px;">YOU</div>
                 </div>

                 <!-- Controls -->
                 <div id="controls-area" style="display: flex; justify-content: center; gap: 20px; margin-top: 20px;">
                    <button id="btn-deal" class="btn-primary" style="padding: 15px 40px; font-size: 1.2rem;">DEAL (€${this.bet})</button>
                    <div id="action-btns" class="hidden" style="display: flex; gap: 10px;">
                        <button id="btn-hit" class="btn-primary" style="background: #007bff;">HIT</button>
                        <button id="btn-stand" class="btn-primary" style="background: #dc3545;">STAND</button>
                        <button id="btn-double" class="btn-primary" style="background: #eca90d;">DOUBLE</button>
                    </div>
                 </div>
             </div>
        `;

        this.container.appendChild(section);
        this.bindEvents(section);
    }

    bindEvents(el) {
        el.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME');

        el.querySelector('#btn-deal').onclick = () => this.deal();
        el.querySelector('#btn-hit').onclick = () => this.hit();
        el.querySelector('#btn-stand').onclick = () => this.stand();
        el.querySelector('#btn-double').onclick = () => this.double();
    }

    createDeck() {
        const suits = ['♠', '♥', '♣', '♦'];
        const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
        this.deck = [];
        for (let s of suits) {
            for (let v of values) {
                this.deck.push({ s, v });
            }
        }
        // Shuffle
        this.deck.sort(() => Math.random() - 0.5);
    }

    getCardValue(card) {
        if (['J', 'Q', 'K'].includes(card.v)) return 10;
        if (card.v === 'A') return 11;
        return parseInt(card.v);
    }

    calculateScore(hand) {
        let score = 0;
        let aces = 0;
        for (let c of hand) {
            score += this.getCardValue(c);
            if (c.v === 'A') aces++;
        }
        while (score > 21 && aces > 0) {
            score -= 10;
            aces--;
        }
        return score;
    }

    renderCard(card, targetId, hidden = false) {
        const div = document.createElement('div');
        Object.assign(div.style, {
            width: '80px', height: '110px', background: hidden ? '#333' : 'white', borderRadius: '8px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.5rem', fontWeight: 'bold', boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
            color: hidden ? 'transparent' : (['♥', '♦'].includes(card.s) ? '#d44' : '#111')
        });

        if (!hidden) {
            div.innerHTML = `<div>${card.v}</div><div style="font-size: 2rem;">${card.s}</div>`;
        } else {
            div.innerHTML = `<i class="fa-solid fa-diamond" style="color: #444; font-size: 2rem;"></i>`;
        }

        document.getElementById(targetId).appendChild(div);
        sfx.playTone(600, 'triangle', 0.05, 0.1);
    }

    deal() {
        if (bank.state.mode === 'REAL' && bank.state.balance < this.bet) { bus.emit('OPEN_BANK'); return; }
        bank.transaction(-this.bet);

        this.createDeck();
        this.playerHand = [this.deck.pop(), this.deck.pop()];
        this.dealerHand = [this.deck.pop(), this.deck.pop()];
        this.phase = 'ACTION';

        this.updateUI();

        // Blackjack check
        const pScore = this.calculateScore(this.playerHand);
        if (pScore === 21) {
            this.stand(); // Auto win usually, but let's just trigger logic
        }
    }

    hit() {
        this.playerHand.push(this.deck.pop());
        this.updateUI();
        if (this.calculateScore(this.playerHand) > 21) {
            this.endRound();
        }
    }

    double() {
        if (bank.state.balance < this.bet) { Toast.error("Insufficient funds"); return; }
        bank.transaction(-this.bet); // Add bet
        this.bet *= 2;
        this.playerHand.push(this.deck.pop());
        this.updateUI();
        if (this.calculateScore(this.playerHand) <= 21) {
            this.stand();
        } else {
            this.endRound();
        }
    }

    stand() {
        // Dealer Play
        let dScore = this.calculateScore(this.dealerHand);
        while (dScore < 17) {
            this.dealerHand.push(this.deck.pop());
            dScore = this.calculateScore(this.dealerHand);
        }
        this.endRound();
    }

    updateUI() {
        const pArea = document.getElementById('player-hand');
        const dArea = document.getElementById('dealer-hand');
        pArea.innerHTML = '';
        dArea.innerHTML = '';

        this.playerHand.forEach(c => this.renderCard(c, 'player-hand'));

        // Hide dealer 2nd card if ACTION
        this.dealerHand.forEach((c, i) => this.renderCard(c, 'dealer-hand', (i === 1 && this.phase === 'ACTION')));

        document.getElementById('player-score').textContent = this.calculateScore(this.playerHand);
        document.getElementById('dealer-score').textContent = this.phase === 'ACTION' ? '?' : this.calculateScore(this.dealerHand);

        const dealBtn = document.getElementById('btn-deal');
        const acts = document.getElementById('action-btns');

        if (this.phase === 'ACTION') {
            dealBtn.classList.add('hidden');
            acts.classList.remove('hidden');
        } else {
            dealBtn.classList.remove('hidden');
            acts.classList.add('hidden');
        }
    }

    endRound() {
        this.phase = 'DONE';
        this.updateUI();

        const pScore = this.calculateScore(this.playerHand);
        const dScore = this.calculateScore(this.dealerHand);

        if (pScore > 21) {
            Toast.error("Bust! You lose.");
        } else if (dScore > 21) {
            this.win(2);
            Toast.win("Dealer Bust! You Win.");
        } else if (pScore > dScore) {
            if (pScore === 21 && this.playerHand.length === 2) {
                this.win(2.5); // BJ Payout
                Toast.win("Blackjack!");
            } else {
                this.win(2);
                Toast.win("You Win!");
            }
        } else if (pScore === dScore) {
            this.win(1); // Push
            Toast.info("Push.");
        } else {
            Toast.error("Dealer Wins.");
        }

        // Reset Bet if doubled?
        // Logic handles payouts based on current THIS.BET
        // Needs reset for next round...
        setTimeout(() => { if (this.bet > 100) this.bet = 100; }, 2000);
    }

    win(mult) {
        bank.transaction(this.bet * mult);
        sfx.winBig();
    }
}
