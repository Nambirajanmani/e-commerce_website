// Dynamic Sidebar Navigation & Role Protection
document.addEventListener('DOMContentLoaded', () => {
    SidebarComponent.render();
});

const SidebarComponent = {
    render: async function() {
        const sidebarEl = document.querySelector('aside.sidebar');
        if (!sidebarEl) return;

        const currentUser = typeof AuthService !== 'undefined' ? AuthService.getCurrentUser() : null;
        const pagePath = window.location.pathname;

        // Route Protection: Redirect unauthorized access
        if (!currentUser) {
            if (typeof Toast !== 'undefined') Toast.error('Authentication required. Redirecting...');
            setTimeout(() => {
                window.location.href = '../../index.html';
            }, 1000);
            return;
        }

        // Validate admin path authorization
        if (pagePath.includes('/pages/admin/') && currentUser.role !== 'admin') {
            if (typeof Toast !== 'undefined') Toast.error('Access denied. Admin role required.');
            setTimeout(() => {
                window.location.href = '../../index.html';
            }, 1000);
            return;
        }

        // Validate vendor path authorization
        if (pagePath.includes('/pages/vendor/') && currentUser.role !== 'vendor') {
            if (typeof Toast !== 'undefined') Toast.error('Access denied. Vendor role required.');
            setTimeout(() => {
                window.location.href = '../../index.html';
            }, 1000);
            return;
        }

        // Render admin sidebar items
        if (currentUser.role === 'admin') {
            sidebarEl.innerHTML = `
                <div class="sidebar-profile">
                    <img src="${currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}" alt="Admin Avatar">
                    <h4>${currentUser.name}</h4>
                    <span>Admin Controls</span>
                </div>
                <ul class="sidebar-menu">
                    <li class="sidebar-menu-item ${this.isActive('admin-dashboard.html')}">
                        <a href="admin-dashboard.html"><i class="fas fa-chart-line"></i> <span>Dashboard</span></a>
                    </li>
                    <li class="sidebar-menu-item ${this.isActive('vendor-management.html')}">
                        <a href="vendor-management.html"><i class="fas fa-store-alt"></i> <span>Vendors</span></a>
                    </li>
                    <li class="sidebar-menu-item ${this.isActive('product-management.html')}">
                        <a href="product-management.html"><i class="fas fa-box-open"></i> <span>Products</span></a>
                    </li>
                    <li class="sidebar-menu-item ${this.isActive('user-management.html')}">
                        <a href="user-management.html"><i class="fas fa-users-cog"></i> <span>Users</span></a>
                    </li>
                    <li class="sidebar-menu-item ${this.isActive('order-management.html')}">
                        <a href="order-management.html"><i class="fas fa-shipping-fast"></i> <span>Orders</span></a>
                    </li>
                    <li class="sidebar-menu-item ${this.isActive('payment-management.html')}">
                        <a href="payment-management.html"><i class="fas fa-file-invoice-dollar"></i> <span>Payments</span></a>
                    </li>
                    <li class="sidebar-menu-item ${this.isActive('reports.html')}">
                        <a href="reports.html"><i class="fas fa-file-contract"></i> <span>Reports</span></a>
                    </li>
                </ul>
            `;
        }

        // Render vendor sidebar items
        if (currentUser.role === 'vendor') {
            // Find store name from vendor metadata
            let storeName = 'Vendor Portal';
            if (typeof ApiService !== 'undefined') {
                const vendors = await ApiService.get('shopverse_vendors');
                const vendorData = vendors.find(v => v.userId === currentUser.id);
                if (vendorData) {
                    storeName = vendorData.storeName;
                }
            }

            sidebarEl.innerHTML = `
                <div class="sidebar-profile">
                    <img src="${currentUser.avatar || 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80'}" alt="Vendor Avatar">
                    <h4>${currentUser.name}</h4>
                    <span>${storeName}</span>
                </div>
                <ul class="sidebar-menu">
                    <li class="sidebar-menu-item ${this.isActive('vendor-dashboard.html')}">
                        <a href="vendor-dashboard.html"><i class="fas fa-columns"></i> <span>Dashboard</span></a>
                    </li>
                    <li class="sidebar-menu-item ${this.isActive('vendor-products.html')}">
                        <a href="vendor-products.html"><i class="fas fa-boxes"></i> <span>My Products</span></a>
                    </li>
                    <li class="sidebar-menu-item ${this.isActive('vendor-orders.html')}">
                        <a href="vendor-orders.html"><i class="fas fa-truck-loading"></i> <span>My Orders</span></a>
                    </li>
                    <li class="sidebar-menu-item ${this.isActive('vendor-payments.html')}">
                        <a href="vendor-payments.html"><i class="fas fa-wallet"></i> <span>Payments</span></a>
                    </li>
                    <li class="sidebar-menu-item ${this.isActive('vendor-profile.html')}">
                        <a href="vendor-profile.html"><i class="fas fa-user-circle"></i> <span>Profile</span></a>
                    </li>
                </ul>
            `;
        }
    },

    // Check current path matching file
    isActive: function(filename) {
        return window.location.pathname.endsWith(filename) ? 'active' : '';
    }
};
