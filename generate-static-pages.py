#!/usr/bin/env python3
"""
Static page generator for Digital Garage Sale
Generates individual item pages for social sharing and SEO
"""

import json
import os
from pathlib import Path
from datetime import datetime
from urllib.parse import quote

# Configuration
SITE_URL = "https://garagesale.investmentsbymp.com"
SITE_TITLE = "Digital Garage Sale – Everything Must Go"
SITE_DESCRIPTION = "Used marine parts, appliances, furniture and more. Priced to sell, pickup in Campbellville, ON."

def load_items():
    """Load items from JSON file"""
    with open('items-public.json', 'r') as f:
        return json.load(f)

def ensure_dirs():
    """Create necessary directories"""
    Path('items').mkdir(exist_ok=True)

def generate_item_page(item):
    """Generate a static HTML page for an item"""
    item_id = item['id']
    item_dir = Path('items') / item_id
    item_dir.mkdir(exist_ok=True)
    
    # Get item details
    title = item['title']
    price = item['price']
    condition = item['condition']
    category = item['category']
    main_image = item['images'][0] if item['images'] else 'images/placeholder.jpg'
    description = ' '.join(item['description_lines'][:2])  # First 2 paragraphs for meta
    status = item.get('status', 'Available')
    
    # Truncate description for meta (160 chars)
    meta_description = description[:157] + '...' if len(description) > 160 else description
    
    # Build absolute URLs for Open Graph
    item_url = f"{SITE_URL}/items/{item_id}/"
    image_url = f"{SITE_URL}/{main_image}"
    
    # Generate HTML
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title} - ${price:.2f} CAD - {SITE_TITLE}</title>
    <meta name="description" content="{meta_description}">
    
    <!-- Open Graph tags for social sharing -->
    <meta property="og:title" content="{title}">
    <meta property="og:description" content="{meta_description}">
    <meta property="og:image" content="{image_url}">
    <meta property="og:url" content="{item_url}">
    <meta property="og:type" content="product">
    <meta property="og:site_name" content="{SITE_TITLE}">
    <meta property="product:price:amount" content="{price:.2f}">
    <meta property="product:price:currency" content="CAD">
    <meta property="product:condition" content="{condition}">
    <meta property="product:availability" content="{'in stock' if status == 'Available' else 'out of stock'}">
    
    <!-- Twitter Card tags -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{title}">
    <meta name="twitter:description" content="{meta_description}">
    <meta name="twitter:image" content="{image_url}">
    
    <link rel="canonical" href="{item_url}">
    <link rel="icon" type="image/svg+xml" href="{SITE_URL}/favicon.svg">
    <link rel="stylesheet" href="{SITE_URL}/styles.css">
    
    <!-- Redirect to main app which will load this item -->
    <script>
        // Redirect to the single-page app with this item
        window.location.href = "{SITE_URL}#/item/{item_id}";
    </script>
    
    <!-- Fallback content for crawlers/bots that don't execute JS -->
    <noscript>
        <meta http-equiv="refresh" content="0; url={SITE_URL}#/item/{item_id}">
    </noscript>
</head>
<body>
    <!-- This content is for search engines and social media crawlers -->
    <div class="container" style="padding: 40px 20px;">
        <h1>{title}</h1>
        <img src="{SITE_URL}/{main_image}" alt="{title}" style="max-width: 600px; height: auto;">
        <p><strong>Price:</strong> ${price:.2f} CAD</p>
        <p><strong>Condition:</strong> {condition}</p>
        <p><strong>Category:</strong> {category}</p>
        <p><strong>Item ID:</strong> {item_id}</p>
        {'<p><strong>Status:</strong> ' + status + '</p>' if status != 'Available' else ''}
        <div>
            {''.join(f'<p>{line}</p>' for line in item['description_lines'])}
        </div>
        <p><a href="{SITE_URL}">View all items</a></p>
        <p style="margin-top: 30px; color: #6b7280;">Pickup in Campbellville, ON · Cash preferred · Sold as-is</p>
    </div>
</body>
</html>"""
    
    # Write HTML file
    with open(item_dir / 'index.html', 'w') as f:
        f.write(html)
    
    return item_url

def generate_sitemap(items):
    """Generate sitemap.xml"""
    now = datetime.now().strftime('%Y-%m-%d')
    
    sitemap = f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>{SITE_URL}/</loc>
        <lastmod>{now}</lastmod>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc>{SITE_URL}/#/shop</loc>
        <lastmod>{now}</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc>{SITE_URL}/#/categories</loc>
        <lastmod>{now}</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.85</priority>
    </url>
    <url>
        <loc>{SITE_URL}/#/about</loc>
        <lastmod>{now}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.6</priority>
    </url>
    <url>
        <loc>{SITE_URL}/#/contact</loc>
        <lastmod>{now}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.7</priority>
    </url>"""
    
    # Add all item pages
    for item in items:
        status = item.get('status', 'Available')
        priority = '0.8' if status == 'Available' else '0.5'
        sitemap += f"""
    <url>
        <loc>{SITE_URL}/items/{item['id']}/</loc>
        <lastmod>{now}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>{priority}</priority>
    </url>"""
    
    sitemap += "\n</urlset>"
    
    with open('sitemap.xml', 'w') as f:
        f.write(sitemap)

def generate_robots():
    """Generate robots.txt"""
    robots = f"""# Digital Garage Sale
User-agent: *
Allow: /

Sitemap: {SITE_URL}/sitemap.xml
"""
    
    with open('robots.txt', 'w') as f:
        f.write(robots)

def generate_404():
    """Generate 404.html for GitHub Pages"""
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Page Not Found - {SITE_TITLE}</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="stylesheet" href="/styles.css">
</head>
<body>
    <header>
        <div class="container">
            <h1 class="logo"><a href="/">Digital Garage Sale</a></h1>
            <nav aria-label="Main">
                <a href="/">Home</a>
                <a href="/#/categories">Categories</a>
                <a href="/#/shop">Shop</a>
                <a href="/#/about">About</a>
                <a href="/#/contact">Contact</a>
            </nav>
        </div>
    </header>
    
    <main>
        <section class="content-section" style="text-align: center; padding: 100px 20px;">
            <div class="container">
                <h1 style="font-size: 4rem; margin-bottom: 20px;">404</h1>
                <h2 style="font-size: 2rem; margin-bottom: 20px;">Page Not Found</h2>
                <p style="font-size: 1.2rem; color: #6b7280; margin-bottom: 40px;">
                    Sorry, we couldn't find the page you're looking for.
                </p>
                <div>
                    <a href="/" class="btn btn-primary">Go to Homepage</a>
                    <a href="/#/shop" class="btn btn-secondary">Browse All Items</a>
                </div>
            </div>
        </section>
    </main>
    
    <footer>
        <div class="container">
            <p>Digital Garage Sale · Campbellville, ON · Pickup only · Cash preferred · Sold as-is</p>
            <p class="small-text">All prices in CAD</p>
        </div>
    </footer>
</body>
</html>"""
    
    with open('404.html', 'w') as f:
        f.write(html)

def main():
    """Main generator function"""
    print("Digital Garage Sale - Static Page Generator")
    print("=" * 50)
    
    # Load items
    print("Loading items from items-public.json...")
    items = load_items()
    print(f"✓ Loaded {len(items)} items")
    
    # Ensure directories exist
    ensure_dirs()
    
    # Generate item pages
    print("\nGenerating item pages...")
    for item in items:
        item_url = generate_item_page(item)
        status = item.get('status', 'Available')
        status_emoji = '✓' if status == 'Available' else ('⏳' if status == 'Pending' else '✗')
        print(f"  {status_emoji} {item['id']}: {item['title'][:50]}...")
    
    print(f"\n✓ Generated {len(items)} item pages in /items/")
    
    # Generate sitemap
    print("\nGenerating sitemap.xml...")
    generate_sitemap(items)
    print("✓ Generated sitemap.xml")
    
    # Generate robots.txt
    print("\nGenerating robots.txt...")
    generate_robots()
    print("✓ Generated robots.txt")
    
    # Generate 404 page
    print("\nGenerating 404.html...")
    generate_404()
    print("✓ Generated 404.html")
    
    # Summary
    print("\n" + "=" * 50)
    print("SUMMARY")
    print("=" * 50)
    available = sum(1 for item in items if item.get('status', 'Available') == 'Available')
    pending = sum(1 for item in items if item.get('status') == 'Pending')
    sold = sum(1 for item in items if item.get('status') == 'Sold')
    
    print(f"Total items: {len(items)}")
    print(f"  Available: {available}")
    if pending > 0:
        print(f"  Pending: {pending}")
    if sold > 0:
        print(f"  Sold: {sold}")
    
    print(f"\nGenerated files:")
    print(f"  - {len(items)} item pages in /items/*/index.html")
    print(f"  - sitemap.xml ({len(items) + 4} URLs)")
    print(f"  - robots.txt")
    print(f"  - 404.html")
    
    print("\n✓ All pages generated successfully!")
    print(f"\nTo mark items as sold/pending, edit items-public.json:")
    print('  Add: "status": "Sold" or "status": "Pending"')
    print('  Then re-run: python3 generate-static-pages.py')

if __name__ == '__main__':
    main()
