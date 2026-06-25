// Product Catalog Search & Filtering Controller
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        ProductBrowsing.init();
    }, 100);
});

const ProductBrowsing = {
    filters: {
        search: '',
        category: 'all',
        minPrice: '',
        maxPrice: '',
        sortBy: 'default'
    },

    init: async function() {
        this.parseURLParams();
        this.renderCategoriesList();
        this.setupEventListeners();
        await this.loadCatalog();
    },

    // Check url search parameters
    parseURLParams: function() {
        if (typeof Helpers === 'undefined') return;
        const params = Helpers.getQueryParams();

        if (params.search) {
            this.filters.search = params.search;
            const searchInput = document.getElementById('filterSearchInput');
            if (searchInput) searchInput.value = params.search;
        }

        if (params.category) {
            this.filters.category = params.category;
        }
    },

    // Generate categories listing inside sidebar
    renderCategoriesList: function() {
        const list = document.getElementById('filterCategoryList');
        if (!list) return;

        const categories = typeof CONSTANTS !== 'undefined' ? CONSTANTS.CATEGORIES : [
            { id: 'fashion', name: 'Fashion' },
            { id: 'electronics', name: 'Electronics' },
            { id: 'home', name: 'Home & Living' },
            { id: 'books', name: 'Books' },
            { id: 'beauty', name: 'Health & Beauty' },
            { id: 'sports', name: 'Sports' }
        ];

        // First item is always "All Categories"
        let listHTML = `
            <li class="filter-category-item ${this.filters.category === 'all' ? 'active' : ''}" data-category="all">
                <button>All Categories <i class="fas fa-chevron-right"></i></button>
            </li>
        `;

        listHTML += categories.map(cat => `
            <li class="filter-category-item ${this.filters.category === cat.id ? 'active' : ''}" data-category="${cat.id}">
                <button>${cat.name} <i class="fas fa-chevron-right"></i></button>
            </li>
        `).join('');

        list.innerHTML = listHTML;

        // Add click events to category buttons
        const items = list.querySelectorAll('.filter-category-item');
        items.forEach(item => {
            item.addEventListener('click', async () => {
                items.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                this.filters.category = item.getAttribute('data-category');
                await this.loadCatalog();
            });
        });
    },

    setupEventListeners: function() {
        // Search Input (Debounced)
        const searchInput = document.getElementById('filterSearchInput');
        if (searchInput) {
            const debouncedSearch = typeof Helpers !== 'undefined' ? 
                Helpers.debounce(async (val) => {
                    this.filters.search = val;
                    await this.loadCatalog();
                }, 300) : 
                async (val) => {
                    this.filters.search = val;
                    await this.loadCatalog();
                };

            searchInput.addEventListener('input', (e) => {
                debouncedSearch(e.target.value.trim());
            });
        }

        // Apply Price Filter
        const applyPriceBtn = document.getElementById('applyPriceFilterBtn');
        if (applyPriceBtn) {
            applyPriceBtn.addEventListener('click', async () => {
                const minPrice = document.getElementById('filterMinPrice').value;
                const maxPrice = document.getElementById('filterMaxPrice').value;
                this.filters.minPrice = minPrice;
                this.filters.maxPrice = maxPrice;
                await this.loadCatalog();
            });
        }

        // Sort By Selection
        const sortSelect = document.getElementById('catalogSortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', async (e) => {
                this.filters.sortBy = e.target.value;
                await this.loadCatalog();
            });
        }

        // Reset Filters Button
        const resetBtn = document.getElementById('resetFiltersBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', async () => {
                this.filters = {
                    search: '',
                    category: 'all',
                    minPrice: '',
                    maxPrice: '',
                    sortBy: 'default'
                };

                // Clear input boxes
                if (searchInput) searchInput.value = '';
                document.getElementById('filterMinPrice').value = '';
                document.getElementById('filterMaxPrice').value = '';
                if (sortSelect) sortSelect.value = 'default';

                // Reset sidebar active class
                const items = document.querySelectorAll('.filter-category-item');
                items.forEach(i => i.classList.remove('active'));
                const first = document.querySelector('.filter-category-item[data-category="all"]');
                if (first) first.classList.add('active');

                await this.loadCatalog();
            });
        }
    },

    // Load products matching filters list
    loadCatalog: async function() {
        const grid = document.getElementById('catalogGrid');
        const resultsCount = document.getElementById('catalogResultsCount');
        if (!grid || typeof ProductService === 'undefined') return;

        grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;"><i class="fas fa-spinner fa-spin" style="font-size: 2rem; color: var(--primary-color);"></i><p style="margin-top: 10px; color: var(--text-muted);">Loading catalog...</p></div>';

        try {
            const list = await ProductService.query(this.filters);
            resultsCount.textContent = list.length;

            if (list.length === 0) {
                grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px;">No matching products found.</p>';
                return;
            }

            grid.innerHTML = list.map(prod => {
                // Generate rating stars
                const fullStars = Math.floor(prod.rating);
                const halfStar = prod.rating - fullStars >= 0.5;
                let starsHTML = '';
                for (let i = 0; i < 5; i++) {
                    if (i < fullStars) {
                        starsHTML += '<i class="fas fa-star"></i>';
                    } else if (i === fullStars && halfStar) {
                        starsHTML += '<i class="fas fa-star-half-alt"></i>';
                    } else {
                        starsHTML += '<i class="far fa-star"></i>';
                    }
                }

                const price = typeof Helpers !== 'undefined' ? Helpers.formatCurrency(prod.price) : `$${prod.price.toFixed(2)}`;

                return `
                    <div class="product-card animate-fade">
                        <div class="product-card-image">
                            <img src="${prod.image}" alt="${prod.name}">
                        </div>
                        <div class="product-card-body">
                            <span class="product-card-category">${prod.category}</span>
                            <h3 class="product-card-title">${prod.name}</h3>
                            <div class="product-card-rating">
                                ${starsHTML}
                                <span>(${prod.rating})</span>
                            </div>
                            <div class="product-card-price-row">
                                <span class="product-card-price">${price}</span>
                                <div style="display:flex; gap:8px;">
                                    <button class="btn btn-primary btn-icon" onclick="ProductBrowsing.addToCart(${prod.id})" title="Add to Cart">
                                        <i class="fas fa-shopping-cart"></i>
                                    </button>
                                    <a href="product-details.html?id=${prod.id}" class="btn btn-outline btn-icon" title="View Details">
                                        <i class="fas fa-eye"></i>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        } catch (e) {
            console.error('Error querying products:', e);
            grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--danger-color); padding: 40px;">Error loading products list.</p>';
        }
    },

    addToCart: async function(productId) {
        if (typeof ProductService === 'undefined' || typeof CartService === 'undefined' || typeof Toast === 'undefined') return;

        const product = await ProductService.getById(productId);
        if (product) {
            CartService.addToCart(product, 1);
            Toast.success(`Added ${product.name} to cart!`);
        } else {
            Toast.error('Product not found.');
        }
    }
};

// Bind to window for click calls
window.ProductBrowsing = ProductBrowsing;
