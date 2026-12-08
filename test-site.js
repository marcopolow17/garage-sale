const { chromium } = require('playwright');
const fs = require('fs');

async function testSite() {
    console.log('Starting website tests...');
    
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 }
    });
    const page = await context.newPage();
    
    const baseUrl = 'http://localhost:8000';
    const errors = [];
    
    // Listen for console errors
    page.on('console', msg => {
        if (msg.type() === 'error') {
            errors.push(`Console error: ${msg.text()}`);
        }
    });
    
    page.on('pageerror', error => {
        errors.push(`Page error: ${error.message}`);
    });
    
    try {
        // Test 1: Homepage
        console.log('Testing homepage...');
        await page.goto(baseUrl);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000); // Wait for JS to load items
        
        const heroText = await page.textContent('h2');
        if (!heroText.includes('Digital Garage Sale')) {
            errors.push('Hero text not found on homepage');
        }
        
        await page.screenshot({ path: '/tmp/screenshot-home.png', fullPage: true });
        console.log('✓ Homepage screenshot saved');
        
        // Test 2: Shop page
        console.log('Testing shop page...');
        await page.goto(`${baseUrl}#/shop`);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        
        const productCards = await page.$$('.product-card');
        console.log(`Found ${productCards.length} product cards`);
        if (productCards.length === 0) {
            errors.push('No product cards found on shop page');
        }
        
        await page.screenshot({ path: '/tmp/screenshot-shop.png', fullPage: true });
        console.log('✓ Shop page screenshot saved');
        
        // Test 3: Filter functionality
        console.log('Testing filters...');
        await page.selectOption('#category-filter', 'Appliances');
        await page.waitForTimeout(1000);
        
        const filteredCards = await page.$$('.product-card');
        console.log(`After filtering by Appliances: ${filteredCards.length} items`);
        if (filteredCards.length !== 2) {
            errors.push(`Expected 2 appliances, found ${filteredCards.length}`);
        }
        
        // Test 4: Search functionality
        console.log('Testing search...');
        await page.selectOption('#category-filter', 'all');
        await page.fill('#search-input', 'washer');
        await page.waitForTimeout(1000);
        
        const searchResults = await page.$$('.product-card');
        console.log(`Search for "washer": ${searchResults.length} results`);
        
        // Clear search
        await page.fill('#search-input', '');
        await page.waitForTimeout(500);
        
        // Test 5: Sort functionality
        console.log('Testing sort...');
        await page.selectOption('#sort-select', 'price-asc');
        await page.waitForTimeout(1000);
        
        const firstCardPrice = await page.textContent('.product-card:first-child .product-price');
        console.log(`First item price (sorted low to high): ${firstCardPrice}`);
        
        // Test 6: Item detail page
        console.log('Testing item detail page...');
        await page.goto(`${baseUrl}#/item/GS-067`); // Pool table
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        
        const itemTitle = await page.textContent('h1');
        console.log(`Item title: ${itemTitle}`);
        if (!itemTitle.includes('Pool Table')) {
            errors.push('Item detail page title incorrect');
        }
        
        // Check for images
        const mainImage = await page.$('.main-image');
        if (!mainImage) {
            errors.push('Main image not found on item detail page');
        }
        
        await page.screenshot({ path: '/tmp/screenshot-item-detail.png', fullPage: true });
        console.log('✓ Item detail screenshot saved');
        
        // Test 7: Check all images load
        console.log('Verifying first 10 images...');
        await page.goto(`${baseUrl}#/shop`);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        
        const images = await page.$$eval('.product-image', imgs => 
            imgs.slice(0, 10).map(img => ({ 
                src: img.src, 
                naturalWidth: img.naturalWidth 
            }))
        );
        
        let imageErrors = 0;
        images.forEach((img, idx) => {
            if (img.naturalWidth === 0) {
                console.log(`⚠ Image ${idx + 1} failed to load: ${img.src}`);
                imageErrors++;
            }
        });
        
        if (imageErrors === 0) {
            console.log(`✓ All ${images.length} tested images loaded successfully`);
        } else {
            errors.push(`${imageErrors} images failed to load`);
        }
        
        // Test 8: Mobile view
        console.log('Testing mobile view...');
        await context.close();
        const mobileContext = await browser.newContext({
            viewport: { width: 375, height: 667 }
        });
        const mobilePage = await mobileContext.newPage();
        
        await mobilePage.goto(baseUrl);
        await mobilePage.waitForLoadState('networkidle');
        await mobilePage.waitForTimeout(2000);
        
        await mobilePage.screenshot({ path: '/tmp/screenshot-mobile-home.png', fullPage: true });
        console.log('✓ Mobile homepage screenshot saved');
        
        await mobilePage.goto(`${baseUrl}#/shop`);
        await mobilePage.waitForLoadState('networkidle');
        await mobilePage.waitForTimeout(2000);
        
        await mobilePage.screenshot({ path: '/tmp/screenshot-mobile-shop.png', fullPage: true });
        console.log('✓ Mobile shop screenshot saved');
        
        await mobileContext.close();
        
        // Test 9: Contact form
        console.log('Testing contact form...');
        const contactContext = await browser.newContext({
            viewport: { width: 1920, height: 1080 }
        });
        const contactPage = await contactContext.newPage();
        
        await contactPage.goto(`${baseUrl}#/contact?item=GS-064`);
        await contactPage.waitForLoadState('networkidle');
        await contactPage.waitForTimeout(1000);
        
        const itemIdValue = await contactPage.inputValue('#items');
        if (itemIdValue !== 'GS-064') {
            errors.push('Contact form item ID prefill not working');
        } else {
            console.log('✓ Contact form prefill working correctly');
        }
        
        await contactContext.close();
        
    } catch (error) {
        errors.push(`Test error: ${error.message}`);
        console.error('Test error:', error);
    }
    
    await browser.close();
    
    // Summary
    console.log('\n================================');
    console.log('TEST SUMMARY');
    console.log('================================');
    
    if (errors.length === 0) {
        console.log('✓ All tests passed!');
        console.log('\nScreenshots saved:');
        console.log('  - /tmp/screenshot-home.png');
        console.log('  - /tmp/screenshot-shop.png');
        console.log('  - /tmp/screenshot-item-detail.png');
        console.log('  - /tmp/screenshot-mobile-home.png');
        console.log('  - /tmp/screenshot-mobile-shop.png');
        return 0;
    } else {
        console.log(`✗ ${errors.length} error(s) found:`);
        errors.forEach((err, idx) => {
            console.log(`  ${idx + 1}. ${err}`);
        });
        return 1;
    }
}

testSite()
    .then(exitCode => process.exit(exitCode))
    .catch(error => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
