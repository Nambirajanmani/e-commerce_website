// Main Landing Page App Controller
document.addEventListener('DOMContentLoaded', async () => {
    // Wait slightly to guarantee localStorage is seeded by api.js
    setTimeout(async () => {
        LandingController.init();
    }, 100);
});

const LandingController = {
    currentSlide: 0,
    slideInterval: null,

    init: async function() {
        this.renderCategories();
        await this.renderFeaturedProducts();
        this.initCarousel();
    },

    // Inject categories list
    renderCategories: function() {
        const grid = document.getElementById('categoryGrid');
        if (!grid) return;

        const categories = typeof CONSTANTS !== 'undefined' ? CONSTANTS.CATEGORIES : [
            { id: 'fashion', name: 'Fashion', icon: 'fas fa-tshirt' },
            { id: 'electronics', name: 'Electronics', icon: 'fas fa-laptop' },
            { id: 'home', name: 'Home & Living', icon: 'fas fa-home' },
            { id: 'books', name: 'Books', icon: 'fas fa-book' },
            { id: 'beauty', name: 'Health & Beauty', icon: 'fas fa-heart' },
            { id: 'sports', name: 'Sports', icon: 'fas fa-futbol' }
        ];

        grid.innerHTML = categories.map(cat => `
            <div class="category-card" onclick="window.location.href='pages/user/products.html?category=${cat.id}'">
                <i class="${cat.icon}"></i>
                <h4>${cat.name}</h4>
            </div>
        `).join('');
    },

    // Inject featured products
    renderFeaturedProducts: async function() {
        const grid = document.getElementById('featuredProducts');
        if (!grid) return;

        try {
            if (typeof ProductService === 'undefined') return;

            const products = await ProductService.getAll();
            // Take the first 4 products
            const featured = products.slice(0, 4);

            if (featured.length === 0) {
                grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No products found.</p>';
                return;
            }

            grid.innerHTML = featured.map(prod => {
                // Generate star ratings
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
                    <div class="product-card">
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
                                    <button class="btn btn-primary btn-icon" onclick="LandingController.addToCart(${prod.id})" title="Add to Cart">
                                        <i class="fas fa-shopping-cart"></i>
                                    </button>
                                    <a href="pages/user/product-details.html?id=${prod.id}" class="btn btn-outline btn-icon" title="View Details">
                                        <i class="fas fa-eye"></i>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        } catch (e) {
            console.error('Error fetching featured products:', e);
            grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--danger-color);">Error loading products.</p>';
        }
    },

    // Cart Helper Action
    addToCart: async function(productId) {
        if (typeof ProductService === 'undefined' || typeof CartService === 'undefined' || typeof Toast === 'undefined') return;

        const product = await ProductService.getById(productId);
        if (product) {
            CartService.addToCart(product, 1);
            Toast.success(`Added ${product.name} to cart!`);
        } else {
            Toast.error('Product not found.');
        }
    },

    // Setup and cycle hero slides
    initCarousel: function() {
        const slides = document.querySelectorAll('.slide');
        const dotsContainer = document.getElementById('sliderDots');
        const prevBtn = document.getElementById('prevSlideBtn');
        const nextBtn = document.getElementById('nextSlideBtn');

        if (slides.length === 0) return;

        // Generate Dots
        dotsContainer.innerHTML = Array.from({ length: slides.length }).map((_, i) => `
            <span class="dot ${i === 0 ? 'active' : ''}" onclick="LandingController.goToSlide(${i})"></span>
        `).join('');

        const updateSlideUI = () => {
            slides.forEach((slide, idx) => {
                slide.classList.toggle('active', idx === this.currentSlide);
            });
            const dots = document.querySelectorAll('.dot');
            dots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === this.currentSlide);
            });
        };

        const nextSlide = () => {
            this.currentSlide = (this.currentSlide + 1) % slides.length;
            updateSlideUI();
        };

        const prevSlide = () => {
            this.currentSlide = (this.currentSlide - 1 + slides.length) % slides.length;
            updateSlideUI();
        };

        // Autoplay
        this.slideInterval = setInterval(nextSlide, 5000);

        // Click listeners
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                clearInterval(this.slideInterval);
                nextSlide();
                this.slideInterval = setInterval(nextSlide, 5000);
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                clearInterval(this.slideInterval);
                prevSlide();
                this.slideInterval = setInterval(nextSlide, 5000);
            });
        }
    },

    goToSlide: function(index) {
        clearInterval(this.slideInterval);
        this.currentSlide = index;
        const slides = document.querySelectorAll('.slide');
        slides.forEach((slide, idx) => {
            slide.classList.toggle('active', idx === index);
        });
        const dots = document.querySelectorAll('.dot');
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === index);
        });
        
        const nextSlide = () => {
            const slidesCount = document.querySelectorAll('.slide').length;
            this.currentSlide = (this.currentSlide + 1) % slidesCount;
            slides.forEach((slide, idx) => {
                slide.classList.toggle('active', idx === this.currentSlide);
            });
            const allDots = document.querySelectorAll('.dot');
            allDots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === this.currentSlide);
            });
        };
        this.slideInterval = setInterval(nextSlide, 5000);
    }
};

// Bind to window for HTML click calls
window.LandingController = LandingController;
