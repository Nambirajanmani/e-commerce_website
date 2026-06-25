// Customer Orders Controller
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        UserOrders.init();
    }, 100);
});

const UserOrders = {
    currentUser: null,

    init: async function() {
        this.checkAuth();
        this.populateProfileInfo();
        await this.loadOrders();
        this.bindEvents();
    },

    // Secure path validation
    checkAuth: function() {
        if (typeof AuthService === 'undefined' || typeof Toast === 'undefined') return;

        this.currentUser = AuthService.getCurrentUser();
        if (!this.currentUser || this.currentUser.role !== 'user') {
            window.location.href = '../../index.html';
        }
    },

    populateProfileInfo: function() {
        if (!this.currentUser) return;

        const usrName = document.getElementById('usrName');
        const usrEmail = document.getElementById('usrEmail');
        const usrAvatar = document.getElementById('usrAvatar');

        if (usrName) usrName.textContent = this.currentUser.name;
        if (usrEmail) usrEmail.textContent = this.currentUser.email;
        if (usrAvatar && this.currentUser.avatar) usrAvatar.src = this.currentUser.avatar;
    },

    loadOrders: async function() {
        const container = document.getElementById('ordersListContainer');
        if (!container || typeof OrderService === 'undefined') return;

        container.innerHTML = '<div style="text-align: center; padding: 40px;"><i class="fas fa-spinner fa-spin" style="font-size: 2rem; color: var(--primary-color);"></i><p style="margin-top: 10px; color: var(--text-muted);">Loading orders history...</p></div>';

        try {
            const orders = await OrderService.getByUser(this.currentUser.id);

            if (orders.length === 0) {
                container.innerHTML = `
                    <div style="text-align: center; padding: 40px; border: 1.5px dashed var(--border-color); border-radius: var(--border-radius);">
                        <i class="fas fa-box-open" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 12px;"></i>
                        <h4>No Orders Found</h4>
                        <p style="color: var(--text-muted); margin: 6px 0 20px;">You haven\'t placed any orders with ShopVerse yet.</p>
                        <a href="products.html" class="btn btn-primary btn-sm">Shop Catalog</a>
                    </div>
                `;
                return;
            }

            const fmt = typeof Helpers !== 'undefined' ? Helpers.formatCurrency : (val) => `$${val.toFixed(2)}`;
            const formatDate = typeof Helpers !== 'undefined' ? Helpers.formatDate : (date) => new Date(date).toLocaleDateString();

            // Check if there is an order to highlight
            const params = typeof Helpers !== 'undefined' ? Helpers.getQueryParams() : {};
            const highlightId = params.highlight;

            container.innerHTML = orders.map(o => {
                let badgeClass = 'badge-pending';
                if (o.orderStatus === 'Delivered') badgeClass = 'badge-delivered';
                if (o.orderStatus === 'Shipped') badgeClass = 'badge-shipped';
                if (o.orderStatus === 'Processing') badgeClass = 'badge-processing';
                if (o.orderStatus === 'Cancelled') badgeClass = 'badge-cancelled';

                let payClass = 'badge-pending';
                if (o.paymentStatus === 'Paid') payClass = 'badge-paid';
                if (o.paymentStatus === 'Failed') payClass = 'badge-failed';

                const isHighlight = o.id === highlightId;
                const highlightStyle = isHighlight ? 'border: 2px solid var(--primary-color); box-shadow: var(--shadow-glow);' : '';

                // Product items in order
                const itemsHTML = o.items.map(item => `
                    <div class="order-product-item">
                        <img src="${item.image}" alt="${item.name}" class="order-product-img">
                        <div style="flex:1;">
                            <span class="order-product-name">${item.name}</span>
                            <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 4px;">Seller ID: ${item.vendorId}</div>
                        </div>
                        <div style="text-align: right;">
                            <span style="font-weight: 600;">${fmt(item.price * item.quantity)}</span>
                            <span style="display:block; font-size: 0.8rem; color:var(--text-muted);">Qty: ${item.quantity}</span>
                        </div>
                    </div>
                `).join('');

                const showCancelBtn = o.orderStatus === 'Pending';

                return `
                    <div class="order-group-card animate-fade" style="${highlightStyle}">
                        <div class="order-group-header">
                            <div class="order-meta-info">
                                <div>
                                    <span>ORDER ID</span>
                                    <strong style="color:var(--primary-color);">${o.id}</strong>
                                </div>
                                <div>
                                    <span>DATE PLACED</span>
                                    <strong>${formatDate(o.createdAt)}</strong>
                                </div>
                                <div>
                                    <span>ORDER TOTAL</span>
                                    <strong>${fmt(o.total)}</strong>
                                </div>
                                <div>
                                    <span>PAYMENT METHOD</span>
                                    <strong style="text-transform: uppercase;">${o.paymentMethod.replace('-', ' ')}</strong>
                                </div>
                            </div>
                            <div style="display: flex; gap: 8px;">
                                <span class="badge ${payClass}">${o.paymentStatus}</span>
                                <span class="badge ${badgeClass}">${o.orderStatus}</span>
                            </div>
                        </div>
                        <div class="order-group-body">
                            ${itemsHTML}
                            
                            <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-color); margin-top:20px; padding-top:20px;">
                                <div style="font-size: 0.85rem; color: var(--text-muted);">
                                    <strong>Shipping Address:</strong> ${o.shippingAddress.address}, ${o.shippingAddress.city}, ${o.shippingAddress.state} ${o.shippingAddress.zip}
                                </div>
                                ${showCancelBtn ? `
                                    <button class="btn btn-outline btn-sm" onclick="UserOrders.cancelOrder('${o.id}')" style="color:var(--danger-color); border-color:var(--danger-color);">
                                        Cancel Order
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

            // Scroll highlighted order into view
            if (highlightId) {
                setTimeout(() => {
                    const el = document.querySelector(`[style*="var(--primary-color)"]`);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 200);
            }
        } catch (e) {
            console.error('Error loading orders:', e);
            container.innerHTML = '<p style="text-align: center; color: var(--danger-color);">Error fetching orders list.</p>';
        }
    },

    // Cancel order and restock inventory
    cancelOrder: async function(orderId) {
        if (typeof OrderService === 'undefined' || typeof ApiService === 'undefined' || typeof Toast === 'undefined') return;

        if (!confirm('Are you sure you want to cancel this order?')) return;

        try {
            // Update order status
            await OrderService.updateOrderStatus(orderId, 'Cancelled');
            await OrderService.updatePaymentStatus(orderId, 'Refunded');

            // Find order items and restore stock levels
            const orders = await ApiService.get('shopverse_orders');
            const products = await ApiService.get('shopverse_products');

            const order = orders.find(o => o.id === orderId);
            if (order) {
                for (const item of order.items) {
                    const product = products.find(p => p.id == item.id);
                    if (product) {
                        product.stock += item.quantity;
                    }
                }
                localStorage.setItem('shopverse_products', JSON.stringify(products));
            }

            Toast.success('Order cancelled. Items returned to inventory.');
            await this.loadOrders();
        } catch (e) {
            console.error('Cancellation error:', e);
            Toast.error('Failed to cancel order.');
        }
    },

    bindEvents: function() {
        const logoutLink = document.getElementById('usrLogoutLink');
        if (logoutLink && typeof AuthService !== 'undefined') {
            logoutLink.addEventListener('click', (e) => {
                e.preventDefault();
                AuthService.logout();
            });
        }
    }
};

window.UserOrders = UserOrders;
