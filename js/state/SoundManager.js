export class SoundManager {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.3; // Lower volume
        this.masterGain.connect(this.ctx.destination);
    }

    playTone(freq, type, duration, vol = 1) {
        if (this.ctx.state === 'suspended') this.ctx.resume();

        // Add variety: Slight frequency shift (+/- 5%)
        const variance = (Math.random() * 0.1) + 0.95;
        const actualFreq = freq * variance;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(actualFreq, this.ctx.currentTime);

        // Add slight vibrato for "sleekness"
        // osc.frequency.linearRampToValueAtTime(actualFreq * 0.99, this.ctx.currentTime + duration);

        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    click() {
        // High pitch short blip
        this.playTone(800, 'sine', 0.05, 0.5);
    }

    buttonPress() {
        // Thud
        this.playTone(200, 'triangle', 0.1, 0.5);
    }

    spinTick() {
        // Mechanical click
        this.playTone(600, 'square', 0.03, 0.2);
    }

    winSmall() {
        // High ping
        this.playTone(1200, 'sine', 0.3, 0.6);
        setTimeout(() => this.playTone(1500, 'sine', 0.4, 0.6), 150);
    }

    winBig() {
        // Fanfare-ish
        [440, 554, 659, 880, 440, 554, 659, 880].forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 'square', 0.2, 0.5), i * 100);
        });
    }

    error() {
        // Buzzer
        this.playTone(150, 'sawtooth', 0.3, 0.5);
    }
}

export const sfx = new SoundManager();
