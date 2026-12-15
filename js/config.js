/*
 * ============================================================
 *  BUSINESS DETAILS: edit this file to update the whole site
 * ============================================================
 *  Every phone number, email, WhatsApp link and address on the
 *  website is filled in from the values below.
 */
window.SITE_CONFIG = {
  brandName: "Drape Shape",               // the export brand: shown in messages and the page title
  businessName: "Sri Angalamman Textiles",  // the company: shown in the footer and on documents
  tagline: "We weave it straight. You give it shape.",

  // Shown on the page (any format you like)
  phoneDisplay: "+91 8610849174",

  // WhatsApp number: digits only, with country code, no "+" or spaces.
  // If left empty, WhatsApp buttons point visitors to the enquiry form instead.
  whatsappNumber: "918610849174",

  // Where enquiries are emailed
  email: "enquiry@drapeshape.com",

  address: "156, East Street, Vettuva Palayam Road, Nasiyanur, Erode, Tamil Nadu 638107, India",

  // Google Maps link for "Get directions" (from your Google Business listing)
  mapsUrl: "https://maps.google.com/?cid=18021749625955896761",
  hours: "Monday to Saturday, 9 am to 7 pm IST",

  // Video and photos of your own looms, used when filled in: a video file plays behind "Woven in Erode", a YouTube link adds a "Watch the looms" button, and photos lead the "From our mill" row.
  // millVideo: a YouTube link (e.g. "https://youtu.be/xxxxxxxxxxx") or a file like "assets/mill/looms.mp4"
  // millPhotos: a list of photo files, e.g. ["assets/mill/loom-1.jpg", "assets/mill/loom-2.jpg"],
  //   or { src, alt } pairs so each photo has its own description.
  millVideo: "",
  millPhotos: [
    { src: "assets/mill/photos/peacock-motif.jpg", alt: "Cream dhoti with a gold kasavu border woven with peacock feathers" },
    { src: "assets/mill/photos/kasavu-weave.jpg", alt: "Close-up of a woven gold and silver kasavu border" },
    { src: "assets/mill/photos/jari-close.jpg", alt: "Close-up of gold jari stripes woven into white cotton" },
    { src: "assets/mill/photos/gold-mesh.jpg", alt: "White dhoti with a gold mesh jari border" },
    { src: "assets/mill/photos/gold-silver-stripe.jpg", alt: "White dhoti with gold and silver striped border" },
    { src: "assets/mill/photos/silver-gold.jpg", alt: "White dhoti with a gold jari band edged in silver" }
  ],

  // Optional registration numbers (shown in the footer only when filled in)
  gstin: "",
  iec: "",

  // Form service that emails website enquiries and price-list requests to you.
  // FormSubmit (free, no account): https://formsubmit.co/ajax/<your address>.
  // The very first submission sends an "Activate form" email to that address;
  // click it once. Empty it ("") and the form opens the visitor's email app instead.
  formEndpoint: "https://formsubmit.co/ajax/enquiry@drapeshape.com",

  // Google Apps Script web app (docs/tools/apps-script): emails each enquiry to you, emails the
  // customer a thank-you with the brochure and product catalogue attached, and keeps a Google Sheet.
  // Paste its Web app URL here ("https://script.google.com/macros/s/.../exec"). If it is empty or fails,
  // the forms use formEndpoint (FormSubmit) instead, so no enquiry is lost.
  enquiryScript: "https://script.google.com/macros/s/AKfycbxuXm6DR1HxE7NhuL6UK1pnD6xpFAF5vQnn-SQrreUB2Aw6wadktFINESTeKZEFw5w/exec",

  // NOT USED at present. Text for a thank-you email to visitors. FormSubmit sends one (_autoresponse)
  // only for forms sent through its own page, and that page answered "500 Server Error" on 15 Dec 2026,
  // so the forms send in the background again and /thank-you/ offers the two PDFs instead.
  autoReply:
    "Thank you for your enquiry to Drape Shape (Sri Angalamman Textiles, Nasiyanur, Erode, India). " +
    "We have received it and will reply with prices and sample details within one working day.\n\n" +
    "Our brochure: https://drapeshape.com/drape-shape-catalogue.pdf\n" +
    "Our product catalogue, with product codes: https://drapeshape.com/drape-shape-product-catalogue.pdf\n\n" +
    "Please quote the product codes (for example DS-D04) when you reply. For a faster answer, WhatsApp us on +91 86108 49174.\n\n" +
    "Drape Shape · Cotton woven to order in Erode, India · https://drapeshape.com",

  // Google Analytics measurement ID ("G-…"). Visitors see a cookie notice, and
  // Analytics loads only for those who tap Accept. Empty it ("") to switch off.
  gaId: "G-LN40DX2S13"
};
