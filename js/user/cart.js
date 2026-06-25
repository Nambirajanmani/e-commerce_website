// Shopping Cart Page Controller
document.addEventListener('DOMContentLoaded', () => {
    CartController.init();
});

const CartController = {
    init: function() {
        this.renderCart();
        
        // Listen to cart changes
        window.addEventListener('cart-updated', () => {
            this.renderCart();
        });
    },

    // Main rendering logic
    renderCart: function() {
        const container = document.getElementById('cartContentWrapper');
        if (!container || typeof CartService === 'undefined') return;

        const cart = CartService.getCart();
        const totals = CartService.getTotals();

        if (cart.length === 0) {
            this.renderEmptyState(container);
            return;
        }

        const fmt = typeof Helpers !== 'undefined' ? Helpers.formatCurrency : (val) => `$${val.toFixed(2)}`;

        // Build list items markup
        const itemsHTML = cart.map(item => `
            <div class="cart-item-row animate-fade">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <a href="product-details.html?id=${item.id}" class="cart-item-name">${item.name}</a>
                    <div class="cart-item-vendor">Seller: ${item.vendorId}</div>
                    
                    <!-- Mobile View Quantity Controls (hidden on desktop via css or wrapped inline) -->
                    <div style="margin-top: 10px; display: flex; align-items: center; gap: 10px;">
                        <div class="quantity-control" style="margin-right: 0;">
                            <button class="quantity-btn" onclick="CartController.adjustQuantity(${item.id}, ${item.quantity - 1})"><i class="fas fa-minus"></i></button>
                            <input type="text" class="quantity-input" value="${item.quantity}" readonly>
                            <button class="quantity-btn" onclick="CartController.adjustQuantity(${item.id}, ${item.quantity + 1})"><i class="fas fa-plus"></i></button>
                        </div>
                        <button class="btn btn-outline btn-sm" onclick="CartController.removeItem(${item.id})" style="border-color: var(--danger-color); color: var(--danger-color); padding: 6px 10px;" title="Remove Item">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </div>
                <div class="cart-item-price-col">
                    <div class="cart-item-price">${fmt(item.price * item.quantity)}</div>
                    <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 4px;">${fmt(item.price)} each</div>
                </div>
            </div>
        `).join('');

        // Build summary sidebar card markup
        container.innerHTML = `
            <div class="cart-layout">
                <!-- Cart items list column -->
                <div class="cart-items-container">
                    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:12px; margin-bottom:10px;">
                        <h3 style="font-size:1.2rem;">Inventory Items (${totals.itemCount})</h3>
                        <button class="btn btn-outline btn-sm" onclick="CartController.clearAll()" style="color:var(--danger-color); border-color:var(--danger-color);">Clear Cart</button>
                    </div>
                    ${itemsHTML}
                </div>

                <!-- Receipt details Summary panel column -->
                <div class="summary-panel">
                    <h3 class="summary-title">Order Summary</h3>
                    <div class="summary-row">
                        <span>Subtotal</span>
                        <span>${fmt(totals.subtotal)}</span>
                    </div>
                    <div class="summary-row">
                        <span>Shipping Fee</span>
                        <span>${totals.shipping === 0 ? '<span style="color:var(--success-color); font-weight:600;">FREE</span>' : fmt(totals.shipping)}</span>
                    </div>
                    <div class="summary-row">
                        <span>Sales Tax (8%)</span>
                        <span>${fmt(totals.tax)}</span>
                    </div>
                    
                    <div class="summary-row total-row">
                        <span>Grand Total</span>
                        <span>${fmt(totals.total)}</span>
                    </div>

                    <button class="btn btn-primary btn-full btn-lg" style="margin-top: 30px;" onclick="CartController.proceedToCheckout()">
                        Proceed to Checkout <i class="fas fa-lock"></i>
                    </button>
                    
                    <a href="products.html" class="btn btn-outline btn-full" style="margin-top: 12px; border:none;">
                        <i class="fas fa-arrow-left"></i> Continue Shopping
                    </a>
                </div>
            </div>
        `;
    },

    // Adjust quantities
    adjustQuantity: function(productId, quantity) {
        if (typeof CartService !== 'undefined') {
            CartService.updateQuantity(productId, quantity);
        }
    },

    // Remove single item
    removeItem: function(productId) {
        if (typeof CartService !== 'undefined' && typeof Toast !== 'undefined') {
            CartService.removeFromCart(productId);
            Toast.success('Removed product from cart.');
        }
    },

    // Remove all items
    clearAll: function() {
        if (typeof CartService !== 'undefined' && typeof Toast !== 'undefined') {
            CartService.clearCart();
            Toast.success('Cleared shopping cart.');
        }
    },

    // Procedural security route validation
    proceedToCheckout: function() {
        if (typeof AuthService === 'undefined' || typeof Toast === 'undefined') return;

        if (AuthService.isAuthenticated()) {
            window.location.href = 'checkout.html';
        } else {
            Toast.warning('Login is required to place orders.');
            setTimeout(() => {
                if (typeof showLoginOptions === 'function') {
                    showLoginOptions();
                } else {
                    window.location.href = '../auth/user-login.html';
                }
            }, 800);
        }
    },

    // Rendering of empty state
    renderEmptyState: function(container) {
        container.innerHTML = `
            <div class="empty-cart-state animate-fade">
                <i class="fas fa-shopping-basket"></i>
                <h2>Your Shopping Cart is Empty</h2>
                <p style="color: var(--text-muted); margin: 12px 0 30px;">It looks like you haven\'t added any items to your catalog cart yet.</p>
                <a href="products.html" class="btn btn-primary">Start Shopping <i class="fas fa-search"></i></a>
            </div>
        `;
    }
};

window.CartController = CartController;
