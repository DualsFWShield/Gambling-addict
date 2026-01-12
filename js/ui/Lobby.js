import { bus } from '../state/EventBus.js';
import { bank } from '../state/Bank.js';

export class Lobby {
    constructor(container) {
        this.container = container;
    }

    render() {
        const lobby = document.createElement('div');
        lobby.className = 'lobby-container';
        lobby.style.paddingBottom = '50px';

        // 1. Hero Section (Caroussel / Promo)
        lobby.innerHTML = `
            <!-- Hero Banner -->
            <!-- Hero Banner -->
            <div class="hero-section" style="
                min-height: 350px; 
                background: linear-gradient(to bottom, transparent, #080808), url('https://placehold.co/1200x600/0a0a0a/333?text=HIGH+ROLLERS+ONLY'); 
                background-size: cover; 
                background-position: center;
                position: relative;
                display: flex;
                align-items: flex-end;
                padding: 30px;
                margin-bottom: 30px;
                border-radius: 0 0 20px 20px;
                box-shadow: 0 10px 50px rgba(0,0,0,0.5);
            ">
                <div class="hero-content fade-in" style="max-width: 600px; z-index: 2;">
                    <span style="background: linear-gradient(90deg, #D4AF37, #F4CF57); color: black; padding: 4px 12px; font-weight: 800; border-radius: 20px; font-size: 0.75rem; margin-bottom: 12px; display: inline-block; letter-spacing: 1px;">WELCOME BONUS ACTIVE</span>
                    <h1 class="text-gold" style="font-size: clamp(2rem, 5vw, 3.5rem); line-height: 1.1; margin-bottom: 15px;">
                        WIN BIG.<br><span style="color:white; -webkit-text-fill-color: initial;">LOSE IT ALL.</span>
                    </h1>
                    <p style="color: #ccc; margin-bottom: 25px; font-size: 1rem; max-width: 90%;">
                        The most immersive 0-cost gambling simulation. 
                    </p>
                    <button id="cta-deposit" class="btn-primary" style="padding: 15px 30px; font-size: 1rem; width: fit-content;">GET CREDITS</button>
                </div>
            </div>

            <!-- Jackpots Ticker (Fake) -->
            <div class="glass-panel jackpot-panel" style="margin: 0 20px 40px 20px; padding: 20px; display: flex; justify-content: space-around; align-items: center; border: 1px solid rgba(212, 175, 55, 0.2);">
                <div style="text-align: center;">
                    <div style="color: var(--color-primary-gold); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px;">Mega Jackpot</div>
                    <div class="jackpot-counter text-gold" style="font-family: var(--font-head); font-size: 2rem; font-weight: 900;">€4,291,032.55</div>
                </div>
                <div class="jackpot-divider" style="width: 1px; height: 50px; background: rgba(255,255,255,0.1);"></div>
                <div style="text-align: center;">
                    <div style="color: #Silver; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px;">Daily Drop</div>
                    <div style="font-family: var(--font-head); font-size: 2rem; font-weight: 900; color: #e0e0e0;">€12,500.00</div>
                </div>
            </div>

            <!-- Categories -->
            <div style="padding: 0 20px;">
                
                <!-- Category: ALL GAMES -->
                <div style="margin-bottom: 40px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                        <h3 style="display: flex; align-items: center; gap: 10px;">
                            <i class="fa-solid fa-gamepad" style="color: var(--color-primary-gold);"></i> All Games
                        </h3>
                    </div>
                    
                    <div class="game-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 15px;">
                        ${this.renderCard('Mines', 'fa-bomb', 'mines', '#d44')}
                        ${this.renderCard('Crash', 'fa-chart-line', 'crash', '#eca90d')}
                        ${this.renderCard('Plinko', 'fa-grip-vertical', 'plinko', '#4d4')}
                        ${this.renderCard('Blackjack', 'fa-diamond', 'blackjack', 'white')}
                        ${this.renderCard('Roulette', 'fa-dharmachakra', 'roulette', 'red')}
                        ${this.renderCard('Slots', 'fa-7', 'slots', 'gold')}
                        ${this.renderCard('Hi-Lo', 'fa-arrow-up-right-dots', 'hilo', 'cyan')}
                        ${this.renderCard('Keno', 'fa-table-cells', 'keno', 'orange')}
                        ${this.renderCard('Video Poker', 'fa-spade', 'poker', 'purple')}
                        ${this.renderCard('Baccarat', 'fa-scale-balanced', 'baccarat', 'brown')}
                        ${this.renderCard('Wheel of Fortune', 'fa-rotate', 'wheel', 'lime')}
                        ${this.renderCard('Scratch Cards', 'fa-ticket', 'scratch', 'silver')}
                        ${this.renderCard('Double or Nothing', 'fa-coins', 'double', 'gold')}
                    </div>
                </div>

                <!-- Category: LIVE CASINO -->
                <div style="margin-bottom: 40px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                        <h3 style="display: flex; align-items: center; gap: 10px;">
                            <span class="live-dot"></span> <span style="color: var(--color-primary-gold);">Live Selection</span>
                        </h3>
                    </div>
                     <div class="game-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 15px;">
                        <div class="glass-panel game-card" style="height: 180px; background: #111; display: flex; align-items: center; justify-content: center; flex-direction: column; opacity: 0.7; position: relative;">
                            <div style="position: absolute; top: 10px; left: 10px; background: red; color: white; padding: 2px 6px; border-radius: 4px; font-size: 0.6rem; font-weight: bold; display: flex; align-items: center; gap: 4px;">
                                <span style="width: 6px; height: 6px; background: white; border-radius: 50%;"></span> LIVE
                            </div>
                            <i class="fa-solid fa-user-tie float-anim" style="font-size: 3rem; margin-bottom: 15px; color: #555;"></i>
                            <span class="text-muted">VIP Blackjack</span>
                            <small style="color: #444;">243 Players</small>
                        </div>
                         <div class="glass-panel game-card" style="height: 180px; background: #111; display: flex; align-items: center; justify-content: center; flex-direction: column; opacity: 0.7; position: relative;">
                             <div style="position: absolute; top: 10px; left: 10px; background: red; color: white; padding: 2px 6px; border-radius: 4px; font-size: 0.6rem; font-weight: bold; display: flex; align-items: center; gap: 4px;">
                                <span style="width: 6px; height: 6px; background: white; border-radius: 50%;"></span> LIVE
                            </div>
                            <i class="fa-solid fa-crown float-anim" style="font-size: 3rem; margin-bottom: 15px; color: #555; animation-delay: 1s;"></i>
                            <span class="text-muted">High Roller Baccarat</span>
                             <small style="color: #444;">12 Players</small>
                        </div>
                     </div>
                </div>

            </div>

            <!-- Footer -->
            <footer style="
                border-top: 1px solid #333; 
                margin-top: 50px; 
                padding: 40px 20px; 
                background: #000; 
                color: #555; 
                font-size: 0.8rem;
                text-align: center;
            ">
                <div style="margin-bottom: 20px; font-size: 1.5rem; filter: grayscale(100%); opacity: 0.5;">
                    💳 🏦 🍎 🤖
                </div>
                <p style="margin-bottom: 10px;">
                    Gumbling Addict is operated by FakeCorp Ltd. Licensed in the Void. 
                    Gambling can be addictive. Stop when the fun stops (or when user debt > 1M).
                </p>
                <p>
                    COPYRIGHT © 2026 GUMBLING ADDICT. ALL RIGHTS RESERVED.
                </p>
                
                <div style="margin-top: 30px; border: 1px solid #333; padding: 20px; display: inline-block;">
                    <h4 style="color: #666; margin-bottom: 5px;">RESPONSIBLE GAMING</h4>
                    This site is a simulation designed to demonstrate the dangers of gambling addiction.
                    <br>NO REAL MONEY IS INVOLVED.
                </div>
            </footer>
        `;

        this.container.appendChild(lobby);

        // --- Bind Events ---

        // Use standard event delegation or direct binding
        lobby.querySelector('#cta-deposit').onclick = () => {
            bus.emit('OPEN_PAYMENT'); // Changed from OPEN_BANK to OPEN_PAYMENT
        };

        // Bind clicks
        lobby.querySelectorAll('.game-card[data-game]').forEach(card => {
            card.onclick = () => {
                // Sound handled by global listner in main.js roughly, but let's be safe
                // or just rely on global. Global is safer.
                this.emitPlay(card.dataset.game);
            };
        });

        // Start Ticker Animation
        this.runTicker(lobby.querySelector('.jackpot-counter'));
    }

    renderCard(title, icon, id, color) {
        return `
            <div class="glass-panel game-card" data-game="${id}" style="
                height: 150px; background: #1a1a1a; 
                display: flex; align-items: center; justify-content: center; 
                flex-direction: column; cursor: pointer; transition: 0.3s;
                border: 1px solid #333; position: relative; overflow: hidden;
            ">
                <i class="fa-solid ${icon} float-anim" style="font-size: 3rem; margin-bottom: 15px; color: ${color};"></i>
                <span class="text-muted" style="font-weight: bold; letter-spacing: 1px;">${title.toUpperCase()}</span>
            </div>
        `;
    }

    emitPlay(id) {
        bus.emit('PLAY_GAME', id);
    }

    runTicker(el) {
        let val = 4291032.55;
        setInterval(() => {
            val += Math.random() * 0.5;
            el.textContent = new Intl.NumberFormat('en-DE', { style: 'currency', currency: 'EUR' }).format(val);
        }, 2000);
    }
}
