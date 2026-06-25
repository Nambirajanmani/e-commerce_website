// Product CRUD & Filtering Operations
const ProductService = {
    // Get all products from database
    getAll: async function() {
        const key = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.PRODUCTS : 'shopverse_products';
        return await ApiService.get(key);
    },

    // Get a specific product by ID
    getById: async function(id) {
        const products = await this.getAll();
        return products.find(p => p.id == id) || null;
    },

    // Get all products matching a specific vendor
    getByVendor: async function(vendorId) {
        const products = await this.getAll();
        return products.filter(p => p.vendorId === vendorId);
    },

    // Search and filter catalog
    query: async function(filters = {}) {
        let products = await this.getAll();

        // Search text filter
        if (filters.search) {
            const query = filters.search.toLowerCase();
            products = products.filter(p => 
                p.name.toLowerCase().includes(query) || 
                p.description.toLowerCase().includes(query)
            );
        }

        // Category filter
        if (filters.category && filters.category !== 'all') {
            products = products.filter(p => p.category === filters.category);
        }

        // Price range filter
        if (filters.minPrice) {
            products = products.filter(p => p.price >= parseFloat(filters.minPrice));
        }
        if (filters.maxPrice) {
            products = products.filter(p => p.price <= parseFloat(filters.maxPrice));
        }

        // Sort results
        if (filters.sortBy) {
            switch (filters.sortBy) {
                case 'price-asc':
                    products.sort((a, b) => a.price - b.price);
                    break;
                case 'price-desc':
                    products.sort((a, b) => b.price - a.price);
                    break;
                case 'rating':
                    products.sort((a, b) => b.rating - a.rating);
                    break;
                case 'name-asc':
                    products.sort((a, b) => a.name.localeCompare(b.name));
                    break;
                default:
                    break;
            }
        }

        return products;
    },

    // Create a new product record
    create: async function(productData) {
        const key = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.PRODUCTS : 'shopverse_products';
        
        // Formulate complete product object
        const newProduct = {
            id: Date.now(), // Generate numeric ID
            name: productData.name,
            description: productData.description,
            price: parseFloat(productData.price),
            category: productData.category,
            rating: 5.0, // default rating for new products
            reviewCount: 0,
            stock: parseInt(productData.stock),
            vendorId: productData.vendorId,
            image: productData.image || "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'><rect width='100%' height='100%' fill='%236366f1'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='20' fill='white'>New Product</text></svg>"
        };

        return await ApiService.post(key, newProduct);
    },

    // Update an existing product
    update: async function(id, updatedFields) {
        const key = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.PRODUCTS : 'shopverse_products';
        
        // Ensure numeric fields are parsed
        const cleanedFields = { ...updatedFields };
        if (cleanedFields.price !== undefined) cleanedFields.price = parseFloat(cleanedFields.price);
        if (cleanedFields.stock !== undefined) cleanedFields.stock = parseInt(cleanedFields.stock);

        return await ApiService.put(key, id, cleanedFields, 'id');
    },

    // Delete a product from inventory
    delete: async function(id) {
        const key = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.PRODUCTS : 'shopverse_products';
        return await ApiService.delete(key, id, 'id');
    }
};

if (typeof module !== 'undefined') {
    module.exports = ProductService;
}
