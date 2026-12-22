# Drape Shape: website

The export website for **Drape Shape**, the export brand of Sri Angalamman Textiles (Nasiyanur, Erode): a powerloom mill that weaves unstitched cotton dhotis, Kerala kasavu mundus, kasavu sarees and more.

It's a plain HTML/CSS/JS site, so there's nothing to install or build. It can be hosted for free on GitHub Pages, Netlify or Cloudflare Pages.

```
index.html          the page
css/styles.css      the look every page shares: colours, letters, header, buttons, footer
css/home.css        the home page sections
css/pages.css       the page layouts of every other page (ranges, markets, buyers, shop, designs)
js/config.js        ← YOUR CONTACT DETAILS (edit this first)
js/products.js      ← YOUR PRODUCT CATALOGUE
js/main.js          shelves, quick view, enquiry list, side panels, forms
js/motion.js        not used now (it moved the old running line)
js/loom.js          shows your own loom video and photos once you add them
assets/logo/        the official logo files (header, footer, search engines)
assets/icons/       browser tab and phone home-screen icons
assets/             brand photos, product photos, mill photos
site.webmanifest    names the phone home-screen icons
robots.txt, sitemap.xml
```

## 1. Add your contact details (required before going live)

Open `js/config.js` and replace the placeholders:

| Field | What to put |
|---|---|
| `phoneDisplay` | Your phone as you want it shown, e.g. `+91 98xxx xxxxx` |
| `whatsappNumber` | Digits only with country code, e.g. `9198xxxxxxxx`. This turns on every WhatsApp button. |
| `email` | The inbox where enquiries should arrive |
| `address` | Full mill address |
| `gstin`, `iec` | Optional; shown in the footer when filled in |
| `formEndpoint` | Optional; see step 4 |

Every phone, email and WhatsApp link on the site reads from this one file.

## 2. Check the trade terms

These are sensible defaults. Change them in `index.html` so they match how you actually work. They appear in three places: the "For buyers" panel (search for "Minimum order"), the quick view of each product (`js/main.js`, "500 pieces a design") and the running line at the top:
- MOQ: 500 pcs per design
- Lead time: 15–30 days
- Payment: T/T or L/C
- Ports: Chennai, Tuticorin, Cochin

## 3. Replace the sample photos with your own (most important for overseas buyers)

Most pictures on the site were generated with AI image tools to show the kind of goods you make. The borders under "Fresh from the loom" are photos of your own cloth, placed on AI models. The home page says so in a note under the three facts. Keep that note until the pictures are your own: buyers who order from a photo expect to receive what it shows.

| Where on the page | File(s) | Best shape |
|---|---|---|
| Picture at the top | `assets/home/hero.jpg`, `assets/home/hero-small.jpg` (same picture, smaller) | 4:3, 1800×1344 |
| Shop by collection | `assets/home/wedding.jpg`, `festive.jpg`, `kasavu.jpg`, `everyday.jpg` | upright 3:4, 800×1071 |
| Fresh from the loom | `assets/home/design-24.jpg` (large), `design-32`, `27`, `29`, `02` | upright; the borders are photos of real cloth |
| Kasavu banner | `assets/home/kasavu-banner.jpg`, `kasavu-banner-phone.jpg` | wide 16:9 with the person on the right; phone square |
| The classics, first four dhotis | `assets/home/*-worn.jpg`, set with `worn` in `js/products.js` | upright 3:4 |
| Other product cards and the quick view | `assets/products/*.jpg` (16 files) | upright 3:4, about 900×1200 |
| Our mill | `assets/home/loom.jpg` (AI picture of a handloom, labelled so) | 4:3; a real photo of your powerlooms is better |
| All range, market, buyer and shop pages | `assets/pages/*.jpg` (made by `docs/tools/page_pictures.py`), each with a small `-s.jpg` | see `LOOK` in `docs/tools/build_pages.py` |
| Border designs, folded | `assets/designs/NN-stone*.jpg` (made by `docs/product-photos/stone.py`) | square; our real cloth on a computer-made stone table |

Save your photo over the file of the same name and the site picks it up. Keep files under about 300 KB. Lay cloth on a plain, light surface near a window.

A colour option can have its own photo, e.g. `{ name: "Gold kasavu", c: "gold", image: "assets/products/kasavu-mundu-gold.jpg" }` in `js/products.js`. To add a product, copy any block in `js/products.js` and change its text. Categories: `kerala`, `classic`, `jari`, `colour`, `readywear`, `sets`. A product tagged `"New design"` gets a badge on its card.

### Video and photos of your own looms

Put a video file (e.g. `assets/mill/looms.mp4`) in `millVideo` in `js/config.js` and it plays, muted, behind "Woven in Erode. Worn everywhere." A YouTube link adds a "Watch the looms" button there instead. Photos listed in `millPhotos` take the first places in the "From our mill" row.

## 4. Receive enquiries straight in your inbox (optional, recommended)

Without this, the form opens the buyer's own email app with the enquiry already filled in. That works, but some buyers never press send.

For direct delivery, create a free form at https://formspree.io and paste its URL (e.g. `https://formspree.io/f/abcdwxyz`) into `formEndpoint` in `js/config.js`.

## 5. Online

The site is live at **https://drapeshape.com/** (www.drapeshape.com goes to the same place). It is hosted free on GitHub Pages from the repository `parthiban-sivakumar/drape-shape`; every push to `main` updates it within a minute or two. The `CNAME` file holds the domain: don't delete it.

The domain is registered at Namecheap. Its DNS (Namecheap → Domain List → drapeshape.com → Advanced DNS) has:
- four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (GitHub Pages' published addresses)
- one `CNAME` record: `www` → `parthiban-sivakumar.github.io.`
- one `TXT` record for `@`: `google-site-verification=...` (keeps Google Search Console verified)
- Namecheap email forwarding (mail settings), left as it was

**Email:** the site shows **enquiry@drapeshape.com** (set in `js/config.js`). Namecheap forwards enquiry@, sales@ and info@drapeshape.com to the owner's Outlook inbox (Namecheap → Domain List → drapeshape.com → Redirect Email). Forwarding only receives: replies go out from the Outlook address unless Outlook is set up to send as the drapeshape.com address. **Website forms:** the enquiry form and the footer price-list form send straight to enquiry@drapeshape.com through FormSubmit (free, no account; `formEndpoint` in `js/config.js`). FormSubmit activates once: its first submission sends an "Activate form" email, and the link in it must be clicked. Until then, or if FormSubmit is down, the form falls back to opening the visitor's email app. If `email` is ever emptied or set to an @example.com placeholder and `formEndpoint` is empty, the site hides email links and sends enquiries by WhatsApp instead.

## 6. Getting found by buyers worldwide

**What the site already tells search engines** (all in the `<head>` of `index.html`):
- **Title and description:** what Google shows in results. The title leads with what buyers search ("Cotton dhoti and kasavu mundu manufacturer, Erode"), then the brand.
- **Share preview:** `assets/brand/share.jpg` (1200 x 630) is the picture shown when the link is shared on WhatsApp, LinkedIn, Facebook or X.
- **Structured data** (the `application/ld+json` block): the business name, legal name, address, phone, email, hours and logo, the site name "Drape Shape", and the "Questions" from the buyers panel. If you change those questions, change them in both places.
- **Main heading:** "Woven in Erode, India" sits above the tagline as part of the page's one H1.
- **`sitemap.xml`:** the page plus every product and mill photo, so they can appear in Google Images. Update `<lastmod>` when you change the site.

Check them after any change with Google's Rich Results Test (search.google.com/test/rich-results) and a share-preview checker such as opengraph.xyz.

A website works best when buyers are sent to it:

- **Google Search Console:** set up on 9 Dec 2026. drapeshape.com is a verified domain property in the owner's Google account, and `https://drapeshape.com/sitemap.xml` is submitted. Verification relies on the `google-site-verification=...` TXT record at Namecheap: don't delete it. Check Search Console → Pages and Performance every few weeks; to add a business Google account later, use Settings → Users and permissions.
- **Google Business Profile:** your listing ("Sri Angalamman Textiles, Textile exporter", 156 East Street, Vettuva Palayam Rd) has **no phone number or website yet**. Claim it with "Own this business?", then add your phone and this website's address. Buyers who search your name will land straight on the site.
- **B2B marketplaces:** IndiaMART, TradeIndia, ExportersIndia, Fibre2Fashion and Alibaba. Link each profile back to this site.
- **WhatsApp Business:** set up a product catalogue and put the website link in your profile.
- **Instagram and Facebook:** post loom videos, kasavu close-ups and festival collections (Onam, Pongal, Diwali), each with a link to the site.
- **Export registrations:** an IEC code, plus RCMC membership with PDEXCIL (the Powerloom Development & Export Promotion Council), give access to buyer-seller meets and trade fairs.
- **Plan for festival seasons:** Onam (Aug–Sep), Diwali, Pongal and wedding seasons drive diaspora demand. Update the site and contact buyers 2–3 months ahead.

## Design

The home page follows a Google Stitch layout the owner chose on 21 Dec 2026: announcement line, header with the name in the centre, framed picture beside a narrow column of words, four collection cards, Fresh from the loom, kasavu banner, The classics, our mill on taupe, three facts, dark footer. Customer words are left out until real ones arrive. Every other page shares its colours, letters, header and buttons.

Everything you see follows the Drape Shape design system ("The idea"):
- The name is always lowercase, "drape shape", in Newsreader 500, and its full stop is the turmeric dab. The site shows it from the logo files in `assets/logo/`, so never retype it as text. Never set it in capitals, never recolour the dab, never replace it with a circle.
- Colours, every page: ivory `#F5F0E8`, espresso `#33251F` for words and the footer, champagne `#B69A72` for the main button and fine lines (never words on ivory: too pale), taupe `#D9CBB9` for one quiet section a page, turmeric `#E39B12` only for the dab in the logo, secondary text `#6D5B53`. They are set once, at the top of `css/styles.css`.
- Type: Crimson Pro for headlines, light; Commissioner for everything else. Sentence case; small labels, menus and buttons in capitals. Square buttons.

Logo files on the site:
- `assets/logo/drape-shape-one-line.svg`: header and menu.
- `assets/logo/drape-shape-stacked-reversed.svg`: the dark footer.
- `assets/logo/drape-shape-stacked.svg` and `drape-shape-logo.png` (1200 px): for search engines, email signatures and anything else on a light background.
- `assets/icons/`: the browser tab icon (`favicon.svg`, `favicon.ico`) and phone home-screen icons. Each is the dab on an ink square.

The letters in these files are already shapes, so they look the same whether or not the web font loads. The full pack for printers (PDF, 6000 px PNG, every version, with a guide) is in `brand-book/logo/`. That folder stays on this computer and is not published.

Before registering the name, run a trademark search for "Drape Shape" in India and in your main export markets.

## Preview locally

```bash
python3 -m http.server 5510
```
Then open http://localhost:5510
