import { bank } from './state/Bank.js';
import { bus } from './state/EventBus.js';
import { sfx } from './state/SoundManager.js';
import { Toast } from './ui/Toast.js';

import { MainMenu } from './ui/MainMenu.js';
import { HUD } from './ui/HUD.js';
import { Lobby } from './ui/Lobby.js';
import { BankModal } from './ui/BankModal.js';
import { PaymentModal } from './ui/PaymentModal.js';
import { RealityCheck } from './ui/RealityCheck.js';

// Games
import { DoubleOrNothing } from './games/DoubleOrNothing.js';
import { Slots } from './games/Slots.js';
import { Roulette } from './games/Roulette.js';
import { Mines } from './games/Mines.js';
import { HiLo } from './games/HiLo.js';
import { Crash } from './games/Crash.js';
import { Keno } from './games/Keno.js';
import { Plinko } from './games/Plinko.js';
import { Blackjack } from './games/Blackjack.js';
import { VideoPoker } from './games/VideoPoker.js';
import { Baccarat } from './games/Baccarat.js';
import { Wheel } from './games/Wheel.js';
import { Scratch } from './games/Scratch.js';

class App {
    constructor() {
        this.appEl = document.getElementById('app');
        this.activeGame = null;
        this.init();
        this.initAudio();
    }

    initAudio() {
        document.addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON' || e.target.closest('button') || e.target.closest('.game-card') || e.target.classList.contains('chip')) {
                try { sfx.click(); } catch (e) { }
            }
        });
    }

    init() {
        this.appEl.innerHTML = '';
        if (!bank.state.mode) {
            new MainMenu(this.appEl).render();
        } else {
            this.renderGameLayout();
        }

        bus.on('GAME_RESET', () => bank.reset());

        bus.on('OPEN_BANK', () => {
            try { sfx.buttonPress(); } catch (e) { }
            new BankModal(document.body).render();
        });

        bus.on('OPEN_PAYMENT', () => {
            try { sfx.buttonPress(); } catch (e) { }
            new PaymentModal(document.body).render();
        });

        bus.on('OPEN_REALITY', () => {
            try { sfx.buttonPress(); } catch (e) { }
            this.appEl.innerHTML = '';
            new RealityCheck(this.appEl).render();
        });

        bus.on('PLAY_GAME', (gameId) => this.loadGame(gameId));
        bus.on('CLOSE_GAME', () => this.renderGameLayout());
    }

    renderGameLayout() {
        this.appEl.innerHTML = '';
        this.activeGame = null;
        new HUD(this.appEl).render();
        new Lobby(this.appEl).render();
    }

    loadGame(gameId) {
        const lobby = this.appEl.querySelector('.lobby-container');
        if (lobby) lobby.remove();

        const gameContainer = document.createElement('div');
        gameContainer.id = 'game-container';
        this.appEl.appendChild(gameContainer);

        // Routing
        const games = {
            'double': DoubleOrNothing,
            'slots': Slots,
            'roulette': Roulette,
            'mines': Mines,
            'hilo': HiLo,
            'crash': Crash,
            'keno': Keno,
            'plinko': Plinko,
            'blackjack': Blackjack,
            'poker': VideoPoker,
            'baccarat': Baccarat,
            'wheel': Wheel,
            'scratch': Scratch
        };

        if (games[gameId]) {
            this.activeGame = new games[gameId](gameContainer);
            this.activeGame.render();
        }
    }

    emitPlay(id) { bus.emit('PLAY_GAME', id); }
}

window.app = new App();
