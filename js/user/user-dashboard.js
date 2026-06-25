// Customer Dashboard Controller
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        UserDashboard.init();
    }, 100);
});

const UserDashboard = {
    currentUser: null,

    init: async function() {
        this.checkAuth();
        this.populateProfileInfo();
        await this.loadMetricsAndRecentOrders();
        this.bindEvents();
    },

    // Secure path authorization
    checkAuth: function() {
        if (typeof AuthService === 'undefined' || typeof Toast === 'undefined') return;

        this.currentUser = AuthService.getCurrentUser();
        if (!this.currentUser || this.currentUser.role !== 'user') {
            Toast.error('Unauthorized access. Redirecting...');
            setTimeout(() => {
                window.location.href = '../../index.html';
            }, 1000);
        }
    },

    populateProfileInfo: function() {
        if (!this.currentUser) return;

        const usrName = document.getElementById('usrName');
        const usrEmail = document.getElementById('usrEmail');
        const usrAvatar = document.getElementById('usrAvatar');
        const welcomeTitle = document.getElementById('welcomeBackTitle');

        if (usrName) usrName.textContent = this.currentUser.name;
        if (usrEmail) usrEmail.textContent = this.currentUser.email;
        if (usrAvatar && this.currentUser.avatar) usrAvatar.src = this.currentUser.avatar;
        if (welcomeTitle) welcomeTitle.textContent = `Hello, ${this.currentUser.name.split(' ')[0]}!`;
    },

    loadMetricsAndRecentOrders: async function() {
        if (typeof OrderService === 'undefined' || typeof CartService === 'undefined') return;

        try {
            const orders = await OrderService.getByUser(this.currentUser.id);
            const pendingOrders = orders.filter(o => o.orderStatus === 'Pending' || o.orderStatus === 'Processing');
            const cartTotals = CartService.getTotals();

            // Set metric texts
            document.getElementById('totalOrdersCount').textContent = orders.length;
            document.getElementById('pendingOrdersCount').textContent = pendingOrders.length;
            document.getElementById('cartCountBadge').textContent = cartTotals.itemCount;

            // Render Recent Orders (limit to 3)
            const tableBody = document.querySelector('#recentOrdersTable tbody');
            if (!tableBody) return;

            const recent = orders.slice(0, 3);
            if (recent.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No orders placed yet.</td></tr>';
                return;
            }

            const fmt = typeof Helpers !== 'undefined' ? Helpers.formatCurrency : (val) => `$${val.toFixed(2)}`;
            const formatDate = typeof Helpers !== 'undefined' ? Helpers.formatDate : (date) => new Date(date).toLocaleDateString();

            tableBody.innerHTML = recent.map(o => {
                let badgeClass = 'badge-pending';
                if (o.orderStatus === 'Delivered') badgeClass = 'badge-delivered';
                if (o.orderStatus === 'Shipped') badgeClass = 'badge-shipped';
                if (o.orderStatus === 'Processing') badgeClass = 'badge-processing';
                if (o.orderStatus === 'Cancelled') badgeClass = 'badge-cancelled';

                let payClass = 'badge-pending';
                if (o.paymentStatus === 'Paid') payClass = 'badge-paid';
                if (o.paymentStatus === 'Failed') payClass = 'badge-failed';

                return `
                    <tr>
                        <td style="font-weight: 600; color: var(--primary-color);">${o.id}</td>
                        <td>${formatDate(o.createdAt)}</td>
                        <td style="font-weight: 700;">${fmt(o.total)}</td>
                        <td><span class="badge ${payClass}">${o.paymentStatus}</span></td>
                        <td><span class="badge ${badgeClass}">${o.orderStatus}</span></td>
                        <td>
                            <a href="orders.html?highlight=${o.id}" class="btn btn-outline btn-sm">
                                <i class="fas fa-eye"></i> Details
                            </a>
                        </td>
                    </tr>
                `;
            }).join('');
        } catch (e) {
            console.error('Error loading dashboard metrics:', e);
        }
    },

    bindEvents: function() {
        const logoutLink = document.getElementById('usrLogoutLink');
        if (logoutLink && typeof AuthService !== 'undefined') {
            logoutLink.addEventListener('click', (e) => {
                e.preventDefault();
                AuthService.logout();
            });
        }
    }
};

window.UserDashboard = UserDashboard;
