import { bus } from './EventBus.js';

export class Bank {
    constructor() {
        this.state = {
            balance: 0,
            debt: 0,
            mode: null, // 'FUN' or 'REAL'
            loansTaken: 0,
            totalLost: 0,
            history: [] // { type: 'LOAN'|'BET'|'WIN', amount: 100, timestamp: date }
        };

        this.interestRate = 0.05; // 5% per cycle/action
        this.load();
    }

    // --- Core Actions ---

    init(mode) {
        this.state.mode = mode;
        if (mode === 'FUN') {
            this.state.balance = Infinity;
            this.state.debt = 0;
        } else {
            this.state.balance = 100; // Starting money in logic
            this.state.debt = 0;
        }
        this.save();
        this.emitUpdate();
    }

    takeLoan(amount) {
        if (this.state.mode === 'FUN') return; // No loans in infinity mode

        const loanAmount = parseInt(amount);
        if (isNaN(loanAmount) || loanAmount <= 0) return;

        this.state.balance += loanAmount;
        this.state.debt += loanAmount; // TODO: Add interest instantly? No, stick to raw initially.
        this.state.loansTaken++;

        this.logTransaction('LOAN', loanAmount);
        this.save();
        this.emitUpdate();
    }

    payDebt(amount) {
        if (this.state.mode === 'FUN') return;

        // Cap payment to current balance and current debt
        let payment = Math.min(amount, this.state.balance);
        payment = Math.min(payment, this.state.debt);

        if (payment <= 0) return false;

        this.state.balance -= payment;
        this.state.debt -= payment;

        this.logTransaction('DEBT_PAY', payment);
        this.save();
        this.emitUpdate();
        return true;
    }

    getCreditScore() {
        if (this.state.mode === 'FUN') return 850;

        let score = 800;
        // Penalty for debt: -1 point per €10
        score -= Math.floor(this.state.debt / 10);
        // Penalty for number of loans: -10 points per loan
        score -= (this.state.loansTaken * 10);

        // Floor at 300
        return Math.max(300, score);
    }

    transaction(amount) {
        // Amount > 0 is win, Amount < 0 is loss/bet
        if (this.state.mode === 'FUN') return true;

        if (this.state.balance + amount < 0) {
            return false; // Insufficient funds
        }

        this.state.balance += amount;

        if (amount < 0) {
            this.state.totalLost += Math.abs(amount);
            this.logTransaction('BET', Math.abs(amount));
        } else {
            this.logTransaction('WIN', amount);
        }

        this.save();
        this.emitUpdate();
        return true;
    }

    // --- Helpers ---

    logTransaction(type, amount) {
        this.state.history.unshift({
            type,
            amount,
            timestamp: new Date().toISOString()
        });
        if (this.state.history.length > 50) this.state.history.pop();
    }

    emitUpdate() {
        bus.emit('BANK_UPDATE', this.state);
    }

    // --- Persistence ---

    save() {
        localStorage.setItem('gumbling_save_v1', JSON.stringify(this.state));
    }

    load() {
        const data = localStorage.getItem('gumbling_save_v1');
        if (data) {
            this.state = JSON.parse(data);
            // Re-emit on load if UI needs it immediately, 
            // but usually UI subscribes after init.
        }
    }

    reset() {
        localStorage.removeItem('gumbling_save_v1');
        location.reload();
    }
}

export const bank = new Bank();
