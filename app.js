// Configuration
const CONFIG = {
    formSubmitEmail: 'https://formsubmit.co/marco.poloni@investmentsbymp.com'
};

// State
let items = [];
let filteredItems = [];
let currentCategory = 'all';
let currentSearch = '';
let currentSort = 'default';
let hideSold = false;

// Initialize app
async function init() {
    await loadItems();
    setupRouter();
    handleRoute();
    
    // Listen for hash changes
    window.addEventListener('hashchange', handleRoute);
}

// Load items from JSON
async function loadItems() {
    try {
        const response = await fetch('items-public.json');
        items = await response.json();
        filteredItems = [...items];
    } catch (error) {
        console.error('Error loading items:', error);
    }
}

// Router
function setupRouter() {
    // Handle navigation clicks
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (link) {
            const href = link.getAttribute('href');
            if (href.startsWith('#/')) {
                e.preventDefault();
                window.location.hash = href;
            }
        }
    });
}

function handleRoute() {
    const hash = window.location.hash || '#/';
    const app = document.getElementById('app');
    
    // Parse route (strip query string from hash, e.g. #/categories?cat=Appliances)
    const hashPath = hash.slice(2).split('?')[0];
    const [route, ...params] = hashPath.split('/');
    
    // Scroll to top
    window.scrollTo(0, 0);
    
    switch (route) {
        case '':
        case 'home':
            renderHome();
            break;
        case 'shop':
            renderShop();
            break;
        case 'categories':
            renderCategories();
            break;
        case 'item':
            if (params[0]) {
                renderItemDetail(params[0]);
            } else {
                window.location.hash = '#/shop';
            }
            break;
        case 'about':
            renderAbout();
            break;
        case 'contact':
            renderContact();
            break;
        case 'thank-you':
            renderThankYou();
            break;
        default:
            renderHome();
    }
}

// Render functions
function renderHome() {
    const featuredItems = getFeaturedItems();
    const featuredIds = new Set(featuredItems.map(item => item.id));
    const remainingItems = items.filter(item => !featuredIds.has(item.id));

    const app = document.getElementById('app');
    app.innerHTML = `
        <!-- Hero Section -->
        <section class="hero">
            <div class="container">
                <h2>Digital Garage Sale – Everything Must Go</h2>
                <p>Used marine parts, appliances, furniture and more. Priced to sell, pickup in Campbellville, ON.</p>
                <div class="hero-buttons">
                    <a href="#all-items" class="btn btn-primary">Browse Everything</a>
                    <a href="#/contact" class="btn btn-secondary">Contact Us</a>
                </div>
            </div>
        </section>
        
        <!-- Bundle Banner -->
        <section class="bundle-banner">
            <div class="container">
                <h3>The more you buy, the cheaper it gets</h3>
                <div class="bundle-tiers">
                    <div class="bundle-tier">
                        <span class="discount">10% OFF</span>
                        <span class="items">2 items</span>
                    </div>
                    <div class="bundle-tier">
                        <span class="discount">15% OFF</span>
                        <span class="items">3-4 items</span>
                    </div>
                    <div class="bundle-tier">
                        <span class="discount">20% OFF</span>
                        <span class="items">5+ items</span>
                    </div>
                </div>
                <p style="margin-top: 20px; color: #6b7280;">Tell us which item IDs you want in the contact form and we'll confirm your bundle price.</p>
            </div>
        </section>
        
        <!-- Featured Items -->
        <section class="shop-section featured-section">
            <div class="container">
                <div class="shop-intro">
                    <h2>Featured Items</h2>
                    <p>Highlights to start with — washer, dryer and pool table sit on the bottom row. Keep scrolling for all ${items.length} items.</p>
                </div>
                <div class="product-grid featured-grid">
                    ${featuredItems.map(item => renderProductCard(item)).join('')}
                </div>
            </div>
        </section>

        <!-- Full catalog — scroll to see every item -->
        <section class="shop-section all-items-section" id="all-items">
            <div class="container">
                <div class="shop-intro">
                    <h2>All ${items.length} Items</h2>
                    <p>Everything here must go. Scroll the full catalog below — no extra click needed. Prefer browsing by type? Open <a href="#/categories">Categories</a>.</p>
                </div>
                <div class="product-grid" id="home-product-grid">
                    ${remainingItems.map(item => renderProductCard(item)).join('')}
                </div>
            </div>
        </section>
        
        <!-- How It Works -->
        <section class="content-section" style="background: var(--bg-light);">
            <div class="container">
                <h2>How It Works</h2>
                <div class="content-box">
                    <ol>
                        <li>Browse the items by category and click any photo to see the full details.</li>
                        <li>Found something? Send us a message with the item ID(s) (for example GS-064). We'll confirm it's still available and your bundle price.</li>
                        <li>Book a pickup time that works for you. You'll get the exact pickup address once your purchase is confirmed.</li>
                    </ol>
                </div>
                
                <h3>Pickup & Payment</h3>
                <div class="content-box">
                    <p><strong>Pickup in Campbellville, ON.</strong> Cash preferred on pickup. Sold as-is.</p>
                    <p>All items are used unless the listing says new. Sold as-is: please look over the photos and ask us anything before you come.</p>
                    <p>Bulky items (the pool table, the washer and dryer, the display cabinet and the sterndrives) are buyer-loaded; bring help and a suitable vehicle.</p>
                </div>
                
                <h3>About the Sale</h3>
                <div class="content-box">
                    <p>This is a clear-out of a large collection of boating gear, engine parts and household items. Everything is priced to sell and everything must go.</p>
                </div>
            </div>
        </section>
        
        <!-- Contact Section -->
        ${renderContactSection()}
    `;

    // Smooth-scroll for in-page "Browse Everything" anchor without leaving home
    document.querySelectorAll('a[href="#all-items"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('all-items')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
    
    setupLazyLoading();
}

function renderShop() {
    // Reset filters
    applyFilters();
    
    const app = document.getElementById('app');
    const categories = getCategories();
    
    app.innerHTML = `
        <section class="shop-section">
            <div class="container">
                <div class="shop-intro">
                    <h2>Shop All Items</h2>
                    <p>Everything here must go. Click any item to see all its photos, the full description, condition and price. Buy more and save: 10% off 2 items, 15% off 3–4, 20% off 5 or more. Pickup only in Campbellville, ON.</p>
                </div>
                
                <!-- Filters -->
                <div class="filters">
                    <div class="filter-row">
                        <div class="filter-group">
                            <label for="category-filter">Category</label>
                            <select id="category-filter">
                                <option value="all">All Categories (${items.length} items)</option>
                                ${Object.entries(categories).map(([cat, count]) => 
                                    `<option value="${cat}">${cat} (${count})</option>`
                                ).join('')}
                            </select>
                        </div>
                        
                        <div class="filter-group">
                            <label for="search-input">Search</label>
                            <input type="text" id="search-input" placeholder="Search by title, ID, or keywords...">
                        </div>
                        
                        <div class="filter-group">
                            <label for="sort-select">Sort By</label>
                            <select id="sort-select">
                                <option value="default">Default Order</option>
                                <option value="price-asc">Price: Low to High</option>
                                <option value="price-desc">Price: High to Low</option>
                                <option value="title-asc">Title: A to Z</option>
                            </select>
                        </div>
                    </div>
                    <div class="filter-row" style="margin-top: 15px;">
                        <div class="filter-group">
                            <label class="checkbox-label">
                                <input type="checkbox" id="hide-sold-toggle" ${hideSold ? 'checked' : ''}>
                                Hide sold items
                            </label>
                        </div>
                    </div>
                    <div class="results-info" id="results-info">
                        Showing ${filteredItems.length} of ${items.length} items
                    </div>
                </div>
                
                <!-- Product Grid -->
                <div class="product-grid" id="product-grid">
                    ${filteredItems.map(item => renderProductCard(item)).join('')}
                </div>
            </div>
        </section>
    `;
    
    // Setup filter listeners
    document.getElementById('category-filter').addEventListener('change', (e) => {
        currentCategory = e.target.value;
        applyFilters();
        updateProductGrid();
    });
    
    document.getElementById('search-input').addEventListener('input', (e) => {
        currentSearch = e.target.value.toLowerCase();
        applyFilters();
        updateProductGrid();
    });
    
    document.getElementById('sort-select').addEventListener('change', (e) => {
        currentSort = e.target.value;
        applyFilters();
        updateProductGrid();
    });
    
    document.getElementById('hide-sold-toggle').addEventListener('change', (e) => {
        hideSold = e.target.checked;
        applyFilters();
        updateProductGrid();
    });
    
    setupLazyLoading();
}

function renderCategories() {
    const categoryOrder = [
        'Boating & Marine',
        'Marine Engine Parts',
        'Appliances',
        'Furniture & Storage',
        'Sports & Recreation'
    ];
    const categories = getCategories();
    const ordered = categoryOrder.filter(cat => categories[cat]);
    // Include any unexpected categories at the end
    Object.keys(categories).forEach(cat => {
        if (!ordered.includes(cat)) ordered.push(cat);
    });

    const selectedFromHash = new URLSearchParams(window.location.hash.split('?')[1] || '').get('cat');
    let activeCategory = selectedFromHash && categories[selectedFromHash] ? selectedFromHash : ordered[0];

    const app = document.getElementById('app');

    const renderCategoryView = () => {
        const categoryItems = items.filter(item => item.category === activeCategory);
        app.innerHTML = `
            <section class="shop-section categories-page">
                <div class="container">
                    <div class="shop-intro">
                        <h2>Browse by Category</h2>
                        <p>Pick a category to see those items. Prefer search and sorting? Open the <a href="#/shop">Shop</a> tab. Pickup in Campbellville, ON.</p>
                    </div>

                    <div class="category-tabs" role="tablist" aria-label="Item categories">
                        ${ordered.map(cat => `
                            <button type="button"
                                class="category-tab ${cat === activeCategory ? 'active' : ''}"
                                role="tab"
                                aria-selected="${cat === activeCategory}"
                                data-category="${cat}">
                                ${cat}
                                <span class="category-count">${categories[cat]}</span>
                            </button>
                        `).join('')}
                    </div>

                    <div class="category-panel" role="tabpanel">
                        <h3 class="category-heading">${activeCategory} <span class="category-count-inline">${categoryItems.length} items</span></h3>
                        <div class="product-grid" id="category-product-grid">
                            ${categoryItems.map(item => renderProductCard(item)).join('')}
                        </div>
                    </div>
                </div>
            </section>
        `;

        document.querySelectorAll('.category-tab').forEach(btn => {
            btn.addEventListener('click', () => {
                activeCategory = btn.dataset.category;
                window.location.hash = `#/categories?cat=${encodeURIComponent(activeCategory)}`;
                renderCategoryView();
                window.scrollTo(0, 0);
            });
        });

        setupLazyLoading();
    };

    renderCategoryView();
}

function renderItemDetail(itemId) {
    const item = items.find(i => i.id === itemId.toUpperCase());
    
    if (!item) {
        window.location.hash = '#/shop';
        return;
    }
    
    const app = document.getElementById('app');
    app.innerHTML = `
        <section class="item-detail">
            <div class="container">
                <a href="#/shop" class="back-link">← Back to Shop</a>
                
                <div class="item-layout">
                    <!-- Gallery -->
                    <div class="item-gallery">
                        <div class="main-image-container">
                            <img src="${item.images[0]}" alt="${item.title}" class="main-image" id="main-image" loading="eager">
                        </div>
                        ${item.images.length > 1 ? `
                            <div class="thumbnail-grid">
                                ${item.images.map((img, idx) => `
                                    <img src="${img}" 
                                         alt="${item.title} - Image ${idx + 1}" 
                                         class="thumbnail ${idx === 0 ? 'active' : ''}" 
                                         data-index="${idx}"
                                         loading="lazy">
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                    
                    <!-- Info -->
                    <div class="item-info">
                        <h1>${item.title}</h1>
                        
                        <div class="item-meta">
                            <div class="meta-item">
                                <span class="meta-label">Item ID</span>
                                <span class="meta-value">${item.id}</span>
                            </div>
                            <div class="meta-item">
                                <span class="meta-label">Category</span>
                                <span class="meta-value">${item.category}</span>
                            </div>
                            <div class="meta-item">
                                <span class="meta-label">Condition</span>
                                <span class="meta-value">${item.condition}</span>
                            </div>
                            ${(item.status && item.status !== 'Available') ? `
                            <div class="meta-item">
                                <span class="meta-label">Status</span>
                                <span class="meta-value status-${item.status.toLowerCase()}">${item.status.toUpperCase()}</span>
                            </div>
                            ` : ''}
                        </div>
                        
                        <div class="item-price">
                            $${item.price.toFixed(2)} <span class="currency">CAD</span>
                        </div>
                        ${(item.status === 'Sold') ? '<div class="item-sold-notice">This item has been sold.</div>' : ''}
                        ${(item.status === 'Pending') ? '<div class="item-pending-notice">This item is pending sale.</div>' : ''}
                        
                        <div class="item-description">
                            <h3>Description</h3>
                            ${item.description_lines.map(line => `<p>${line}</p>`).join('')}
                        </div>
                        
                        <div class="item-actions">
                            <a href="#/contact?item=${item.id}" class="btn btn-primary">Ask About This Item</a>
                            <a href="#/shop" class="btn btn-secondary">Continue Shopping</a>
                        </div>
                        
                        <div style="margin-top: 30px; padding-top: 30px; border-top: 1px solid var(--border-color); color: var(--text-light);">
                            <p>Pickup in Campbellville, ON. Cash preferred on pickup. Sold as-is.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        
        <!-- Lightbox -->
        <div class="lightbox" id="lightbox">
            <button class="lightbox-close" id="lightbox-close">&times;</button>
            <img src="" alt="" class="lightbox-content" id="lightbox-img">
        </div>
    `;
    
    // Setup gallery interactions
    setupGallery();
}

function renderAbout() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <section class="content-section">
            <div class="container">
                <h2>About the Sale</h2>
                
                <div class="content-box">
                    <h3>How It Works</h3>
                    <ol>
                        <li>Browse the items by category and click any photo to see the full details.</li>
                        <li>Found something? Send us a message with the item ID(s) (for example GS-064). We'll confirm it's still available and your bundle price.</li>
                        <li>Book a pickup time that works for you. You'll get the exact pickup address once your purchase is confirmed.</li>
                    </ol>
                </div>
                
                <div class="content-box">
                    <h3>Bundle Discounts</h3>
                    <div class="bundle-tiers" style="margin-top: 20px;">
                        <div class="bundle-tier">
                            <span class="discount">10% OFF</span>
                            <span class="items">2 items</span>
                        </div>
                        <div class="bundle-tier">
                            <span class="discount">15% OFF</span>
                            <span class="items">3-4 items</span>
                        </div>
                        <div class="bundle-tier">
                            <span class="discount">20% OFF</span>
                            <span class="items">5+ items</span>
                        </div>
                    </div>
                </div>
                
                <div class="content-box">
                    <h3>Pickup & Payment</h3>
                    <p><strong>Pickup in Campbellville, ON.</strong> Cash preferred on pickup. Sold as-is.</p>
                    <p>All items are used unless the listing says new. Sold as-is: please look over the photos and ask us anything before you come.</p>
                    <p>Bulky items (the pool table, the washer and dryer, the display cabinet and the sterndrives) are buyer-loaded; bring help and a suitable vehicle.</p>
                </div>
                
                <div class="content-box">
                    <h3>About This Sale</h3>
                    <p>This is a clear-out of a large collection of boating gear, engine parts and household items. Everything is priced to sell and everything must go.</p>
                </div>
                
                <div style="text-align: center; margin-top: 40px;">
                    <a href="#/shop" class="btn btn-primary">Browse All Items</a>
                    <a href="#/contact" class="btn btn-secondary">Contact Us</a>
                </div>
            </div>
        </section>
    `;
}

function renderContact(prefilledItemId = null) {
    // Check for prefilled item from URL
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
    const itemId = prefilledItemId || urlParams.get('item') || '';
    
    const app = document.getElementById('app');
    app.innerHTML = `
        <section class="contact-section">
            <div class="contact-container">
                <h2>Interested? Get in touch</h2>
                <p class="contact-intro">Tell us which item(s) you want (use the item IDs, like GS-001) and when you could come for pickup. We usually reply the same day.</p>
                
                <form action="${CONFIG.formSubmitEmail}" method="POST" id="contact-form">
                    <!-- FormSubmit configuration -->
                    <input type="hidden" name="_subject" value="Garage sale inquiry">
                    <input type="hidden" name="_captcha" value="true">
                    <input type="hidden" name="_template" value="table">
                    <input type="hidden" name="_next" value="${window.location.origin}${window.location.pathname}#/thank-you">
                    
                    <!-- Honeypot -->
                    <input type="text" name="_honey" class="honeypot" tabindex="-1" autocomplete="off">
                    
                    <div class="form-group">
                        <label for="name">Name <span style="color: var(--error-color);">*</span></label>
                        <input type="text" id="name" name="name" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="email">Email <span style="color: var(--error-color);">*</span></label>
                        <input type="email" id="email" name="email" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="phone">Phone</label>
                        <input type="tel" id="phone" name="phone">
                        <p class="form-note">Optional</p>
                    </div>
                    
                    <div class="form-group">
                        <label for="items">Item ID(s) you're interested in <span style="color: var(--error-color);">*</span></label>
                        <input type="text" id="items" name="items" value="${itemId}" required placeholder="e.g. GS-001, GS-064">
                        <p class="form-note">Use the item IDs from the product listings</p>
                    </div>
                    
                    <div class="form-group">
                        <label for="pickup">Preferred pickup day/time</label>
                        <input type="text" id="pickup" name="pickup" placeholder="e.g. Saturday afternoon, any weekday evening">
                    </div>
                    
                    <div class="form-group">
                        <label for="message">Message</label>
                        <textarea id="message" name="message" placeholder="Any questions or additional information..."></textarea>
                    </div>
                    
                    <button type="submit" class="btn submit-btn">Send Message</button>
                </form>
                
                <p class="pickup-info">Pickup in Campbellville, ON · Cash preferred · Sold as-is</p>
            </div>
        </section>
    `;
}

function renderThankYou() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <section class="thank-you">
            <div class="container">
                <h2>✓ Message Sent!</h2>
                <p>Thanks! We got your message and will reply soon.</p>
                <p>We'll confirm availability and answer any questions you have.</p>
                <div style="margin-top: 40px;">
                    <a href="#/shop" class="btn btn-primary">Continue Shopping</a>
                    <a href="#/" class="btn btn-secondary">Back to Home</a>
                </div>
            </div>
        </section>
    `;
}

function renderContactSection() {
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
    const itemId = urlParams.get('item') || '';
    
    return `
        <section class="contact-section" id="contact">
            <div class="contact-container">
                <h2>Interested? Get in touch</h2>
                <p class="contact-intro">Tell us which item(s) you want (use the item IDs, like GS-001) and when you could come for pickup. We usually reply the same day.</p>
                
                <form action="${CONFIG.formSubmitEmail}" method="POST" id="contact-form">
                    <!-- FormSubmit configuration -->
                    <input type="hidden" name="_subject" value="Garage sale inquiry">
                    <input type="hidden" name="_captcha" value="true">
                    <input type="hidden" name="_template" value="table">
                    <input type="hidden" name="_next" value="${window.location.origin}${window.location.pathname}#/thank-you">
                    
                    <!-- Honeypot -->
                    <input type="text" name="_honey" class="honeypot" tabindex="-1" autocomplete="off">
                    
                    <div class="form-group">
                        <label for="name">Name <span style="color: var(--error-color);">*</span></label>
                        <input type="text" id="name" name="name" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="email">Email <span style="color: var(--error-color);">*</span></label>
                        <input type="email" id="email" name="email" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="phone">Phone</label>
                        <input type="tel" id="phone" name="phone">
                        <p class="form-note">Optional</p>
                    </div>
                    
                    <div class="form-group">
                        <label for="items">Item ID(s) you're interested in <span style="color: var(--error-color);">*</span></label>
                        <input type="text" id="items" name="items" value="${itemId}" required placeholder="e.g. GS-001, GS-064">
                        <p class="form-note">Use the item IDs from the product listings</p>
                    </div>
                    
                    <div class="form-group">
                        <label for="pickup">Preferred pickup day/time</label>
                        <input type="text" id="pickup" name="pickup" placeholder="e.g. Saturday afternoon, any weekday evening">
                    </div>
                    
                    <div class="form-group">
                        <label for="message">Message</label>
                        <textarea id="message" name="message" placeholder="Any questions or additional information..."></textarea>
                    </div>
                    
                    <button type="submit" class="btn submit-btn">Send Message</button>
                </form>
                
                <p class="pickup-info">Pickup in Campbellville, ON · Cash preferred · Sold as-is</p>
            </div>
        </section>
    `;
}

// Helper functions
function renderProductCard(item) {
    const status = item.status || 'Available';
    const isSold = status === 'Sold';
    const isPending = status === 'Pending';
    const statusClass = isSold ? 'sold' : (isPending ? 'pending' : '');
    
    let statusBadge = '';
    if (isSold) {
        statusBadge = '<div class="status-badge status-sold">SOLD</div>';
    } else if (isPending) {
        statusBadge = '<div class="status-badge status-pending">PENDING</div>';
    }
    
    return `
        <div class="product-card ${statusClass}" onclick="window.location.hash='#/item/${item.id}'">
            ${statusBadge}
            <img src="${item.images[0]}" alt="${item.title}" class="product-image" loading="lazy" width="280" height="250">
            <div class="product-info">
                <div class="product-id">${item.id}</div>
                <h3 class="product-title">${item.title}</h3>
                <div class="product-price">
                    $${item.price.toFixed(2)} <span class="currency">CAD</span>
                </div>
            </div>
        </div>
    `;
}

function getFeaturedItems() {
    // Top row: eye-catching marine items. Bottom row: washer, dryer, pool table (GS-064/065/067).
    const featuredIds = ['GS-002', 'GS-052', 'GS-050', 'GS-064', 'GS-065', 'GS-067'];
    return featuredIds
        .map(id => items.find(item => item.id === id))
        .filter(Boolean);
}

function getCategories() {
    const categories = {};
    items.forEach(item => {
        categories[item.category] = (categories[item.category] || 0) + 1;
    });
    return categories;
}

function applyFilters() {
    filteredItems = items.filter(item => {
        // Hide sold filter
        if (hideSold && item.status === 'Sold') {
            return false;
        }
        
        // Category filter
        const matchesCategory = currentCategory === 'all' || item.category === currentCategory;
        
        // Search filter
        const matchesSearch = currentSearch === '' || 
            item.title.toLowerCase().includes(currentSearch) ||
            item.id.toLowerCase().includes(currentSearch) ||
            item.category.toLowerCase().includes(currentSearch) ||
            item.description_lines.some(line => line.toLowerCase().includes(currentSearch));
        
        return matchesCategory && matchesSearch;
    });
    
    // Apply sorting
    switch (currentSort) {
        case 'price-asc':
            filteredItems.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            filteredItems.sort((a, b) => b.price - a.price);
            break;
        case 'title-asc':
            filteredItems.sort((a, b) => a.title.localeCompare(b.title));
            break;
        default:
            // Keep original order from JSON
            break;
    }
    
    // Always sort sold/pending items to the end (unless sorted by price/title)
    if (currentSort === 'default') {
        filteredItems.sort((a, b) => {
            const aStatus = a.status || 'Available';
            const bStatus = b.status || 'Available';
            if (aStatus === 'Sold' && bStatus !== 'Sold') return 1;
            if (aStatus !== 'Sold' && bStatus === 'Sold') return -1;
            if (aStatus === 'Pending' && bStatus === 'Available') return 1;
            if (aStatus === 'Available' && bStatus === 'Pending') return -1;
            return 0;
        });
    }
}

function updateProductGrid() {
    const grid = document.getElementById('product-grid');
    const resultsInfo = document.getElementById('results-info');
    
    if (grid) {
        grid.innerHTML = filteredItems.map(item => renderProductCard(item)).join('');
        setupLazyLoading();
    }
    
    if (resultsInfo) {
        resultsInfo.textContent = `Showing ${filteredItems.length} of ${items.length} items`;
    }
}

function setupGallery() {
    const mainImage = document.getElementById('main-image');
    const thumbnails = document.querySelectorAll('.thumbnail');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.getElementById('lightbox-close');
    
    // Thumbnail clicks
    thumbnails.forEach((thumb, index) => {
        thumb.addEventListener('click', () => {
            mainImage.src = thumb.src;
            thumbnails.forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
        });
    });
    
    // Main image click - open lightbox
    if (mainImage) {
        mainImage.addEventListener('click', () => {
            lightboxImg.src = mainImage.src;
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    
    // Close lightbox
    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }
    
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }
    
    // Escape key closes lightbox
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });
    
    function closeLightbox() {
        if (lightbox) {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
}

function setupLazyLoading() {
    const images = document.querySelectorAll('img[loading="lazy"]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.src; // Trigger load if not already loaded
                    observer.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    }
}

// Start the app
init();
