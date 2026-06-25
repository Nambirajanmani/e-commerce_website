// Authentication Handler Script
document.addEventListener('DOMContentLoaded', () => {
    AuthUI.init();
});

const AuthUI = {
    init: function() {
        this.bindEvents();
    },

    bindEvents: function() {
        // User Login Submit
        const userForm = document.getElementById('userLoginForm');
        if (userForm) {
            userForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin('user');
            });
        }

        // Vendor Login Submit
        const vendorForm = document.getElementById('vendorLoginForm');
        if (vendorForm) {
            vendorForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin('vendor');
            });
        }

        // Admin Login Submit
        const adminForm = document.getElementById('adminLoginForm');
        if (adminForm) {
            adminForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin('admin');
            });
        }

        // User Register Submit
        const regForm = document.getElementById('userRegisterForm');
        if (regForm) {
            regForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleUserRegister();
            });
        }

        // Vendor Registration Submit
        const vendorRegForm = document.getElementById('vendorRegForm');
        if (vendorRegForm) {
            vendorRegForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleVendorRegister();
            });
        }
    },

    // Handle Login requests
    handleLogin: async function(role) {
        if (typeof AuthService === 'undefined' || typeof Toast === 'undefined') return;

        const email = document.getElementById('loginEmail').value.trim();
        const pass = document.getElementById('loginPassword').value;
        const btn = document.getElementById('loginSubmitBtn');
        const alertBox = document.getElementById('authAlert');
        const alertMsg = document.getElementById('authAlertMsg');

        // Hide alert if visible
        if (alertBox) alertBox.style.display = 'none';

        // Loader state
        btn.disabled = true;
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';

        try {
            const result = await AuthService.login(email, pass, role);

            if (result.success) {
                Toast.success(`Welcome back, ${result.user.name}!`);
                
                // Redirect based on role
                setTimeout(() => {
                    if (role === 'admin') {
                        window.location.href = '../admin/admin-dashboard.html';
                    } else if (role === 'vendor') {
                        window.location.href = '../vendor/vendor-dashboard.html';
                    } else {
                        // Check if cart has items to redirect directly back to cart/checkout
                        const cartKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.CART : 'shopverse_cart';
                        const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
                        if (cart.length > 0) {
                            window.location.href = '../user/cart.html';
                        } else {
                            window.location.href = '../user/user-dashboard.html';
                        }
                    }
                }, 1000);
            } else {
                this.showAlert(alertBox, alertMsg, result.message);
                btn.disabled = false;
                btn.innerHTML = originalText;
            }
        } catch (e) {
            console.error('Login error:', e);
            this.showAlert(alertBox, alertMsg, 'An unexpected server error occurred.');
            btn.disabled = false;
            btn.innerHTML = originalText;
        }
    },

    // Handle Customer Register requests
    handleUserRegister: async function() {
        if (typeof AuthService === 'undefined' || typeof Toast === 'undefined') return;

        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const pass = document.getElementById('regPassword').value;
        const confirmPass = document.getElementById('regConfirmPassword').value;
        const btn = document.getElementById('regSubmitBtn');
        const alertBox = document.getElementById('authAlert');
        const alertMsg = document.getElementById('authAlertMsg');

        if (alertBox) alertBox.style.display = 'none';

        if (pass.length < 6) {
            this.showAlert(alertBox, alertMsg, 'Password must be at least 6 characters.');
            return;
        }

        if (pass !== confirmPass) {
            this.showAlert(alertBox, alertMsg, 'Passwords do not match.');
            return;
        }

        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';

        try {
            const result = await AuthService.register(name, email, pass);

            if (result.success) {
                Toast.success('Account created successfully!');
                
                // Show green alert in UI
                if (alertBox) {
                    alertBox.className = 'alert alert-success';
                    alertMsg.textContent = 'Sign up successful. Redirecting to login portal...';
                    alertBox.style.display = 'flex';
                }

                setTimeout(() => {
                    window.location.href = 'user-login.html';
                }, 1500);
            } else {
                this.showAlert(alertBox, alertMsg, result.message);
                btn.disabled = false;
                btn.innerHTML = 'Create Free Account';
            }
        } catch (e) {
            console.error('Registration error:', e);
            this.showAlert(alertBox, alertMsg, 'An unexpected error occurred.');
            btn.disabled = false;
            btn.innerHTML = 'Create Free Account';
        }
    },

    // Handle Vendor Register requests
    handleVendorRegister: async function() {
        if (typeof AuthService === 'undefined' || typeof Toast === 'undefined') return;

        const name = document.getElementById('vRegName').value.trim();
        const email = document.getElementById('vRegEmail').value.trim();
        const pass = document.getElementById('vRegPassword').value;
        const phone = document.getElementById('vRegPhone').value.trim();
        const store = document.getElementById('vRegStore').value.trim();
        const desc = document.getElementById('vRegDesc').value.trim();

        try {
            const result = await AuthService.registerVendor(name, email, pass, store, desc, phone);

            if (result.success) {
                Toast.success('Application submitted successfully!');
                if (typeof closeVendorRegModal === 'function') closeVendorRegModal();
                
                // Clear fields
                document.getElementById('vendorRegForm').reset();
                
                // Show success status on page alert
                const alertBox = document.getElementById('authAlert');
                const alertMsg = document.getElementById('authAlertMsg');
                if (alertBox) {
                    alertBox.className = 'alert alert-success';
                    alertMsg.textContent = 'Application submitted. Admin authorization pending.';
                    alertBox.style.display = 'flex';
                }
            } else {
                Toast.error(result.message || 'Error submitting application.');
            }
        } catch (e) {
            console.error('Vendor application error:', e);
            Toast.error('An unexpected error occurred.');
        }
    },

    showAlert: function(box, textEl, message) {
        if (box && textEl) {
            box.className = 'alert alert-danger';
            textEl.textContent = message;
            box.style.display = 'flex';
        } else {
            alert(message);
        }
        if (typeof Toast !== 'undefined') {
            Toast.error(message);
        }
    }
};

window.AuthUI = AuthUI;
