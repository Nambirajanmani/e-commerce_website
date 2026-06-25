// Checkout Page Controller
document.addEventListener('DOMContentLoaded', () => {
    Checkout.init();
});

const Checkout = {
    selectedPayment: 'credit-card',
    currentUser: null,

    init: function() {
        this.checkAuth();
        this.loadCheckoutData();
        this.setupEventListeners();
    },

    // Secure path authorization
    checkAuth: function() {
        if (typeof AuthService === 'undefined' || typeof Toast === 'undefined') return;

        this.currentUser = AuthService.getCurrentUser();
        if (!this.currentUser) {
            Toast.error('Please login to complete checkout.');
            setTimeout(() => {
                window.location.href = '../../index.html';
            }, 1000);
            return;
        }

        // Auto populate profile data
        const shipName = document.getElementById('shipName');
        const shipEmail = document.getElementById('shipEmail');
        if (shipName) shipName.value = this.currentUser.name;
        if (shipEmail) shipEmail.value = this.currentUser.email;
    },

    loadCheckoutData: function() {
        if (typeof CartService === 'undefined') return;

        const cart = CartService.getCart();
        if (cart.length === 0) {
            window.location.href = 'cart.html';
            return;
        }

        const totals = CartService.getTotals();
        const fmt = typeof Helpers !== 'undefined' ? Helpers.formatCurrency : (val) => `$${val.toFixed(2)}`;

        // Render preview column
        const itemsPreview = document.getElementById('checkoutItemsPreview');
        if (itemsPreview) {
            itemsPreview.innerHTML = cart.map(item => `
                <div class="checkout-item-preview">
                    <div>
                        <span class="checkout-item-name">${item.name}</span>
                        <span style="color:var(--text-muted); font-size:0.8rem;">Qty: ${item.quantity}</span>
                    </div>
                    <span style="font-weight:600;">${fmt(item.price * item.quantity)}</span>
                </div>
            `).join('');
        }

        // Set summary amounts
        document.getElementById('summarySubtotal').textContent = fmt(totals.subtotal);
        document.getElementById('summaryShipping').textContent = totals.shipping === 0 ? 'FREE' : fmt(totals.shipping);
        document.getElementById('summaryTax').textContent = fmt(totals.tax);
        document.getElementById('summaryTotal').textContent = fmt(totals.total);
    },

    setupEventListeners: function() {
        // Payment Cards selectors
        const cards = document.querySelectorAll('.payment-method-card');
        cards.forEach(card => {
            card.addEventListener('click', () => {
                cards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                this.selectedPayment = card.getAttribute('data-payment');
            });
        });

        // Place Order button action
        const placeOrderBtn = document.getElementById('placeOrderBtn');
        if (placeOrderBtn) {
            placeOrderBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.submitOrder();
            });
        }
    },

    submitOrder: async function() {
        const placeOrderBtn = document.getElementById('placeOrderBtn');
        if (typeof OrderService === 'undefined' || typeof Toast === 'undefined') return;

        // Fetch inputs
        const name = document.getElementById('shipName').value.trim();
        const email = document.getElementById('shipEmail').value.trim();
        const address = document.getElementById('shipAddress').value.trim();
        const city = document.getElementById('shipCity').value.trim();
        const state = document.getElementById('shipState').value.trim();
        const zip = document.getElementById('shipZip').value.trim();
        const country = document.getElementById('shipCountry').value.trim();

        // Basic fields check
        if (!name || !email || !address || !city || !state || !zip || !country) {
            Toast.error('Please fill out all shipping fields.');
            return;
        }

        if (typeof Helpers !== 'undefined' && !Helpers.isValidEmail(email)) {
            Toast.error('Please enter a valid email address.');
            return;
        }

        const addressData = { address, city, state, zip, country };

        // Loader state
        placeOrderBtn.disabled = true;
        placeOrderBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Order...';

        try {
            const result = await OrderService.createOrder(
                this.currentUser.id,
                name,
                email,
                addressData,
                this.selectedPayment
            );

            if (result.success) {
                Toast.success('Order placed successfully! Thank you.');
                setTimeout(() => {
                    window.location.href = 'orders.html';
                }, 1500);
            } else {
                Toast.error(result.message || 'Error completing purchase.');
                placeOrderBtn.disabled = false;
                placeOrderBtn.innerHTML = 'Place Order securely <i class="fas fa-lock"></i>';
            }
        } catch (e) {
            console.error('Order submission error:', e);
            Toast.error('An unexpected error occurred.');
            placeOrderBtn.disabled = false;
            placeOrderBtn.innerHTML = 'Place Order securely <i class="fas fa-lock"></i>';
        }
    }
};

window.Checkout = Checkout;
