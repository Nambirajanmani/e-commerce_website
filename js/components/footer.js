// Dynamic Footer Injection
document.addEventListener('DOMContentLoaded', () => {
    FooterComponent.render();
});

const FooterComponent = {
    getPathPrefix: function() {
        return window.location.pathname.includes('/pages/') ? '../../' : './';
    },

    render: function() {
        const footerEl = document.querySelector('footer');
        if (!footerEl) return;

        const prefix = this.getPathPrefix();

        footerEl.innerHTML = `
            <div class="container footer-container">
                <div class="footer-section">
                    <h3>ShopVerse</h3>
                    <p>Experience premium curation and frictionless shopping. Powered by modern web technology to guarantee quality products and verified sellers.</p>
                    <div class="social-links">
                        <a href="#"><i class="fab fa-facebook-f"></i></a>
                        <a href="#"><i class="fab fa-twitter"></i></a>
                        <a href="#"><i class="fab fa-instagram"></i></a>
                        <a href="#"><i class="fab fa-linkedin-in"></i></a>
                    </div>
                </div>
                <div class="footer-section">
                    <h4>Quick Links</h4>
                    <ul>
                        <li><a href="${prefix}index.html"><i class="fas fa-chevron-right"></i> Home</a></li>
                        <li><a href="${prefix}pages/user/products.html"><i class="fas fa-chevron-right"></i> Products</a></li>
                        <li><a href="${prefix}pages/static/about.html"><i class="fas fa-chevron-right"></i> About Us</a></li>
                        <li><a href="${prefix}pages/static/contact.html"><i class="fas fa-chevron-right"></i> Contact Us</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h4>Contact Info</h4>
                    <ul>
                        <li><a href="tel:+1234567890"><i class="fas fa-phone"></i> +1 234 567 8900</a></li>
                        <li><a href="mailto:info@shopverse.com"><i class="fas fa-envelope"></i> info@shopverse.com</a></li>
                        <li><a href="#"><i class="fas fa-map-marker-alt"></i> 123 Main St, NY, USA</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h4>Newsletter</h4>
                    <p>Subscribe to catch summer deals, coupon details, and newly onboarding vendors.</p>
                    <form class="newsletter-form" id="newsletterForm">
                        <input type="email" placeholder="Your email..." required id="newsletterEmail">
                        <button type="submit">Subscribe</button>
                    </form>
                </div>
            </div>
            <div class="container footer-bottom">
                <p>&copy; ${new Date().getFullYear()} ShopVerse. All rights reserved.</p>
                <div class="footer-bottom-links">
                    <a href="#">Privacy Policy</a>
                    <a href="#">Terms & Conditions</a>
                </div>
            </div>
        `;

        this.setupListeners();
    },

    setupListeners: function() {
        const form = document.getElementById('newsletterForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const emailInput = document.getElementById('newsletterEmail');
                const email = emailInput.value.trim();
                
                if (email && typeof Toast !== 'undefined') {
                    Toast.success(`Thank you for subscribing, ${email}!`);
                    emailInput.value = '';
                }
            });
        }
    }
};
