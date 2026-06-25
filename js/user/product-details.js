// Product Details Page Controller
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        ProductDetails.init();
    }, 100);
});

const ProductDetails = {
    product: null,
    currentQty: 1,

    init: async function() {
        await this.loadProduct();
        this.setupTabListeners();
    },

    // Retrieve product ID from URL query parameters
    loadProduct: async function() {
        if (typeof Helpers === 'undefined' || typeof ProductService === 'undefined') return;

        const params = Helpers.getQueryParams();
        const productId = params.id;

        const wrapper = document.getElementById('productDetailsWrapper');
        if (!productId) {
            this.showError(wrapper, 'No product specified.');
            return;
        }

        wrapper.innerHTML = '<div style="text-align: center; padding: 60px;"><i class="fas fa-spinner fa-spin" style="font-size: 2.5rem; color: var(--primary-color);"></i><p style="margin-top: 15px; color: var(--text-muted);">Loading product details...</p></div>';

        try {
            this.product = await ProductService.getById(productId);

            if (!this.product) {
                this.showError(wrapper, 'Product not found.');
                return;
            }

            // Populate Specs Tab
            const specCategory = document.getElementById('specCategory');
            if (specCategory) specCategory.textContent = this.product.category;

            // Render Product Information
            this.renderDetails(wrapper);
            this.renderReviews();
        } catch (e) {
            console.error('Error loading product details:', e);
            this.showError(wrapper, 'Error retrieving product data.');
        }
    },

    // Render Product main details
    renderDetails: function(container) {
        // Generate rating stars
        const fullStars = Math.floor(this.product.rating);
        const halfStar = this.product.rating - fullStars >= 0.5;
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

        const price = typeof Helpers !== 'undefined' ? Helpers.formatCurrency(this.product.price) : `$${this.product.price.toFixed(2)}`;

        const isOutOfStock = this.product.stock <= 0;
        const stockHTML = isOutOfStock ? 
            `<span class="stock-badge out-of-stock"><i class="fas fa-times-circle"></i> Out of Stock</span>` :
            `<span class="stock-badge in-stock"><i class="fas fa-check-circle"></i> In Stock (${this.product.stock} units)</span>`;

        container.innerHTML = `
            <div class="details-grid animate-fade">
                <!-- Gallery Column -->
                <div class="details-gallery">
                    <img src="${this.product.image}" alt="${this.product.name}">
                </div>
                
                <!-- Information Column -->
                <div class="details-info">
                    ${stockHTML}
                    <h1>${this.product.name}</h1>
                    <div class="details-rating">
                        <div style="display:flex; gap:3px;">${starsHTML}</div>
                        <span style="font-weight: 600;">${this.product.rating}</span>
                        <span style="color: var(--text-muted);">| ${this.product.reviewCount || 12} Customer Reviews</span>
                    </div>
                    <div class="details-price">${price}</div>
                    
                    <p class="details-desc">${this.product.description}</p>
                    
                    <div class="details-actions">
                        <div class="quantity-control">
                            <button class="quantity-btn" id="qtyMinusBtn" ${isOutOfStock ? 'disabled' : ''}><i class="fas fa-minus"></i></button>
                            <input type="text" class="quantity-input" id="qtyInput" value="${this.currentQty}" readonly>
                            <button class="quantity-btn" id="qtyPlusBtn" ${isOutOfStock ? 'disabled' : ''}><i class="fas fa-plus"></i></button>
                        </div>
                        <button class="btn btn-primary" id="detailsAddToCartBtn" style="padding: 14px 30px;" ${isOutOfStock ? 'disabled' : ''}>
                            <i class="fas fa-shopping-cart"></i> Add to Cart
                        </button>
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 8px; font-size: 0.9rem; color: var(--text-muted); border-top: 1px solid var(--border-color); padding-top: 20px;">
                        <div><strong>Free Standard Shipping:</strong> Qualified for this purchase</div>
                        <div><strong>Seller Identity:</strong> Verified Partner (ID: ${this.product.vendorId})</div>
                    </div>
                </div>
            </div>
        `;

        this.setupActionsListeners();
    },

    setupActionsListeners: function() {
        const minusBtn = document.getElementById('qtyMinusBtn');
        const plusBtn = document.getElementById('qtyPlusBtn');
        const qtyInput = document.getElementById('qtyInput');
        const cartBtn = document.getElementById('detailsAddToCartBtn');

        if (!minusBtn || !plusBtn || !cartBtn) return;

        minusBtn.addEventListener('click', () => {
            if (this.currentQty > 1) {
                this.currentQty--;
                qtyInput.value = this.currentQty;
            }
        });

        plusBtn.addEventListener('click', () => {
            if (this.currentQty < this.product.stock) {
                this.currentQty++;
                qtyInput.value = this.currentQty;
            } else if (typeof Toast !== 'undefined') {
                Toast.warning('Maximum available stock level reached.');
            }
        });

        cartBtn.addEventListener('click', () => {
            if (typeof CartService !== 'undefined' && typeof Toast !== 'undefined') {
                CartService.addToCart(this.product, this.currentQty);
                Toast.success(`Added ${this.currentQty} x ${this.product.name} to your cart!`);
                this.currentQty = 1;
                qtyInput.value = 1;
            }
        });
    },

    setupTabListeners: function() {
        const specsBtn = document.getElementById('specsTabBtn');
        const reviewsBtn = document.getElementById('reviewsTabBtn');
        const specsContent = document.getElementById('specsTabContent');
        const reviewsContent = document.getElementById('reviewsTabContent');

        if (!specsBtn || !reviewsBtn || !specsContent || !reviewsContent) return;

        specsBtn.addEventListener('click', () => {
            specsBtn.classList.add('active');
            reviewsBtn.classList.remove('active');
            specsContent.style.display = 'block';
            reviewsContent.style.display = 'none';
        });

        reviewsBtn.addEventListener('click', () => {
            reviewsBtn.classList.add('active');
            specsBtn.classList.remove('active');
            specsContent.style.display = 'none';
            reviewsContent.style.display = 'block';
        });
    },

    // Populate mock reviews section
    renderReviews: function() {
        const countSpan = document.getElementById('reviewsCountSpan');
        const container = document.getElementById('reviewsContainer');

        if (!countSpan || !container) return;

        const reviews = [
            { user: 'Robert Downey', date: 'June 18, 2026', rating: 5, text: 'Exceeded my expectations. Exceptional quality and durable build. Well worth the price.' },
            { user: 'Emily Watson', date: 'May 24, 2026', rating: 4, text: 'Great item, performs exactly as listed in the details section. The packaging was neat, and delivery took 3 days.' },
            { user: 'Hassan Ali', date: 'April 02, 2026', rating: 4.5, text: 'Outstanding support team, shipping had a minor courier delay but the item is in pristine condition. Recommended seller!' }
        ];

        countSpan.textContent = reviews.length;

        container.innerHTML = reviews.map(rev => {
            let stars = '';
            const fullStars = Math.floor(rev.rating);
            for (let i = 0; i < 5; i++) {
                if (i < fullStars) {
                    stars += '<i class="fas fa-star" style="color: #fbbf24; font-size: 0.8rem; margin-right: 2px;"></i>';
                } else if (i === fullStars && rev.rating % 1 !== 0) {
                    stars += '<i class="fas fa-star-half-alt" style="color: #fbbf24; font-size: 0.8rem; margin-right: 2px;"></i>';
                } else {
                    stars += '<i class="far fa-star" style="color: #fbbf24; font-size: 0.8rem; margin-right: 2px;"></i>';
                }
            }

            return `
                <div class="review-card">
                    <div class="review-header">
                        <div>
                            <span class="review-user">${rev.user}</span>
                            <div style="margin-top: 4px;">${stars}</div>
                        </div>
                        <span class="review-date">${rev.date}</span>
                    </div>
                    <p class="review-text">${rev.text}</p>
                </div>
            `;
        }).join('');
    },

    showError: function(container, message) {
        container.innerHTML = `
            <div class="alert alert-danger" style="margin-top: 40px;">
                <i class="fas fa-exclamation-circle alert-icon"></i>
                <div class="alert-body">
                    <h4>Error Loading Page</h4>
                    <p>${message}</p>
                </div>
            </div>
        `;
    }
};

window.ProductDetails = ProductDetails;
