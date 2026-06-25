// Application Constants
const CONSTANTS = {
    ROLES: {
        ADMIN: 'admin',
        VENDOR: 'vendor',
        USER: 'user'
    },
    ORDER_STATUS: {
        PENDING: 'Pending',
        PROCESSING: 'Processing',
        SHIPPED: 'Shipped',
        DELIVERED: 'Delivered',
        CANCELLED: 'Cancelled'
    },
    PAYMENT_STATUS: {
        PENDING: 'Pending',
        PAID: 'Paid',
        FAILED: 'Failed',
        REFUNDED: 'Refunded'
    },
    PAYMENT_METHODS: {
        CREDIT_CARD: 'credit-card',
        DEBIT_CARD: 'debit-card',
        NET_BANKING: 'net-banking',
        UPI: 'upi',
        COD: 'cash-on-delivery'
    },
    CATEGORIES: [
        { id: 'fashion', name: 'Fashion', icon: 'fas fa-tshirt' },
        { id: 'electronics', name: 'Electronics', icon: 'fas fa-laptop' },
        { id: 'home', name: 'Home & Living', icon: 'fas fa-home' },
        { id: 'books', name: 'Books', icon: 'fas fa-book' },
        { id: 'beauty', name: 'Health & Beauty', icon: 'fas fa-heart' },
        { id: 'sports', name: 'Sports', icon: 'fas fa-futbol' }
    ]
};

if (typeof module !== 'undefined') {
    module.exports = CONSTANTS;
}
