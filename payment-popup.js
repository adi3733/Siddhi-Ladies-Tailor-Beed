/**
 * SIDDHI LADIES TAILORS - SMART PAYMENT WIDGET
 * A refined, less intrusive payment popup that feels like a premium feature.
 */

(function () {
    // Configuration
    const QR_IMAGE_PATH = 'assets/Phone Pay QR1.jpeg';
    const DISPLAY_DURATION = 10000; // 10 seconds
    const JS_QR_CDN = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js';
    const SESSION_KEY = 'siddhi_payment_shown';

    // UI Colors
    const COLORS = {
        primary: '#941F3C',
        secondary: '#CC9933',
        background: '#FFFFFF'
    };

    // Inject Refined Styles
    const style = document.createElement('style');
    style.innerHTML = `
        #upi-panel {
            position: fixed;
            bottom: 30px;
            right: -450px; /* Hidden initially */
            width: 380px;
            background: ${COLORS.background};
            border-radius: 20px;
            box-shadow: 0 15px 40px rgba(0,0,0,0.2);
            z-index: 100000;
            transition: all 0.6s cubic-bezier(0.22, 1, 0.36, 1);
            font-family: 'Poppins', sans-serif;
            border: 1px solid rgba(148, 31, 60, 0.1);
            overflow: hidden;
        }

        #upi-panel.active {
            right: 30px;
        }

        .upi-top-banner {
            background: linear-gradient(135deg, ${COLORS.primary}, #7a1931);
            padding: 15px 20px;
            color: white;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .upi-top-banner h4 {
            margin: 0;
            font-family: 'Playfair Display', serif;
            font-size: 1.1rem;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .close-upi {
            cursor: pointer;
            opacity: 0.7;
            transition: opacity 0.2s;
            padding: 5px;
        }

        .close-upi:hover { opacity: 1; }

        .upi-content {
            padding: 25px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 15px;
            text-align: center;
        }

        .qr-frame {
            position: relative;
            width: 180px;
            height: 180px;
            background: #fff;
            padding: 10px;
            border-radius: 15px;
            border: 1px solid #eee;
            box-shadow: 0 4px 10px rgba(0,0,0,0.05);
        }

        .qr-frame img {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }

        .scanner-line {
            position: absolute;
            left: 0;
            width: 100%;
            height: 2px;
            background: ${COLORS.secondary};
            box-shadow: 0 0 10px ${COLORS.secondary};
            animation: moveLine 2.5s infinite linear;
        }

        @keyframes moveLine {
            0% { top: 10%; }
            50% { top: 90%; }
            100% { top: 10%; }
        }

        .pay-btn {
            background: ${COLORS.secondary};
            color: white;
            text-decoration: none;
            padding: 10px 25px;
            border-radius: 30px;
            font-weight: 600;
            font-size: 0.9rem;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            transition: transform 0.2s;
        }

        .pay-btn:hover { transform: translateY(-2px); }

        .progress-base {
            height: 4px;
            background: #f0f0f0;
            width: 100%;
        }

        .progress-fill {
            height: 100%;
            background: ${COLORS.secondary};
            width: 100%;
            transform-origin: left;
        }

        @media (max-width: 480px) {
            #upi-panel {
                width: calc(100% - 40px);
                bottom: 20px;
                right: -100%;
            }
            #upi-panel.active { right: 20px; }
        }
    `;
    document.head.appendChild(style);

    async function showPanel(isManual = false) {
        // Prevent showing multiple times in one session for automatic triggers
        if (!isManual && sessionStorage.getItem(SESSION_KEY)) return;

        // If panel already exists, just activate it
        let panel = document.getElementById('upi-panel');
        if (panel) {
            panel.classList.add('active');
            return;
        }

        panel = document.createElement('div');
        panel.id = 'upi-panel';
        panel.innerHTML = `
            <div class="upi-top-banner">
                <h4><i data-lucide="shield-check" style="width:18px"></i> Quick Payment</h4>
                <div class="close-upi" id="close-upi-btn">&times;</div>
            </div>
            <div class="upi-content">
                <div class="qr-frame">
                    <div class="scanner-line"></div>
                    <img src="${QR_IMAGE_PATH}" alt="Payment QR">
                </div>
                <div>
                    <p style="margin:0; font-weight:600; color:#333; font-size:0.95rem">Easy Checkout</p>
                    <p style="margin:2px 0 10px; color:#777; font-size:0.8rem">Scan or click to open UPI apps</p>
                </div>
                <div style="display: flex; gap: 10px; width: 100%;">
                    <a href="#" id="upi-direct" class="pay-btn" style="flex: 1; justify-content: center;">
                        <i data-lucide="zap" style="width:16px"></i> Pay Now
                    </a>
                </div>
                <p style="margin:0; color:#999; font-size:0.7rem;">Secure UPI Payment</p>
            </div>
            <div class="progress-base">
                <div class="progress-fill" id="upi-loader"></div>
            </div>
        `;
        document.body.appendChild(panel);

        // Initialize Lucide icons if available
        if (window.lucide) window.lucide.createIcons();

        // Animate Panel in
        setTimeout(() => panel.classList.add('active'), 500);

        // Handle Auto-redirect & QR extraction
        const upiUri = await extractUpi(QR_IMAGE_PATH);
        const directLink = document.getElementById('upi-direct');

        if (upiUri) {
            directLink.href = upiUri;
            // Only auto-redirect for automatic popup on mobile
            if (!isManual && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
                setTimeout(() => {
                    if (panel.parentNode && panel.classList.contains('active')) window.location.href = upiUri;
                }, 2000);
            }
        }

        // Timer Logic
        const loader = document.getElementById('upi-loader');
        loader.style.transition = `transform ${DISPLAY_DURATION}ms linear`;
        setTimeout(() => loader.style.transform = 'scaleX(0)', 100);

        const timeout = setTimeout(dismiss, DISPLAY_DURATION);

        // Close Handlers
        function dismiss() {
            if (!panel) return;
            panel.classList.remove('active');
            if (!isManual) sessionStorage.setItem(SESSION_KEY, 'true');
            clearTimeout(timeout);

            setTimeout(() => {
                if (panel && panel.parentNode) panel.remove();
            }, 600);
        }

        document.getElementById('close-upi-btn').onclick = dismiss;
    }

    // Expose Global Trigger
    window.triggerPayment = () => showPanel(true);

    // Decoder Helper
    function extractUpi(src) {
        return new Promise(resolve => {
            // Check if jsQR is already loaded
            if (window.jsQR) {
                processImage(src, resolve);
                return;
            }
            const script = document.createElement('script');
            script.src = JS_QR_CDN;
            script.onload = () => processImage(src, resolve);
            document.head.appendChild(script);
        });

        function processImage(src, resolve) {
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.src = src;
            img.onload = () => {
                const c = document.createElement('canvas');
                const ctx = c.getContext('2d');
                c.width = img.width; c.height = img.height;
                ctx.drawImage(img, 0, 0);
                const data = ctx.getImageData(0, 0, c.width, c.height);
                const code = jsQR(data.data, data.width, data.height);
                resolve(code && code.data.startsWith('upi://') ? code.data : null);
            };
        }
    }

    // Natural Triggers
    window.addEventListener('load', () => {
        let triggered = false;
        const trigger = () => {
            if (!triggered) {
                triggered = true;
                showPanel(false);
            }
        };

        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) trigger();
        }, { passive: true });

        setTimeout(trigger, 4000); // Fail-safe
    });
})();

