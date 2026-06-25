// General Helper Functions
const Helpers = {
    // Format currency based on config
    formatCurrency: function(amount) {
        const config = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.CURRENCY : { LOCALE: 'en-US', CODE: 'USD', SYMBOL: '$' };
        return new Intl.NumberFormat(config.LOCALE, {
            style: 'currency',
            currency: config.CODE
        }).format(amount);
    },

    // Format date string
    formatDate: function(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    // Parse query params from URL
    getQueryParams: function() {
        const params = {};
        const queryString = window.location.search.substring(1);
        if (!queryString) return params;
        const pairs = queryString.split('&');
        for (let i = 0; i < pairs.length; i++) {
            const pair = pairs[i].split('=');
            if (pair[0]) {
                params[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1] || '');
            }
        }
        return params;
    },

    // Email validation regex
    isValidEmail: function(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    },

    // Password strength check
    isStrongPassword: function(password) {
        return password && password.length >= 6;
    },

    // Generate random mock IDs
    generateId: function(prefix = 'id') {
        return prefix + '_' + Math.random().toString(36).substr(2, 9);
    },

    // Debounce function for inputs
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};

if (typeof module !== 'undefined') {
    module.exports = Helpers;
}
