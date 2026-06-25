// Application Configuration
const APP_CONFIG = {
    APP_NAME: 'ShopVerse',
    VERSION: '1.0.0',
    CURRENCY: {
        SYMBOL: '$',
        CODE: 'USD',
        LOCALE: 'en-US'
    },
    SHIPPING: {
        FREE_LIMIT: 50.00,
        FLAT_RATE: 5.99
    },
    TAX_RATE: 0.08, // 8% sales tax
    STORAGE_KEYS: {
        USERS: 'shopverse_users',
        PRODUCTS: 'shopverse_products',
        VENDORS: 'shopverse_vendors',
        ORDERS: 'shopverse_orders',
        CART: 'shopverse_cart',
        SESSION: 'shopverse_session',
        THEME: 'shopverse_theme'
    }
};

if (typeof module !== 'undefined') {
    module.exports = APP_CONFIG;
}
