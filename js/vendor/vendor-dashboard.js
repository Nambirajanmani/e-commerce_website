// Vendor Dashboard Controller
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        VendorDashboard.init();
    }, 1500); // slightly longer delay to allow api db loads to settle
});

const VendorDashboard = {
    currentUser: null,
    vendorData: null,

    init: async function() {
        this.checkAuth();
        await this.loadVendorProfile();
        await this.loadMetricsAndOrders();
    },

    // Route Protection
    checkAuth: function() {
        if (typeof AuthService === 'undefined' || typeof Toast === 'undefined') return;

        this.currentUser = AuthService.getCurrentUser();
        if (!this.currentUser || this.currentUser.role !== 'vendor') {
            window.location.href = '../../index.html';
        }
    },

    loadVendorProfile: async function() {
        if (typeof ApiService === 'undefined') return;

        try {
            const vendors = await ApiService.get('shopverse_vendors');
            this.vendorData = vendors.find(v => v.userId === this.currentUser.id);

            if (this.vendorData) {
                const greeting = document.getElementById('vendorGreeting');
                const desc = document.getElementById('vendorDesc');

                if (greeting) greeting.textContent = this.vendorData.storeName;
                if (desc) desc.textContent = this.vendorData.description;
            }
        } catch (e) {
            console.error('Error fetching vendor profile:', e);
        }
    },

    loadMetricsAndOrders: async function() {
        if (!this.vendorData || typeof ProductService === 'undefined' || typeof OrderService === 'undefined') return;

        try {
            const vendorId = this.vendorData.id;

            // Compute metrics
            const products = await ProductService.getByVendor(vendorId);
            const vendorOrders = await OrderService.getByVendor(vendorId);
            
            const pendingOrders = vendorOrders.filter(o => o.orderStatus === 'Pending' || o.orderStatus === 'Processing');
            
            const fmt = typeof Helpers !== 'undefined' ? Helpers.formatCurrency : (val) => `$${val.toFixed(2)}`;
            const formatDate = typeof Helpers !== 'undefined' ? Helpers.formatDate : (date) => new Date(date).toLocaleDateString();

            // Set metric texts
            document.getElementById('vendorRevenue').textContent = fmt(this.vendorData.revenue);
            document.getElementById('vendorProductsCount').textContent = products.length;
            document.getElementById('vendorOrdersCount').textContent = pendingOrders.length;

            // Render orders table (limit to 3)
            const tableBody = document.querySelector('#vendorRecentOrdersTable tbody');
            if (!tableBody) return;

            const recent = vendorOrders.slice(0, 3);
            if (recent.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No store orders recorded yet.</td></tr>';
                return;
            }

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
                        <td style="font-weight: 600; color: var(--secondary-color);">${o.id}</td>
                        <td>${o.customerName}</td>
                        <td style="font-weight: 700;">${fmt(o.vendorSubtotal)}</td>
                        <td><span class="badge ${payClass}">${o.paymentStatus}</span></td>
                        <td><span class="badge ${badgeClass}">${o.orderStatus}</span></td>
                        <td>${formatDate(o.createdAt)}</td>
                    </tr>
                `;
            }).join('');
        } catch (e) {
            console.error('Error fetching dashboard metrics:', e);
        }
    }
};

window.VendorDashboard = VendorDashboard;
