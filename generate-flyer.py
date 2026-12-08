#!/usr/bin/env python3
"""
Generate printable flyer with QR code for Digital Garage Sale
"""

import json
import qrcode
from pathlib import Path

# Configuration
SITE_URL = "https://garagesale.investmentsbymp.com"
SITE_TITLE = "Digital Garage Sale – Everything Must Go"

def generate_qr_code():
    """Generate QR code SVG for the homepage"""
    print("Generating QR code...")
    
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(SITE_URL)
    qr.make(fit=True)
    
    # Generate PNG
    img = qr.make_image(fill_color="black", back_color="white")
    img.save('qr-code.png')
    print(f"✓ Generated qr-code.png (300x300px)")
    
    return 'qr-code.png'

def load_items():
    """Load items from JSON"""
    with open('items-public.json', 'r') as f:
        return json.load(f)

def generate_flyer_html():
    """Generate flyer HTML page"""
    print("\nGenerating flyer.html...")
    
    items = load_items()
    
    # Get category counts
    categories = {}
    available_items = [item for item in items if item.get('status', 'Available') == 'Available']
    
    for item in available_items:
        cat = item['category']
        categories[cat] = categories.get(cat, 0) + 1
    
    # Sort categories by count
    top_categories = sorted(categories.items(), key=lambda x: x[1], reverse=True)
    
    # Get sample images - manually selected for best visual appeal
    # Pick eye-catching, clearly recognizable items with clean, well-lit photos
    featured_ids = ['GS-067', 'GS-002', 'GS-064', 'GS-066']  # Pool table, clean outdrive, washer, cabinet
    
    sample_images = []
    for item_id in featured_ids:
        item = next((i for i in available_items if i['id'] == item_id), None)
        if item and item['images']:
            sample_images.append({
                'src': item['images'][0],
                'title': item['title'][:45] + '...' if len(item['title']) > 45 else item['title'],
                'price': item['price']
            })
    
    # Build category list HTML
    category_list = '\n'.join(
        f'<li><strong>{cat}</strong> – {count} items</li>'
        for cat, count in top_categories[:5]
    )
    
    # Build sample images HTML
    images_html = '\n'.join(
        f'''<div class="sample-item">
            <img src="{img['src']}" alt="{img['title']}">
            <div class="price">${img['price']:.0f}</div>
        </div>'''
        for img in sample_images
    )
    
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Flyer - {SITE_TITLE}</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <style>
        @page {{
            size: letter portrait;
            margin: 0;
        }}
        
        * {{
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }}
        
        body {{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.4;
            background: white;
        }}
        
        .flyer {{
            width: 8.5in;
            height: 11in;
            padding: 0.4in;
            margin: 0 auto;
            background: white;
            display: flex;
            flex-direction: column;
        }}
        
        .header {{
            text-align: center;
            margin-bottom: 12px;
            padding-bottom: 10px;
            border-bottom: 3px solid #2563eb;
        }}
        
        .header h1 {{
            font-size: 32pt;
            font-weight: 800;
            color: #1f2937;
            margin-bottom: 6px;
            line-height: 1.1;
        }}
        
        .header .tagline {{
            font-size: 14pt;
            color: #6b7280;
            font-weight: 500;
        }}
        
        .bundle-banner {{
            background: linear-gradient(135deg, #2563eb, #1e40af);
            color: white;
            padding: 12px;
            border-radius: 8px;
            text-align: center;
            margin-bottom: 12px;
        }}
        
        .bundle-banner h2 {{
            font-size: 18pt;
            margin-bottom: 6px;
            font-weight: 700;
        }}
        
        .bundle-tiers {{
            display: flex;
            justify-content: space-around;
            font-size: 13pt;
            font-weight: 600;
        }}
        
        .categories {{
            margin-bottom: 12px;
        }}
        
        .categories h3 {{
            font-size: 16pt;
            margin-bottom: 8px;
            color: #1f2937;
            font-weight: 700;
        }}
        
        .categories ul {{
            list-style: none;
            font-size: 12pt;
            line-height: 1.5;
        }}
        
        .categories li {{
            padding: 3px 0;
        }}
        
        .sample-images {{
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
            margin-bottom: 12px;
        }}
        
        .sample-item {{
            position: relative;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            overflow: hidden;
        }}
        
        .sample-item img {{
            width: 100%;
            height: 140px;
            object-fit: cover;
        }}
        
        .sample-item .price {{
            position: absolute;
            bottom: 6px;
            right: 6px;
            background: #2563eb;
            color: white;
            padding: 3px 10px;
            border-radius: 4px;
            font-weight: 700;
            font-size: 13pt;
        }}
        
        .footer {{
            margin-top: auto;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            padding-top: 10px;
            border-top: 2px solid #e5e7eb;
        }}
        
        .qr-section {{
            text-align: center;
        }}
        
        .qr-section img {{
            width: 120px;
            height: 120px;
            border: 2px solid #2563eb;
            border-radius: 6px;
            padding: 6px;
            background: white;
        }}
        
        .qr-section .url {{
            font-size: 10pt;
            font-weight: 600;
            color: #2563eb;
            margin-top: 6px;
        }}
        
        .info-section {{
            flex: 1;
            padding-right: 15px;
        }}
        
        .info-section h3 {{
            font-size: 15pt;
            margin-bottom: 6px;
            color: #1f2937;
            font-weight: 700;
        }}
        
        .info-section p {{
            font-size: 11pt;
            color: #4b5563;
            margin-bottom: 4px;
            line-height: 1.4;
        }}
        
        .info-section .highlight {{
            font-size: 13pt;
            font-weight: 700;
            color: #2563eb;
        }}
        
        @media print {{
            body {{
                background: white;
            }}
            
            .no-print {{
                display: none;
            }}
            
            .flyer {{
                box-shadow: none;
            }}
        }}
        
        @media screen {{
            body {{
                background: #f3f4f6;
                padding: 20px;
            }}
            
            .flyer {{
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
            }}
            
            .print-button {{
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 12px 24px;
                background: #2563eb;
                color: white;
                border: none;
                border-radius: 8px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                box-shadow: 0 2px 8px rgba(37, 99, 235, 0.3);
            }}
            
            .print-button:hover {{
                background: #1e40af;
            }}
        }}
    </style>
</head>
<body>
    <button class="print-button no-print" onclick="window.print()">🖨️ Print Flyer</button>
    
    <div class="flyer">
        <div class="header">
            <h1>Digital Garage Sale</h1>
            <div class="tagline">Everything Must Go!</div>
        </div>
        
        <div class="bundle-banner">
            <h2>The More You Buy, The More You Save!</h2>
            <div class="bundle-tiers">
                <span>2 items: 10% OFF</span>
                <span>3-4 items: 15% OFF</span>
                <span>5+ items: 20% OFF</span>
            </div>
        </div>
        
        <div class="categories">
            <h3>What's Available ({len(available_items)} items)</h3>
            <ul>
                {category_list}
            </ul>
        </div>
        
        <div class="sample-images">
            {images_html}
        </div>
        
        <div class="footer">
            <div class="info-section">
                <h3>How to Shop</h3>
                <p>Browse all items online at the website below.</p>
                <p>Send us a message with the item IDs you want.</p>
                <p class="highlight">Pickup in Campbellville, ON</p>
                <p>Cash or e-transfer • Sold as-is • No shipping</p>
            </div>
            
            <div class="qr-section">
                <img src="qr-code.png" alt="QR Code to {SITE_URL}">
                <div class="url">garagesale.investmentsbymp.com</div>
            </div>
        </div>
    </div>
</body>
</html>"""
    
    with open('flyer.html', 'w') as f:
        f.write(html)
    
    print(f"✓ Generated flyer.html (letter size, printable)")

def main():
    """Main function"""
    print("Digital Garage Sale - Flyer Generator")
    print("=" * 50)
    
    # Generate QR code
    qr_file = generate_qr_code()
    
    # Generate flyer HTML
    generate_flyer_html()
    
    print("\n" + "=" * 50)
    print("✓ Flyer generation complete!")
    print("\nGenerated files:")
    print("  - qr-code.png (QR code to homepage)")
    print("  - flyer.html (printable flyer, letter size)")
    print("\nTo print:")
    print("  Open flyer.html in a browser and click Print")
    print("  Or: Ctrl+P / Cmd+P")

if __name__ == '__main__':
    main()
