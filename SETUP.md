# Digital Garage Sale Website - Setup Instructions

This document outlines the steps needed to deploy this static site to GitHub Pages with the custom domain `garagesale.investmentsbymp.com`.

## What's Included

This repository contains a complete static website for the garage sale:

- `index.html` - Main HTML file with responsive layout
- `styles.css` - Modern, mobile-friendly CSS
- `app.js` - Vanilla JavaScript for routing, filtering, search, sorting, status handling
- `items-public.json` - 66 items with photos, descriptions, and optional status
- `images/` - 117 product images (web-optimized JPGs)
- `items/*/index.html` - Static pages for each item (66 pages for social sharing)
- `flyer.html` - Printable flyer (letter size) with QR code
- `qr-code.png` - QR code pointing to homepage
- `sitemap.xml` - Search engine sitemap
- `robots.txt` - Search engine crawler instructions
- `404.html` - Custom 404 error page
- `favicon.svg` - Site icon
- `CNAME` - Custom domain configuration
- `.nojekyll` - Disables Jekyll processing on GitHub Pages
- `generate-static-pages.py` - Script to generate item pages and sitemap
- `generate-flyer.py` - Script to generate printable flyer and QR code

## Features

✅ Responsive design (mobile, tablet, desktop)  
✅ Static item pages for social sharing (`/items/GS-004/` with Open Graph tags)  
✅ Category filtering (5 categories)  
✅ Text search across titles, IDs, descriptions  
✅ Price sorting (low to high, high to low)  
✅ Availability status (Available/Pending/Sold) with badges and filtering  
✅ Hide sold items toggle  
✅ Photo gallery with lightbox on item detail pages  
✅ Bundle discount calculator (10%/15%/20% tiers)  
✅ Contact form with FormSubmit integration  
✅ Printable flyer with QR code (letter size, roadside/bulletin board ready)  
✅ SEO-friendly: sitemap.xml, robots.txt, meta tags, Open Graph tags  
✅ Lazy-loaded images for fast performance  
✅ Custom 404 page  

## GitHub Pages Setup

### 1. Enable GitHub Pages

1. Go to your repository settings
2. Navigate to **Settings** → **Pages**
3. Under **Source**, select:
   - Branch: `main`
   - Folder: `/ (root)`
4. Click **Save**

GitHub will deploy the site within a few minutes to `https://marcopolow17.github.io/garage-sale/`

### 2. Configure Custom Domain

1. In the same **Pages** settings, under **Custom domain**, the `CNAME` file already contains:
   ```
   garagesale.investmentsbymp.com
   ```

2. **DNS Configuration Required:**
   
   In your DNS provider (where `investmentsbymp.com` is managed), add a CNAME record:
   
   ```
   Type:  CNAME
   Name:  garagesale
   Value: marcopolow17.github.io
   TTL:   3600 (or default)
   ```

3. After DNS propagates (5-60 minutes), the site will be available at:
   ```
   https://garagesale.investmentsbymp.com
   ```

### 3. Enforce HTTPS

1. Once the custom domain is verified, **check the box** for:
   - ✅ **Enforce HTTPS**

This ensures all traffic uses secure connections.

## DNS Configuration Summary

**What you need to do in your DNS provider:**

```
Host/Name: garagesale
Type:      CNAME
Value:     marcopolow17.github.io
TTL:       3600 (or automatic)
```

**Verification:**

After DNS propagates, you can verify with:
```bash
dig garagesale.investmentsbymp.com
```

Should return:
```
garagesale.investmentsbymp.com. 3600 IN CNAME marcopolow17.github.io.
```

## Testing Locally

To test the site on your machine:

```bash
# Simple Python server
python3 -m http.server 8000

# Or Node.js http-server
npx http-server -p 8000
```

Then visit: `http://localhost:8000`

## FormSubmit Contact Form

The contact form is configured to submit to:
```
https://formsubmit.co/marco.poloni@investmentsbymp.com
```

**First submission setup:**
1. The first time someone submits the form, FormSubmit will send a verification email to `marco.poloni@investmentsbymp.com`
2. Click the verification link in that email
3. After verification, all future submissions will be sent to that email address

**Features enabled:**
- ✅ CAPTCHA protection (`_captcha: true`)
- ✅ Honeypot spam protection
- ✅ Table-formatted emails (`_template: table`)
- ✅ Custom thank-you redirect (`_next: ...#/thank-you`)

**To change the endpoint later:**

Edit `app.js` line 2:
```javascript
const CONFIG = {
    formSubmitEmail: 'https://formsubmit.co/your-email@example.com'
};
```

Or use FormSubmit's random alias feature for extra privacy.

## File Structure

```
garage-sale/
├── index.html              # Main HTML
├── styles.css              # Styles
├── app.js                  # JavaScript application
├── items-public.json       # Product data (66 items)
├── images/                 # Product images (117 JPGs)
│   ├── GS-001-1.jpg
│   ├── GS-001-2.jpg
│   └── ...
├── CNAME                   # Custom domain
├── .nojekyll              # GitHub Pages config
├── site-content.md        # Content source (reference)
├── README.md              # Repository readme
└── SETUP.md               # This file

Generated files (not committed):
├── node_modules/          # Test dependencies
├── package.json           # npm config
└── test-site.js           # Test script
```

## Privacy & Location

**IMPORTANT:** The site only displays:
- "Pickup in Campbellville, ON"

**Never add:**
- Street addresses
- Internal notes
- Serial numbers (unless explicitly in the description)

The exact pickup address is provided to buyers only after purchase confirmation.

## Browser Support

✅ Chrome, Firefox, Safari, Edge (modern versions)  
✅ Mobile Safari (iOS 12+)  
✅ Chrome Android (Android 8+)  

## Performance

- All images lazy-loaded (except first visible)
- Minimal JavaScript bundle (~8KB minified)
- CSS Grid and Flexbox for layout
- No external dependencies or frameworks
- Loads in <2 seconds on 3G

## Maintenance

### Adding New Items

1. Edit `items-public.json` and add your item:
```json
{
  "id": "GS-068",
  "title": "Your Item Title",
  "category": "Category Name",
  "subcategory": "Subcategory",
  "condition": "Fair",
  "price": 100.00,
  "images": ["images/GS-068-1.jpg"],
  "description_lines": [
    "Description paragraph 1",
    "Description paragraph 2"
  ]
}
```

2. Add images to `images/` directory
3. Commit and push to GitHub
4. Site updates automatically

### Marking Items as Sold or Pending

The site supports three status values: `Available` (default), `Pending`, and `Sold`.

**To mark an item as sold or pending:**

1. Edit `items-public.json` and add a `status` field:

```json
{
  "id": "GS-004",
  "title": "MerCruiser Sterndrive Outdrive #1",
  "category": "Boating & Marine",
  "status": "Sold",
  ...
}
```

2. Regenerate the static item pages and sitemap:

```bash
python3 generate-static-pages.py
```

3. Commit and push all changes:

```bash
git add .
git commit -m "Mark items as sold/pending"
git push
```

**What happens when items are marked sold:**
- ✅ SOLD badge appears on the item card
- ✅ Card is greyed out and sorted to the end
- ✅ Item can be hidden with "Hide sold" toggle
- ✅ Excluded from bundle discount calculations
- ✅ Static item page shows sold status
- ✅ Sitemap updated with lower priority

**To delete sold items permanently:**
Simply remove them from `items-public.json` and regenerate.

## Support

For issues with:
- **GitHub Pages**: Check [GitHub Pages documentation](https://docs.github.com/en/pages)
- **DNS Setup**: Contact your domain provider
- **FormSubmit**: See [FormSubmit documentation](https://formsubmit.co)

## License

All content © Marco Poloni. Website code may be reused with attribution.
