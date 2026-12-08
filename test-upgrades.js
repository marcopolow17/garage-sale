const { chromium } = require('playwright');
const fs = require('fs');

async function testUpgrades() {
    console.log('Starting upgrade tests...\n');
    
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 }
    });
    const page = await context.newPage();
    
    const baseUrl = 'http://localhost:8001';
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
        // Test 1: Verify static item pages exist
        console.log('Test 1: Checking static item pages...');
        const itemPageResponse = await page.goto(`${baseUrl}/items/GS-067/`);
        if (itemPageResponse.status() === 200) {
            console.log('✓ Static item page exists: /items/GS-067/');
        } else {
            errors.push('Static item page not found');
        }
        
        // Check Open Graph meta tags
        const ogTitle = await page.$eval('meta[property="og:title"]', el => el.content);
        const ogImage = await page.$eval('meta[property="og:image"]', el => el.content);
        const ogUrl = await page.$eval('meta[property="og:url"]', el => el.content);
        
        if (ogTitle && ogImage && ogUrl) {
            console.log('✓ Open Graph tags present');
            console.log(`  - og:title: ${ogTitle.substring(0, 50)}...`);
            console.log(`  - og:image: ${ogImage}`);
            console.log(`  - og:url: ${ogUrl}`);
        } else {
            errors.push('Missing Open Graph tags');
        }
        
        // Wait for redirect to main app
        await page.waitForTimeout(2000);
        
        // Test 2: Check sitemap and robots
        console.log('\nTest 2: Checking sitemap.xml and robots.txt...');
        const sitemapResponse = await page.goto(`${baseUrl}/sitemap.xml`);
        if (sitemapResponse.status() === 200) {
            const sitemapText = await sitemapResponse.text();
            const urlCount = (sitemapText.match(/<url>/g) || []).length;
            console.log(`✓ sitemap.xml exists (${urlCount} URLs)`);
        } else {
            errors.push('sitemap.xml not found');
        }
        
        const robotsResponse = await page.goto(`${baseUrl}/robots.txt`);
        if (robotsResponse.status() === 200) {
            console.log('✓ robots.txt exists');
        } else {
            errors.push('robots.txt not found');
        }
        
        // Test 3: Check 404 page
        console.log('\nTest 3: Checking 404.html...');
        const fourOhFourResponse = await page.goto(`${baseUrl}/404.html`);
        if (fourOhFourResponse.status() === 200) {
            const title = await page.title();
            console.log(`✓ 404.html exists: "${title}"`);
        } else {
            errors.push('404.html not found');
        }
        
        // Test 4: Check flyer
        console.log('\nTest 4: Checking flyer.html...');
        await page.goto(`${baseUrl}/flyer.html`);
        await page.waitForLoadState('networkidle');
        
        const flyerTitle = await page.title();
        const qrImage = await page.$('img[src="qr-code.png"]');
        if (qrImage) {
            console.log('✓ Flyer exists with QR code');
            console.log(`  - Title: ${flyerTitle}`);
        } else {
            errors.push('QR code not found on flyer');
        }
        
        await page.screenshot({ path: '/tmp/screenshot-flyer.png', fullPage: true });
        console.log('✓ Flyer screenshot saved');
        
        // Test 5: Test status badges (temporarily modify an item)
        console.log('\nTest 5: Testing status badges...');
        
        // Create a test JSON with one sold item
        const itemsOriginal = fs.readFileSync('items-public.json', 'utf-8');
        const items = JSON.parse(itemsOriginal);
        
        // Mark first item as sold for testing
        items[0].status = 'Sold';
        items[1].status = 'Pending';
        
        fs.writeFileSync('items-public-test.json', JSON.stringify(items, null, 2));
        
        // Temporarily swap the files
        fs.renameSync('items-public.json', 'items-public-backup.json');
        fs.renameSync('items-public-test.json', 'items-public.json');
        
        // Load page with test data
        await page.goto(`${baseUrl}#/shop`);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        
        // Check for sold badge
        const soldBadge = await page.$('.status-sold');
        const pendingBadge = await page.$('.status-pending');
        
        if (soldBadge) {
            console.log('✓ SOLD badge displays correctly');
        } else {
            errors.push('SOLD badge not found');
        }
        
        if (pendingBadge) {
            console.log('✓ PENDING badge displays correctly');
        } else {
            errors.push('PENDING badge not found');
        }
        
        await page.screenshot({ path: '/tmp/screenshot-sold-badge.png', fullPage: false });
        console.log('✓ Sold badge screenshot saved');
        
        // Test hide sold toggle
        const hideSoldToggle = await page.$('#hide-sold-toggle');
        if (hideSoldToggle) {
            console.log('✓ Hide sold toggle exists');
            
            await hideSoldToggle.click();
            await page.waitForTimeout(1000);
            
            const visibleCards = await page.$$('.product-card:not(.sold)');
            console.log(`  - After hiding sold: ${visibleCards.length} visible items`);
        } else {
            errors.push('Hide sold toggle not found');
        }
        
        // Check item detail page with status
        await page.goto(`${baseUrl}#/item/GS-001`);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        
        const statusMeta = await page.$('.meta-value.status-sold');
        if (statusMeta) {
            console.log('✓ Status displays on item detail page');
        }
        
        await page.screenshot({ path: '/tmp/screenshot-item-status.png', fullPage: false });
        console.log('✓ Item status screenshot saved');
        
        // Restore original items.json
        fs.renameSync('items-public.json', 'items-public-test.json');
        fs.renameSync('items-public-backup.json', 'items-public.json');
        fs.unlinkSync('items-public-test.json');
        
        console.log('✓ Restored original items data');
        
        // Test 6: Check regular shop page (no sold items)
        console.log('\nTest 6: Testing regular shop page...');
        await page.goto(`${baseUrl}#/shop`);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        
        const allCards = await page.$$('.product-card');
        console.log(`✓ Shop page renders ${allCards.length} items`);
        
        await page.screenshot({ path: '/tmp/screenshot-shop-updated.png', fullPage: true });
        console.log('✓ Updated shop screenshot saved');
        
        // Test 7: Check static page exists for each item
        console.log('\nTest 7: Sampling static pages...');
        const sampleItems = ['GS-001', 'GS-050', 'GS-064'];
        for (const itemId of sampleItems) {
            const response = await page.goto(`${baseUrl}/items/${itemId}/`);
            if (response.status() === 200) {
                console.log(`✓ /items/${itemId}/ exists`);
            } else {
                errors.push(`Static page /items/${itemId}/ not found`);
            }
        }
        
        // Test 8: Check favicon
        console.log('\nTest 8: Checking favicon...');
        await page.goto(baseUrl);
        const faviconLink = await page.$('link[rel="icon"]');
        if (faviconLink) {
            const href = await faviconLink.getAttribute('href');
            console.log(`✓ Favicon link present: ${href}`);
        } else {
            errors.push('Favicon link not found');
        }
        
    } catch (error) {
        errors.push(`Test error: ${error.message}`);
        console.error('Test error:', error);
    }
    
    await browser.close();
    
    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('TEST SUMMARY');
    console.log('='.repeat(50));
    
    if (errors.length === 0) {
        console.log('✓ All upgrade tests passed!');
        console.log('\nScreenshots saved:');
        console.log('  - /tmp/screenshot-flyer.png');
        console.log('  - /tmp/screenshot-sold-badge.png');
        console.log('  - /tmp/screenshot-item-status.png');
        console.log('  - /tmp/screenshot-shop-updated.png');
        return 0;
    } else {
        console.log(`✗ ${errors.length} error(s) found:`);
        errors.forEach((err, idx) => {
            console.log(`  ${idx + 1}. ${err}`);
        });
        return 1;
    }
}

testUpgrades()
    .then(exitCode => process.exit(exitCode))
    .catch(error => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
