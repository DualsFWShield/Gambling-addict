import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';
import { Toast } from '../ui/Toast.js';

export class Baccarat {
    constructor(container) {
        this.container = container;
        this.bet = 100;
        this.selectedBet = null; // PLAYER, BANKER, TIE
    }

    render() {
        this.container.innerHTML = '';
        const section = document.createElement('section');
        section.className = 'game-interface flex-center';
        section.style.flexDirection = 'column';
        section.style.padding = '20px';

        section.innerHTML = `
            <button id="back-btn" style="position: absolute; top: 100px; left: 20px; background: none; color: white; font-size: 1.2rem; cursor:pointer;">← Back</button>
            <div class="glass-panel" style="width: 100%; max-width: 600px; padding: 30px;">
                <h2 class="text-gold text-center">BACCARAT</h2>
                
                <div style="display: flex; justify-content: space-around; margin: 40px 0;">
                    <button class="bacc-spot" data-type="PLAYER" style="background: #205090; padding: 30px; border-radius: 10px; border:none; color:white; width: 30%;">
                        <div>PLAYER</div>
                        <div style="font-size: 0.8rem;">1:1</div>
                    </button>
                    <button class="bacc-spot" data-type="TIE" style="background: #156030; padding: 30px; border-radius: 10px; border:none; color:white; width: 30%;">
                         <div>TIE</div>
                        <div style="font-size: 0.8rem;">8:1</div>
                    </button>
                    <button class="bacc-spot" data-type="BANKER" style="background: #902020; padding: 30px; border-radius: 10px; border:none; color:white; width: 30%;">
                         <div>BANKER</div>
                        <div style="font-size: 0.8rem;">0.95:1</div>
                    </button>
                </div>
                
                <div id="result-text" style="text-align: center; font-size: 1.5rem; font-weight: bold; min-height: 40px;">Select a bet</div>
            </div>
        `;

        this.container.appendChild(section);

        const spots = section.querySelectorAll('.bacc-spot');
        spots.forEach(btn => {
            btn.onclick = () => {
                if (bank.state.mode === 'REAL' && bank.state.balance < this.bet) { bus.emit('OPEN_BANK'); return; }
                this.play(btn.dataset.type);
            };
        });
        section.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME');
    }

    play(choice) {
        bank.transaction(-this.bet);
        sfx.click();

        const pScore = Math.floor(Math.random() * 9) + 1; // Simplified RNG logic
        const bScore = Math.floor(Math.random() * 9) + 1;

        const resText = this.container.querySelector('#result-text');
        resText.innerHTML = `P: ${pScore} | B: ${bScore}`;

        let winner = 'TIE';
        if (pScore > bScore) winner = 'PLAYER';
        if (bScore > pScore) winner = 'BANKER';

        setTimeout(() => {
            if (choice === winner) {
                let mult = 2;
                if (choice === 'TIE') mult = 9;
                if (choice === 'BANKER') mult = 1.95;

                const win = this.bet * mult;
                bank.transaction(win);
                sfx.winBig();
                Toast.win(`${winner} Wins! You won €${win}`);
            } else {
                sfx.error();
                Toast.info(`${winner} Wins.`);
            }
        }, 500);
    }
}
