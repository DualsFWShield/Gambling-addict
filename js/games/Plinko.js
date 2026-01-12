import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';
import { Toast } from '../ui/Toast.js';
import { WinOverlay } from '../ui/WinOverlay.js';

export class Plinko {
    constructor(container) {
        this.container = container;
        this.bet = 50;
        this.rows = 12; // Increased rows
        this.inProgress = false;
    }

    render() {
        this.container.innerHTML = '';
        const section = document.createElement('section');
        section.className = 'game-interface flex-center';
        section.style.flexDirection = 'column';
        section.style.padding = '20px';

        section.innerHTML = `
             <button id="back-btn" style="position: absolute; top: 100px; left: 20px; background: none; color: white; font-size: 1.2rem; cursor:pointer; z-index:100;">← Back</button>
             
             <!-- Game Board -->
             <div class="glass-panel" style="position:relative; width: 600px; height: 700px; background: #0b0b0b; overflow: hidden; border-radius: 20px; border: 2px solid #333;">
                
                <!-- Pyramid -->
                <div id="plinko-board" style="position: absolute; top: 50px; left: 0; width: 100%; height: 500px; pointer-events:none;"></div>
                
                <!-- Multipliers -->
                <div id="buckets" style="position: absolute; bottom: 80px; left:0; width: 100%; display: flex; justify-content: center; gap: 4px; padding: 0 20px;"></div>
                
                <!-- Controls -->
                <div style="position: absolute; bottom: 20px; width: 100%; text-align: center; z-index: 10;">
                    <button id="btn-drop" class="btn-primary" style="padding: 15px 40px; border-radius: 30px; font-size: 1.2rem; box-shadow: 0 0 20px rgba(0,255,0,0.2);">DROP BALL (€${this.bet})</button>
                </div>
             </div>
        `;

        this.container.appendChild(section);
        this.buildBoard(section);
        this.bindEvents(section);
    }

    buildBoard(el) {
        const board = el.querySelector('#plinko-board');
        const buckets = el.querySelector('#buckets');

        // Build Peg Pyramid
        // Row 0: 3 pegs (just for visual centering) ... actually Plinko is 1 peg top, 2 pegs next...
        // Let's do Standard Plinko: Row 0 has 3 pegs? No.
        // Row n has n+3 pegs

        // Visualize:
        //        .  
        //       . .
        //      . . .

        for (let r = 0; r < this.rows; r++) {
            const rowEl = document.createElement('div');
            rowEl.style.display = 'flex';
            rowEl.style.justifyContent = 'center';
            rowEl.style.gap = '30px'; // spacing
            rowEl.style.marginBottom = '30px';

            // Number of pegs in row r
            const pegsInRow = r + 3;

            for (let p = 0; p < pegsInRow; p++) {
                const peg = document.createElement('div');
                Object.assign(peg.style, {
                    width: '6px', height: '6px', background: 'white', borderRadius: '50%', boxShadow: '0 0 5px white'
                });
                rowEl.appendChild(peg);
            }
            board.appendChild(rowEl);
        }

        // Buckets
        // Bottom row has rows+3 pegs, so rows+2 gaps/buckets
        const bucketCount = this.rows + 2;

        // Generate Multipliers (Center low, Edges high)
        // Simple curve
        const mults = [];
        const center = (bucketCount - 1) / 2;
        for (let i = 0; i < bucketCount; i++) {
            const dist = Math.abs(i - center);
            let val = 0.5;
            if (dist > 1) val = 1.5;
            if (dist > 2) val = 3;
            if (dist > 4) val = 10;
            if (dist > 5) val = 100; // Edge
            mults.push(val);
        }

        this.multipliers = mults;

        mults.forEach((m, i) => {
            const b = document.createElement('div');
            // b.textContent = m + 'x';
            b.innerHTML = `<div style="font-size:0.7rem; font-weight:bold;">${m}x</div>`;
            Object.assign(b.style, {
                flex: '1', height: '40px',
                background: m >= 10 ? '#ff0055' : (m >= 1.5 ? '#eca90d' : '#333'),
                color: 'white',
                borderRadius: '4px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 0 10px ${m >= 10 ? '#ff0055' : 'transparent'}`
            });
            b.id = `bucket-${i}`; // for highlighting
            buckets.appendChild(b);
        });
    }

    bindEvents(el) {
        el.querySelector('#back-btn').onclick = () => bus.emit('CLOSE_GAME');
        el.querySelector('#btn-drop').onclick = () => {
            if (bank.state.mode === 'REAL' && bank.state.balance < this.bet) { bus.emit('OPEN_BANK'); return; }
            bank.transaction(-this.bet);
            this.dropBall(el);
        };
    }

    dropBall(el) {
        const board = el.querySelector('#plinko-board');
        // Spawn ball at top center
        const ball = document.createElement('div');
        Object.assign(ball.style, {
            width: '14px', height: '14px', background: '#0ff', borderRadius: '50%',
            position: 'absolute', top: '0', left: '50%', transform: 'translate(-50%, -20px)',
            boxShadow: '0 0 10px #0ff', zIndex: '100', transition: 'all 0.1s linear'
        });

        el.querySelector('.glass-panel').appendChild(ball);

        // Physics Simulation (Simplified grid path)
        let currentRow = 0;
        let xPos = 0; // 0 = center. -1 left, +1 right logic relative to row width
        // Wait, let's use Index logic.
        // Top row (row 0) has 3 pegs. Ball falls between them.
        // Actually, let's trace the Gap Index.
        // Row 0: 3 pegs -> 2 gaps. (Gap 0, Gap 1).

        // Let's say ball starts at "Center Gap".
        let gapIndex = Math.floor((this.rows + 2) / 2); // Center bucket approx

        // Wait, Logic:
        // For each row, ball hits peg, goes Left or Right.
        // Start: Above top peg?
        // Standard code: Ball hits peg at (row, col) triggers (row+1, col) or (row+1, col+1).
        // Let's assume 'path' is simple random walk.
        // 12 rows. Simple random walk from 0.
        // Final position is Binomial distribution.

        // We need to map visual X to this walk.
        // Row spacing: 30px (gap). Peg spacing 30px.
        // Start X = 50%.

        let visualX = 0; // Offset in pixels
        let visualY = 0;

        const path = [];
        // Generate path first
        for (let i = 0; i < this.rows; i++) {
            const dir = Math.random() < 0.5 ? -1 : 1;
            visualX += dir * 15; // move half gap left or right
            path.push({ x: visualX, dir });
        }

        // Animate
        let step = 0;
        const interval = setInterval(() => {
            if (step >= path.length) {
                clearInterval(interval);
                // Finish
                // Calculate bucket index based on final X
                // Total width approx 600.
                // Center is 0.
                // Each step +/- 15px.
                // Max spread = 12 * 15 = 180px.

                // Map visualX to bucket index
                // Center bucket is index ~7 (of 14).
                // bucketWidth approx = (600 - 40) / 14 = 40px?
                // Let's assume manual mapping
                // visualX / 30px = offset steps.

                const finalOffsetSteps = path[path.length - 1].x / 15;
                // Steps are effectively: L, L, R, L... sum of +/- 1
                // Final sum is -12 to +12.
                // Center is 0.
                // Bucket count = rows + 2 = 14.
                // Range need to fit 0..13.
                // Map: 0 -> 6 or 7.

                // Effective index: center + (sum/2)
                let bucketIdx = Math.floor(this.multipliers.length / 2) + Math.floor(finalOffsetSteps / 2);

                // Clamp
                bucketIdx = Math.max(0, Math.min(bucketIdx, this.multipliers.length - 1));

                this.resolve(bucketIdx);
                setTimeout(() => ball.remove(), 200);
                return;
            }

            const p = path[step];
            // Move visuals
            // Row height is fixed
            const rowH = 40;
            const topY = 50 + (step * rowH);

            ball.style.top = topY + 'px';
            ball.style.left = `calc(50% + ${p.x}px)`;

            sfx.playTone(600 + (Math.random() * 200), 'square', 0.05, 0.2); // Ding

            step++;
        }, 200); // Speed
    }

    resolve(idx) {
        const bucket = this.container.querySelector(`#bucket-${idx}`);
        if (bucket) {
            bucket.style.transform = "scale(1.5)";
            bucket.style.zIndex = "100";
            setTimeout(() => bucket.style.transform = "scale(1)", 500);
        }

        const mult = this.multipliers[idx];
        if (mult > 0) {
            const win = Math.floor(this.bet * mult);
            if (win > this.bet) {
                // Profit
                bank.transaction(win);
                WinOverlay.show(win); // SLEEK ANIMATION
            } else if (win > 0) {
                // Partial
                bank.transaction(win);
                Toast.info(`Won €${win} (${mult}x)`);
            } else {
                Toast.info(`${mult}x`);
            }
        }
    }
}
