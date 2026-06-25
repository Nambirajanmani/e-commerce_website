// Order & Shipping Tracking Services
const OrderService = {
    // Get all system orders (Admin Dashboard)
    getAll: async function() {
        const key = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.ORDERS : 'shopverse_orders';
        return await ApiService.get(key);
    },

    // Get order history for a particular Customer
    getByUser: async function(userId) {
        const orders = await this.getAll();
        return orders.filter(o => o.userId === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    // Get orders containing items belonging to a particular Vendor
    getByVendor: async function(vendorId) {
        const allOrders = await this.getAll();
        const vendorOrders = [];

        for (const order of allOrders) {
            // Find items in this order that belong to the vendor
            const vendorItems = order.items.filter(item => item.vendorId === vendorId);
            
            if (vendorItems.length > 0) {
                // Compute vendor specific metrics for this order
                const vendorSubtotal = vendorItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                
                vendorOrders.push({
                    id: order.id,
                    customerName: order.customerName,
                    customerEmail: order.customerEmail,
                    shippingAddress: order.shippingAddress,
                    createdAt: order.createdAt,
                    paymentMethod: order.paymentMethod,
                    paymentStatus: order.paymentStatus,
                    orderStatus: order.orderStatus,
                    items: vendorItems, // only items that belong to the vendor
                    vendorSubtotal: vendorSubtotal
                });
            }
        }

        return vendorOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    // Place new order
    createOrder: async function(userId, customerName, customerEmail, shippingAddress, paymentMethod) {
        const ordersKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.ORDERS : 'shopverse_orders';
        const productsKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.PRODUCTS : 'shopverse_products';
        const vendorsKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.VENDORS : 'shopverse_vendors';

        const cartItems = CartService.getCart();
        if (cartItems.length === 0) {
            return { success: false, message: 'Shopping cart is empty.' };
        }

        const totals = CartService.getTotals();

        // Generate Order
        const newOrder = {
            id: 'ord_' + Math.floor(1000 + Math.random() * 9000),
            userId: userId,
            customerName: customerName,
            customerEmail: customerEmail,
            items: cartItems,
            subtotal: totals.subtotal,
            tax: totals.tax,
            shipping: totals.shipping,
            total: totals.total,
            shippingAddress: shippingAddress,
            paymentMethod: paymentMethod,
            paymentStatus: paymentMethod === 'cash-on-delivery' ? 'Pending' : 'Paid',
            orderStatus: 'Pending',
            createdAt: new Date().toISOString()
        };

        // Write order
        await ApiService.post(ordersKey, newOrder);

        // Deduct inventory stock & add revenue to vendors
        const products = await ApiService.get(productsKey);
        const vendors = await ApiService.get(vendorsKey);

        for (const item of cartItems) {
            // Update stock
            const product = products.find(p => p.id == item.id);
            if (product) {
                product.stock = Math.max(0, product.stock - item.quantity);
            }

            // Update vendor revenue
            const vendor = vendors.find(v => v.id === item.vendorId);
            if (vendor) {
                vendor.revenue += item.price * item.quantity;
            }
        }

        localStorage.setItem(productsKey, JSON.stringify(products));
        localStorage.setItem(vendorsKey, JSON.stringify(vendors));

        // Clear cart
        CartService.clearCart();

        return { success: true, order: newOrder };
    },

    // Update shipping state
    updateOrderStatus: async function(orderId, newStatus) {
        const key = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.ORDERS : 'shopverse_orders';
        return await ApiService.put(key, orderId, { orderStatus: newStatus }, 'id');
    },

    // Update billing state
    updatePaymentStatus: async function(orderId, newStatus) {
        const key = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.ORDERS : 'shopverse_orders';
        return await ApiService.put(key, orderId, { paymentStatus: newStatus }, 'id');
    }
};

if (typeof module !== 'undefined') {
    module.exports = OrderService;
}
