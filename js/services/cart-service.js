// Cart Operations & Computations
const CartService = {
    // Get current cart array from localStorage
    getCart: function() {
        const key = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.CART : 'shopverse_cart';
        return JSON.parse(localStorage.getItem(key)) || [];
    },

    // Save cart state
    saveCart: function(cartItems) {
        const key = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.CART : 'shopverse_cart';
        localStorage.setItem(key, JSON.stringify(cartItems));
        
        // Dispatch global event for components to listen (e.g. Header cart badge)
        window.dispatchEvent(new CustomEvent('cart-updated'));
    },

    // Add item to shopping cart
    addToCart: function(product, quantity = 1) {
        const cart = this.getCart();
        const existingItem = cart.find(item => item.id == product.id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                vendorId: product.vendorId,
                quantity: quantity
            });
        }

        this.saveCart(cart);
    },

    // Remove item from shopping cart
    removeFromCart: function(productId) {
        let cart = this.getCart();
        cart = cart.filter(item => item.id != productId);
        this.saveCart(cart);
    },

    // Edit item quantity
    updateQuantity: function(productId, quantity) {
        let cart = this.getCart();
        const item = cart.find(item => item.id == productId);

        if (item) {
            item.quantity = parseInt(quantity);
            if (item.quantity <= 0) {
                cart = cart.filter(c => c.id != productId);
            }
            this.saveCart(cart);
        }
    },

    // Wipe cart items
    clearCart: function() {
        const key = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.CART : 'shopverse_cart';
        localStorage.removeItem(key);
        window.dispatchEvent(new CustomEvent('cart-updated'));
    },

    // Compute totals
    getTotals: function() {
        const cart = this.getCart();
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // Fetch shipping constraints
        const shippingConfig = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.SHIPPING : { FREE_LIMIT: 50.0, FLAT_RATE: 5.99 };
        const taxRate = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.TAX_RATE : 0.08;

        const shipping = (subtotal === 0 || subtotal >= shippingConfig.FREE_LIMIT) ? 0.00 : shippingConfig.FLAT_RATE;
        const tax = subtotal * taxRate;
        const total = subtotal + shipping + tax;

        return {
            subtotal: subtotal,
            shipping: shipping,
            tax: tax,
            total: total,
            itemCount: cart.reduce((sum, item) => sum + item.quantity, 0)
        };
    }
};

if (typeof module !== 'undefined') {
    module.exports = CartService;
}
