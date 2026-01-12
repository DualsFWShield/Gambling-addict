import { bank } from '../state/Bank.js';
import { bus } from '../state/EventBus.js';
import { sfx } from '../state/SoundManager.js';

export class PaymentModal {
    constructor(container) {
        this.container = container;
        this.el = null;
    }

    render() {
        if (this.el) return;

        this.el = document.createElement('div');
        this.el.className = 'modal-overlay flex-center';
        this.el.style.position = 'fixed';
        this.el.style.top = '0';
        this.el.style.left = '0';
        this.el.style.width = '100vw';
        this.el.style.height = '100vh';
        this.el.style.background = 'rgba(0,0,0,0.85)';
        this.el.style.backdropFilter = 'blur(10px)';
        this.el.style.zIndex = '1000';

        this.el.innerHTML = `
            <div class="glass-panel" style="width: 90%; max-width: 500px; padding: 0; overflow: hidden; position: relative; background: #fff; color: #333; border-radius: 16px; box-shadow: 0 20px 60px rgba(0,0,0,0.5);">
                <!-- Header -->
                <div style="background: #f5f5f7; padding: 20px 25px; border-bottom: 1px solid #e0e0e0; display: flex; justify-content: space-between; align-items: center;">
                    <div style="display:flex; gap:10px; align-items:center;">
                        <i class="fa-solid fa-lock" style="color: #28a745;"></i>
                        <div>
                            <h4 style="margin: 0; font-family: sans-serif; font-weight: 700; font-size: 1.1rem;">Secure Checkout</h4>
                            <span style="font-size: 0.7rem; color: #888;">256-bit SSL Encrypted</span>
                        </div>
                    </div>
                    <button id="close-pay" style="background: none; border:none; color: #888; font-size: 1.5rem; cursor: pointer; transition: 0.2s;">&times;</button>
                </div>

                <!-- Body -->
                <div style="padding: 25px;">
                    
                    <!-- Tabs -->
                    <div style="display: flex; gap: 10px; margin-bottom: 25px; background: #f0f0f0; padding: 4px; border-radius: 10px; overflow-x: auto;">
                        <button class="pay-tab active" data-tab="card" style="flex: 1; min-width: 80px; padding: 10px; border-radius: 8px; font-weight: 600; border: none; font-size: 0.9rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
                            <i class="fa-regular fa-credit-card"></i> Card
                        </button>
                        <button class="pay-tab" data-tab="qr" style="flex: 1; min-width: 80px; padding: 10px; border-radius: 8px; font-weight: 600; border: none; font-size: 0.9rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
                            <i class="fa-solid fa-qrcode"></i> App
                        </button>
                        <button class="pay-tab" data-tab="apple" style="flex: 1; min-width: 80px; padding: 10px; border-radius: 8px; font-weight: 600; border: none; font-size: 0.9rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
                            <i class="fa-brands fa-apple"></i>
                        </button>
                        <button class="pay-tab" data-tab="google" style="flex: 1; min-width: 80px; padding: 10px; border-radius: 8px; font-weight: 600; border: none; font-size: 0.9rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
                            <i class="fa-brands fa-google"></i>
                        </button>
                    </div>

                    <!-- CARD FORM -->
                    <div id="tab-card" class="pay-content">
                         <div style="margin-bottom: 15px; position: relative;">
                            <label style="display: block; font-size: 0.8rem; margin-bottom: 8px; font-weight: 700;">Card Number</label>
                            <div style="position: relative;">
                                <i class="fa-brands fa-cc-visa" style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 1.5rem; color: #1a1f71;"></i>
                                <input type="text" id="cc-num" placeholder="0000 0000 0000 0000" maxlength="19" style="width: 100%; padding: 12px 12px 12px 50px; border: 1px solid #ddd; border-radius: 8px; font-size: 1rem;">
                            </div>
                        </div>
                         <div style="display: flex; gap: 15px; margin-bottom: 20px;">
                            <div style="flex: 1;">
                                <label style="display: block; font-size: 0.8rem; margin-bottom: 8px; font-weight: 700;">Expiry</label>
                                <input type="text" id="cc-exp" placeholder="MM/YY" maxlength="5" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 1rem; text-align: center;">
                            </div>
                            <div style="flex: 1;">
                                <label style="display: block; font-size: 0.8rem; margin-bottom: 8px; font-weight: 700;">CVC</label>
                                <input type="text" id="cc-cvc" placeholder="123" maxlength="3" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 1rem; text-align: center;">
                            </div>
                        </div>
                    </div>

                    <!-- QR FORM -->
                    <div id="tab-qr" class="pay-content hidden" style="text-align: center; padding: 10px 0;">
                        <p style="margin-bottom: 15px; font-size: 0.9rem; color: #555;">Scan with Payconiq or Banking App</p>
                        <div style="background: white; padding: 10px; display: inline-block; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
                            <img src="assets/pay.svg" style="width: 160px; height: 160px; display: block;" onerror="this.onerror=null; this.src='https://placehold.co/150x150/000/fff?text=QR+Error';">
                        </div>
                        <div style="margin-top: 15px; font-size: 0.8rem; color: #888; display: flex; align-items: center; justify-content: center; gap: 5px;">
                            <i class="fa-regular fa-clock"></i> Expires in 04:59
                        </div>
                    </div>

                    <!-- APPLE FORM -->
                    <div id="tab-apple" class="pay-content hidden" style="text-align: center; padding: 40px 20px;">
                        <div style="width: 80px; height: 80px; background: #f5f5f7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px auto;">
                            <i class="fa-brands fa-apple" style="font-size: 40px; color: #333;"></i>
                        </div>
                        <p style="color: #666;">Confirm with Face ID or Touch ID on your device.</p>
                    </div>
                    
                    <!-- GOOGLE FORM -->
                    <div id="tab-google" class="pay-content hidden" style="text-align: center; padding: 40px 20px;">
                        <div style="width: 80px; height: 80px; background: #f5f5f7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px auto;">
                            <i class="fa-brands fa-google" style="font-size: 35px; color: #EA4335;"></i>
                        </div>
                        <p style="color: #666;">Continue with Google Pay secure checkout.</p>
                    </div>


                    <!-- SHARED: AMOUNT SELECTOR -->
                    <div style="margin: 20px 0;">
                         <label style="display: block; font-size: 0.8rem; margin-bottom: 8px; font-weight: 700;">Deposit Amount</label>
                         <div style="position: relative;">
                             <i class="fa-solid fa-euro-sign" style="position: absolute; left: 15px; top: 50%; transform: translateY(-50%); font-size: 0.9rem; color: #555;"></i>
                             <select id="deposit-amt" style="width: 100%; padding: 12px 12px 12px 35px; border: 1px solid #ddd; border-radius: 8px; font-size: 1rem; background: white; appearance: none; font-weight: 600;">
                                 <option value="50">50.00</option>
                                 <option value="100" selected>100.00</option>
                                 <option value="500">500.00</option>
                                 <option value="2500">2,500.00 (Best Value)</option>
                             </select>
                             <i class="fa-solid fa-chevron-down" style="position: absolute; right: 15px; top: 50%; transform: translateY(-50%); font-size: 0.8rem; color: #888; pointer-events: none;"></i>
                         </div>
                    </div>

                    <!-- MAIN ACTION BUTTON -->
                     <button id="btn-pay" style="width: 100%; background: #000; color: white; padding: 16px; border-radius: 10px; font-size: 1rem; font-weight: 700; border: none; cursor: pointer; transition: transform 0.1s, background 0.2s; display: flex; align-items: center; justify-content: center; gap: 10px;">
                        <i class="fa-solid fa-lock"></i> <span>Pay Securely</span>
                    </button>         

                    <!-- PROCESSING OVERLAY -->
                    <div id="pay-loader" class="hidden" style="position: absolute; top:0; left:0; width:100%; height:100%; background: rgba(255,255,255,0.98); display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 10;">
                        <div class="spinner-premium"></div>
                        <div id="process-text" style="font-size: 1.1rem; font-weight: 600; color: #333; margin-top: 25px;">Encrypting Connection...</div>
                        <div style="margin-top: 15px; display: flex; gap: 5px;">
                            <div class="step-dot active"></div>
                            <div class="step-dot"></div>
                            <div class="step-dot"></div>
                        </div>
                        <div style="margin-top: 40px; display: flex; gap: 15px; opacity: 0.5; filter: grayscale(100%);">
                            <i class="fa-brands fa-cc-visa fa-2x"></i>
                            <i class="fa-brands fa-cc-mastercard fa-2x"></i>
                        </div>
                    </div>

                </div>

                <!-- Footer -->
                <div style="background: #f9f9f9; padding: 12px 20px; border-top: 1px solid #eee; display: flex; align-items: center; justify-content: center; gap: 20px; color: #aaa; font-size: 1.5rem;">
                    <i class="fa-brands fa-cc-visa"></i>
                    <i class="fa-brands fa-cc-mastercard"></i>
                    <i class="fa-brands fa-google-pay"></i>
                    <i class="fa-brands fa-apple-pay"></i>
                </div>
            </div>
        `;

        this.injectStyles();
        this.container.appendChild(this.el);
        this.bindEvents();
    }

    injectStyles() {
        if (document.getElementById('pay-styles')) return;
        const style = document.createElement('style');
        style.id = 'pay-styles';
        style.textContent = `
            .pay-tab { background: transparent; color: #555; transition: 0.2s; }
            .pay-tab.active { background: #fff; color: #000; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
            .spinner-premium { width: 50px; height: 50px; border: 3px solid rgba(0,0,0,0.1); border-radius: 50%; border-top-color: #000; animation: spin 0.8s ease-in-out infinite; }
            .step-dot { width: 8px; height: 8px; border-radius: 50%; background: #ddd; transition: 0.3s; }
            .step-dot.active { background: #28a745; transform: scale(1.2); }
            @keyframes spin { to { transform: rotate(360deg); } }
        `;
        document.head.appendChild(style);
    }

    bindEvents() {
        const tabs = this.el.querySelectorAll('.pay-tab');
        const contents = this.el.querySelectorAll('.pay-content');
        const btn = this.el.querySelector('#btn-pay');
        const btnText = btn.querySelector('span');

        const updateBtn = (type) => {
            if (type === 'qr') btnText.textContent = "I have paid";
            else if (type === 'apple') btnText.textContent = "Pay with Apple Pay";
            else if (type === 'google') btnText.textContent = "Pay with Google Pay";
            else btnText.textContent = "Pay Securely";
        };

        tabs.forEach(tab => {
            tab.onclick = () => {
                sfx.click();
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                const targetId = tab.dataset.tab;
                contents.forEach(c => {
                    c.id === `tab-${targetId}` ? c.classList.remove('hidden') : c.classList.add('hidden');
                });
                updateBtn(targetId);
            };
        });

        this.el.querySelector('#close-pay').onclick = () => { sfx.click(); this.close(); };
        btn.onclick = () => { sfx.click(); this.startProcessing(); };
    }

    startProcessing() {
        const loader = this.el.querySelector('#pay-loader');
        const text = this.el.querySelector('#process-text');
        const dots = this.el.querySelectorAll('.step-dot');

        loader.classList.remove('hidden');
        text.textContent = "Encrypting Connection...";
        dots[0].classList.add('active');

        setTimeout(() => {
            text.textContent = "Contracting Bank...";
            dots[1].classList.add('active');

            setTimeout(() => {
                text.textContent = "Verifying Transaction...";
                dots[2].classList.add('active');

                setTimeout(() => {
                    text.innerHTML = '<i class="fa-solid fa-circle-check" style="color: #28a745; font-size: 2rem; margin-bottom: 10px;"></i><br>Approved';
                    sfx.winSmall();

                    let amt = 100;
                    const select = this.el.querySelector('#deposit-amt');
                    if (select) amt = parseInt(select.value);

                    setTimeout(() => {
                        bank.takeLoan(amt);
                        this.close();
                    }, 1000);

                }, 1500);
            }, 1500);
        }, 1500);
    }

    close() {
        if (this.el) {
            this.el.remove();
            this.el = null;
        }
    }
}
