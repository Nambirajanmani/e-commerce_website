// Authentication & User Session Management
const AuthService = {
    // Authenticate user
    login: async function(usernameOrEmail, password, expectedRole) {
        const usersKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.USERS : 'shopverse_users';
        const sessionKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.SESSION : 'shopverse_session';
        
        const users = await ApiService.get(usersKey);
        
        // Find matching credentials
        const user = users.find(u => 
            (u.username === usernameOrEmail || u.email === usernameOrEmail) && 
            u.password === password
        );

        if (!user) {
            return { success: false, message: 'Invalid credentials. Please try again.' };
        }

        // Validate role matches
        if (user.role !== expectedRole) {
            return { success: false, message: `Access denied. Authorized role: ${expectedRole}.` };
        }

        // Check if vendor is active/pending
        if (user.role === 'vendor') {
            const vendorsKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.VENDORS : 'shopverse_vendors';
            const vendors = await ApiService.get(vendorsKey);
            const vendorProfile = vendors.find(v => v.userId === user.id);
            if (vendorProfile && vendorProfile.status !== 'Approved') {
                return { success: false, message: `Vendor account status is: ${vendorProfile.status}. Access is pending approval.` };
            }
        }

        // Set session
        const sessionToken = 'token_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
        const sessionData = {
            token: sessionToken,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                name: user.name,
                avatar: user.avatar || '',
                storeName: user.storeName || ''
            }
        };

        localStorage.setItem(sessionKey, JSON.stringify(sessionData));
        return { success: true, user: sessionData.user, token: sessionToken };
    },

    // User signup (Default Role: user)
    register: async function(name, email, password) {
        const usersKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.USERS : 'shopverse_users';
        const users = await ApiService.get(usersKey);

        const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
        const usernameExists = users.some(u => u.username.toLowerCase() === email.split('@')[0].toLowerCase());

        if (emailExists || usernameExists) {
            return { success: false, message: 'Email or Username already exists' };
        }

        const newUser = {
            id: 'u_' + Math.random().toString(36).substr(2, 9),
            username: email.split('@')[0],
            email: email,
            password: password,
            role: 'user',
            name: name,
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'
        };

        await ApiService.post(usersKey, newUser);
        return { success: true, message: 'Registration successful.' };
    },

    // Vendor self-registration
    registerVendor: async function(name, email, password, storeName, description, phone) {
        const usersKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.USERS : 'shopverse_users';
        const vendorsKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.VENDORS : 'shopverse_vendors';

        const users = await ApiService.get(usersKey);
        if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
            return { success: false, message: 'Email already registered.' };
        }

        const newUserId = 'u_' + Math.random().toString(36).substr(2, 9);
        const newVendorId = 'vendor_' + Math.random().toString(36).substr(2, 9);

        const newUser = {
            id: newUserId,
            username: email.split('@')[0],
            email: email,
            password: password,
            role: 'vendor',
            name: name,
            avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80'
        };

        const newVendor = {
            id: newVendorId,
            userId: newUserId,
            storeName: storeName,
            description: description,
            status: 'Pending',
            joinDate: new Date().toISOString(),
            email: email,
            phone: phone,
            revenue: 0.00
        };

        await ApiService.post(usersKey, newUser);
        await ApiService.post(vendorsKey, newVendor);

        return { success: true, message: 'Vendor registration submitted. Admin approval pending.' };
    },

    // End current user session
    logout: function() {
        const sessionKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.SESSION : 'shopverse_session';
        localStorage.removeItem(sessionKey);
        window.location.href = window.location.pathname.includes('/pages/') ? '../../index.html' : 'index.html';
    },

    // Get current logged-in user profile
    getCurrentUser: function() {
        const sessionKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.SESSION : 'shopverse_session';
        const sessionData = localStorage.getItem(sessionKey);
        return sessionData ? JSON.parse(sessionData).user : null;
    },

    // Check auth status
    isAuthenticated: function() {
        const sessionKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.SESSION : 'shopverse_session';
        return !!localStorage.getItem(sessionKey);
    }
};

if (typeof module !== 'undefined') {
    module.exports = AuthService;
}
