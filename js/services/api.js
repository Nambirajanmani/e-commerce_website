// Mock API Service with Latency Simulation
const ApiService = {
    // Determine path prefix to handle subdirectories correctly
    getPathPrefix: function() {
        const path = window.location.pathname;
        if (path.includes('/pages/')) {
            return '../../';
        }
        return './';
    },

    // Initialize mock database in localStorage
    initDb: async function() {
        const keys = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS : {
            USERS: 'shopverse_users',
            PRODUCTS: 'shopverse_products',
            VENDORS: 'shopverse_vendors',
            ORDERS: 'shopverse_orders'
        };

        const prefix = this.getPathPrefix();

        // Helper to load and store if not exists
        const loadInitialData = async (storageKey, jsonPath) => {
            if (!localStorage.getItem(storageKey)) {
                try {
                    const response = await fetch(prefix + jsonPath);
                    if (response.ok) {
                        const data = await response.json();
                        localStorage.setItem(storageKey, JSON.stringify(data));
                        console.log(`Initialized database key: ${storageKey} from ${jsonPath}`);
                    } else {
                        console.warn(`Failed to fetch initial data for ${storageKey}`);
                    }
                } catch (e) {
                    console.error(`Error loading database file ${jsonPath}:`, e);
                }
            }
        };

        await loadInitialData(keys.USERS, 'data/mock-data/users.json');
        await loadInitialData(keys.PRODUCTS, 'data/mock-data/products.json');
        await loadInitialData(keys.VENDORS, 'data/mock-data/vendors.json');
        await loadInitialData(keys.ORDERS, 'data/mock-data/orders.json');
    },

    // Simulated network delay helper
    delay: function(ms) {
        const configDelay = typeof API_CONFIG !== 'undefined' ? API_CONFIG.MOCK_DELAY : 300;
        return new Promise(resolve => setTimeout(resolve, ms || configDelay));
    },

    // Mock GET
    get: async function(key) {
        await this.delay();
        return JSON.parse(localStorage.getItem(key)) || [];
    },

    // Mock POST (write)
    post: async function(key, data) {
        await this.delay();
        const list = JSON.parse(localStorage.getItem(key)) || [];
        list.push(data);
        localStorage.setItem(key, JSON.stringify(list));
        return data;
    },

    // Mock PUT (update)
    put: async function(key, identifier, updatedData, idField = 'id') {
        await this.delay();
        let list = JSON.parse(localStorage.getItem(key)) || [];
        let updatedItem = null;
        
        list = list.map(item => {
            if (item[idField] == identifier) {
                updatedItem = { ...item, ...updatedData };
                return updatedItem;
            }
            return item;
        });

        localStorage.setItem(key, JSON.stringify(list));
        return updatedItem;
    },

    // Mock DELETE
    delete: async function(key, identifier, idField = 'id') {
        await this.delay();
        let list = JSON.parse(localStorage.getItem(key)) || [];
        const initialLength = list.length;
        list = list.filter(item => item[idField] != identifier);
        localStorage.setItem(key, JSON.stringify(list));
        return list.length < initialLength;
    }
};

// Initialize DB immediately
ApiService.initDb();

if (typeof module !== 'undefined') {
    module.exports = ApiService;
}
