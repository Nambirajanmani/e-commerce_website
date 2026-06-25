// API Configuration
const API_CONFIG = {
    MOCK_DELAY: 400, // milliseconds of latency simulation
    BASE_URL: 'https://api.shopverse.com/v1',
    ENDPOINTS: {
        AUTH: {
            LOGIN: '/auth/login',
            REGISTER: '/auth/register',
            ME: '/auth/me'
        },
        PRODUCTS: {
            LIST: '/products',
            DETAIL: (id) => `/products/${id}`,
            CREATE: '/products',
            UPDATE: (id) => `/products/${id}`,
            DELETE: (id) => `/products/${id}`
        },
        ORDERS: {
            LIST: '/orders',
            CREATE: '/orders',
            UPDATE: (id) => `/orders/${id}`
        },
        VENDORS: {
            LIST: '/vendors',
            UPDATE: (id) => `/vendors/${id}`
        },
        USERS: {
            LIST: '/users',
            UPDATE: (id) => `/users/${id}`
        }
    }
};

if (typeof module !== 'undefined') {
    module.exports = API_CONFIG;
}
