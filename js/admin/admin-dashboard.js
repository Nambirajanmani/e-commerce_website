// admin-dashboard.js
// Handles dynamic content toggling, data fetching, and chart rendering for the admin dashboard.

document.addEventListener('DOMContentLoaded', () => {
  initSidebarNavigation();
  initDashboard();
});

/**
 * Initialize sidebar navigation: show the corresponding section when a menu item is clicked.
 * Assumes each sidebar link has a data-section attribute matching the id of a .admin-section div.
 */
function initSidebarNavigation() {
  const sidebarLinks = document.querySelectorAll('.sidebar a[data-section]');
  const sections = document.querySelectorAll('.admin-section');

  // Hide all sections except the first (Dashboard)
  sections.forEach((sec, idx) => {
    sec.style.display = idx === 0 ? 'block' : 'none';
  });

  sidebarLinks.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const targetId = link.getAttribute('data-section');
      // Toggle active class on sidebar
      sidebarLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      // Show/hide sections
      sections.forEach(sec => {
        sec.style.display = sec.id === targetId ? 'block' : 'none';
      });
      // Load data for the chosen section if needed
      if (targetId !== 'dashboard') {
        loadSectionData(targetId);
      }
    });
  });
}

/** Load data for a specific admin-section based on its id */
function loadSectionData(sectionId) {
  switch (sectionId) {
    case 'vendors':
      loadVendors();
      break;
    case 'products':
      loadProducts();
      break;
    case 'users':
      loadUsers();
      break;
    case 'orders':
      loadOrders();
      break;
    case 'payments':
      loadPayments();
      break;
    case 'reports':
      loadReports();
      break;
    default:
      console.warn('No data loader for', sectionId);
  }
}

/** Utility: fetch JSON from the mock-data folder */
async function fetchMockData(fileName) {
  const response = await fetch(`../data/mock-data/${fileName}`);
  if (!response.ok) {
    console.error('Failed to fetch', fileName);
    return [];
  }
  return await response.json();
}

/** Dashboard Overview – summary cards and monthly sales chart */
async function initDashboard() {
  // Summary cards – we can reuse the same mock files
  const [vendors, products, users, orders] = await Promise.all([
    fetchMockData('vendors.json'),
    fetchMockData('products.json'),
    fetchMockData('users.json'),
    fetchMockData('orders.json')
  ]);

  const revenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  document.getElementById('total-vendors').textContent = vendors.length;
  document.getElementById('total-products').textContent = products.length;
  document.getElementById('total-users').textContent = users.length;
  document.getElementById('total-orders').textContent = orders.length;
  document.getElementById('total-revenue').textContent = `$${revenue.toLocaleString()}`;

  // Recent orders (show latest 5)
  const recentOrders = orders.slice(-5).reverse();
  const recentTableBody = document.querySelector('#recent-orders tbody');
  recentTableBody.innerHTML = recentOrders.map(o => `
    <tr>
      <td>${o.id}</td>
      <td>${o.customerName}</td>
      <td>${o.totalAmount}</td>
      <td>${o.status}</td>
    </tr>`).join('');

  // Monthly sales chart – aggregate orders by month
  const monthlyData = {};
  orders.forEach(o => {
    const date = new Date(o.createdAt);
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    monthlyData[month] = (monthlyData[month] || 0) + (o.totalAmount || 0);
  });

  const labels = Object.keys(monthlyData).sort();
  const data = labels.map(m => monthlyData[m]);

  const ctx = document.getElementById('monthly-sales-chart').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Monthly Revenue',
        data,
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: true }
      }
    }
  });
}

/** Vendors Section */
async function loadVendors() {
  const vendors = await fetchMockData('vendors.json');
  const tbody = document.querySelector('#vendor-table tbody');
  tbody.innerHTML = vendors.map(v => `
    <tr>
      <td>${v.id}</td>
      <td>${v.name}</td>
      <td>${v.email}</td>
      <td>${v.status}</td>
      <td>
        <button class="edit-btn" data-id="${v.id}">Edit</button>
        <button class="delete-btn" data-id="${v.id}">Delete</button>
      </td>
    </tr>`).join('');
  // Add search/filter logic (simple case‑insensitive filter)
  const searchInput = document.getElementById('vendor-search');
  searchInput.addEventListener('input', () => {
    const term = searchInput.value.toLowerCase();
    const rows = tbody.querySelectorAll('tr');
    rows.forEach(row => {
      const nameCell = row.cells[1].textContent.toLowerCase();
      row.style.display = nameCell.includes(term) ? '' : 'none';
    });
  });
}

/** Products Section */
async function loadProducts() {
  const products = await fetchMockData('products.json');
  const tbody = document.querySelector('#product-table tbody');
  tbody.innerHTML = products.map(p => `
    <tr>
      <td>${p.id}</td>
      <td><img src="${p.image}" alt="${p.name}" style="height:40px;"/></td>
      <td>${p.name}</td>
      <td>${p.category}</td>
      <td>${p.stock}</td>
      <td>${p.price}</td>
      <td>
        <button class="edit-btn" data-id="${p.id}">Edit</button>
        <button class="delete-btn" data-id="${p.id}">Delete</button>
      </td>
    </tr>`).join('');
  const searchInput = document.getElementById('product-search');
  searchInput.addEventListener('input', () => {
    const term = searchInput.value.toLowerCase();
    const rows = tbody.querySelectorAll('tr');
    rows.forEach(row => {
      const nameCell = row.cells[2].textContent.toLowerCase();
      row.style.display = nameCell.includes(term) ? '' : 'none';
    });
  });
}

/** Users Section */
async function loadUsers() {
  const users = await fetchMockData('users.json');
  const tbody = document.querySelector('#user-table tbody');
  tbody.innerHTML = users.map(u => `
    <tr>
      <td>${u.id}</td>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td>${u.status}</td>
      <td>${new Date(u.registeredAt).toLocaleDateString()}</td>
      <td>
        <button class="block-btn" data-id="${u.id}">${u.status === 'blocked' ? 'Unblock' : 'Block'}</button>
      </td>
    </tr>`).join('');
  const searchInput = document.getElementById('user-search');
  searchInput.addEventListener('input', () => {
    const term = searchInput.value.toLowerCase();
    const rows = tbody.querySelectorAll('tr');
    rows.forEach(row => {
      const nameCell = row.cells[1].textContent.toLowerCase();
      row.style.display = nameCell.includes(term) ? '' : 'none';
    });
  });
}

/** Orders Section */
async function loadOrders() {
  const orders = await fetchMockData('orders.json');
  const tbody = document.querySelector('#order-table tbody');
  tbody.innerHTML = orders.map(o => `
    <tr>
      <td>${o.id}</td>
      <td>${o.customerName}</td>
      <td>${o.productIds.join(', ')}</td>
      <td>${o.status}</td>
      <td>${o.totalAmount}</td>
      <td><button class="view-btn" data-id="${o.id}">View</button></td>
    </tr>`).join('');
}

/** Payments Section (placeholder – can be expanded later) */
async function loadPayments() {
  // Similar pattern: fetch and display payment data.
  console.log('Payments data loading not yet implemented');
}

/** Reports Section (placeholder) */
async function loadReports() {
  console.log('Reports data loading not yet implemented');
}

// Simple modal handling (for edit/add dialogs) – assumes a generic modal with id="generic-modal"
function openModal(contentHtml) {
  const modal = document.getElementById('generic-modal');
  modal.querySelector('.modal-content').innerHTML = contentHtml;
  modal.style.display = 'block';
}
function closeModal() {
  const modal = document.getElementById('generic-modal');
  modal.style.display = 'none';
}

// Close modal when clicking outside content
window.addEventListener('click', e => {
  const modal = document.getElementById('generic-modal');
  if (e.target === modal) {
    closeModal();
  }
});
