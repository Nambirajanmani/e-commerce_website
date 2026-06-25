// Dynamic Header Injection & Control
document.addEventListener('DOMContentLoaded', () => {
    HeaderComponent.render();
});

const HeaderComponent = {
    // Generate relative file-path prefix based on current window location
    getPathPrefix: function() {
        return window.location.pathname.includes('/pages/') ? '../../' : './';
    },

    render: function() {
        const headerEl = document.querySelector('header');
        if (!headerEl) return;

        const prefix = this.getPathPrefix();
        const currentUser = typeof AuthService !== 'undefined' ? AuthService.getCurrentUser() : null;
        const currentTheme = localStorage.getItem('shopverse_theme') || 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);

        // Build navigation links dynamically
        let menuItemsHTML = `
            <li><a href="${prefix}index.html" class="${this.isActive('index.html')}">Home</a></li>
            <li><a href="${prefix}pages/user/products.html" class="${this.isActive('products.html')}">Products</a></li>
            <li><a href="${prefix}pages/static/about.html" class="${this.isActive('about.html')}">About Us</a></li>
            <li><a href="${prefix}pages/static/contact.html" class="${this.isActive('contact.html')}">Contact Us</a></li>
        `;

        // User Auth Panel
        let authPanelHTML = '';
        if (currentUser) {
            let dashboardPath = `${prefix}pages/user/user-dashboard.html`;
            if (currentUser.role === 'admin') {
                dashboardPath = `${prefix}pages/admin/admin-dashboard.html`;
            } else if (currentUser.role === 'vendor') {
                dashboardPath = `${prefix}pages/vendor/vendor-dashboard.html`;
            }

            authPanelHTML = `
                <div class="user-menu" id="userMenu">
                    <button class="user-avatar-btn" id="userMenuBtn">
                        <img src="${currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}" alt="User Avatar">
                        <span>${currentUser.name.split(' ')[0]}</span>
                        <i class="fas fa-chevron-down"></i>
                    </button>
                    <div class="dropdown-menu glass-effect" id="userDropdown">
                        <div class="dropdown-header">
                            <div class="user-name">${currentUser.name}</div>
                            <div class="user-role">${currentUser.role}</div>
                        </div>
                        <a href="${dashboardPath}"><i class="fas fa-columns"></i> Dashboard</a>
                        ${currentUser.role === 'user' ? `<a href="${prefix}pages/user/orders.html"><i class="fas fa-history"></i> My Orders</a>` : ''}
                        ${currentUser.role === 'user' ? `<a href="${prefix}pages/user/user-profile.html"><i class="fas fa-user-cog"></i> Profile</a>` : ''}
                        <button class="logout-btn" id="headerLogoutBtn"><i class="fas fa-sign-out-alt"></i> Logout</button>
                    </div>
                </div>
            `;
        } else {
            authPanelHTML = `
                <div class="auth-buttons">
                    <button class="btn btn-outline btn-sm" id="headerLoginBtn">
                        <i class="fas fa-user"></i> Login
                    </button>
                </div>
            `;
        }

        // Complete Navbar HTML
        headerEl.className = 'navbar';
        headerEl.innerHTML = `
            <nav class="nav-container">
                <div class="nav-left">
                    <a href="${prefix}index.html" class="logo">
                        <i class="fas fa-store"></i>
                        <span>ShopVerse</span>
                    </a>
                </div>
                <div class="nav-center">
                    <ul class="nav-menu" id="navMenu">
                        ${menuItemsHTML}
                    </ul>
                </div>
                <div class="nav-right">
                    <div class="search-bar">
                        <input type="text" placeholder="Search products..." id="headerSearchInput">
                        <button id="headerSearchBtn"><i class="fas fa-search"></i></button>
                    </div>
                    <button class="theme-toggle-btn" id="themeToggleBtn">
                        <i class="fas ${currentTheme === 'dark' ? 'fa-sun' : 'fa-moon'}"></i>
                    </button>
                    <a href="${prefix}pages/user/cart.html" class="cart-icon">
                        <i class="fas fa-shopping-cart"></i>
                        <span class="cart-count">0</span>
                    </a>
                    ${authPanelHTML}
                    <button class="hamburger" id="hamburgerBtn">
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>
                </div>
            </nav>
        `;

        this.setupListeners();
        this.updateCartCount();
    },

    // Check if item is active link
    isActive: function(filename) {
        return window.location.pathname.endsWith(filename) ? 'active' : '';
    },

    setupListeners: function() {
        const prefix = this.getPathPrefix();

        // Dropdown toggle
        const userMenuBtn = document.getElementById('userMenuBtn');
        const userDropdown = document.getElementById('userDropdown');
        if (userMenuBtn && userDropdown) {
            userMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                userDropdown.classList.toggle('show');
            });
            document.addEventListener('click', () => {
                userDropdown.classList.remove('show');
            });
        }

        // Hamburger mobile drawer
        const hamburgerBtn = document.getElementById('hamburgerBtn');
        const navMenu = document.getElementById('navMenu');
        if (hamburgerBtn && navMenu) {
            hamburgerBtn.addEventListener('click', () => {
                navMenu.classList.toggle('active');
                hamburgerBtn.classList.toggle('active');
            });
        }

        // Theme Switcher
        const themeToggleBtn = document.getElementById('themeToggleBtn');
        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', () => {
                const currentTheme = document.documentElement.getAttribute('data-theme');
                const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
                
                document.documentElement.setAttribute('data-theme', nextTheme);
                localStorage.setItem('shopverse_theme', nextTheme);
                themeToggleBtn.querySelector('i').className = `fas ${nextTheme === 'dark' ? 'fa-sun' : 'fa-moon'}`;
                
                if (typeof Toast !== 'undefined') {
                    Toast.success(`Switched to ${nextTheme} theme`);
                }
            });
        }

        // Search trigger
        const searchInput = document.getElementById('headerSearchInput');
        const searchBtn = document.getElementById('headerSearchBtn');
        const triggerSearch = () => {
            const query = searchInput.value.trim();
            if (query) {
                window.location.href = `${prefix}pages/user/products.html?search=${encodeURIComponent(query)}`;
            }
        };

        if (searchBtn && searchInput) {
            searchBtn.addEventListener('click', triggerSearch);
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') triggerSearch();
            });
        }

        // Login options trigger
        const loginBtn = document.getElementById('headerLoginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                if (typeof showLoginOptions === 'function') {
                    showLoginOptions();
                } else {
                    // Fallback redirect if modal function unavailable
                    window.location.href = `${prefix}pages/auth/user-login.html`;
                }
            });
        }

        // Logout action
        const logoutBtn = document.getElementById('headerLogoutBtn');
        if (logoutBtn && typeof AuthService !== 'undefined') {
            logoutBtn.addEventListener('click', () => {
                AuthService.logout();
                Toast.success('Logged out successfully.');
            });
        }

        // Listen for shopping cart changes
        window.addEventListener('cart-updated', () => {
            this.updateCartCount();
        });
    },

    updateCartCount: function() {
        const countBadge = document.querySelector('.cart-count');
        if (countBadge && typeof CartService !== 'undefined') {
            const totals = CartService.getTotals();
            countBadge.textContent = totals.itemCount;
            // hide badge if cart is empty
            countBadge.style.display = totals.itemCount > 0 ? 'flex' : 'none';
        }
    }
};
