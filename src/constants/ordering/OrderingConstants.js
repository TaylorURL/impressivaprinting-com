import { SITE } from '@constants/site/SiteConstants.js';

export const ORDER_STEPS = [
  {
    title: 'Tell Us What You Need',
    body: 'Send the quote form or call. Include the product, how many, and the date you need it.',
  },
  {
    title: 'Get Your Quote',
    body: 'We look over your artwork, answer questions and send a price for the job.',
  },
  {
    title: 'Approve the Artwork',
    body: 'You see a proof with the design, colors, size and placement. Nothing is made until you approve it.',
  },
  {
    title: 'We Make It',
    body: 'Your order is printed, stitched, cut or engraved in our Pasadena shop.',
  },
  {
    title: 'Pick It Up',
    body: `We let you know when it is ready at ${SITE.address}.`,
  },
];

export const FAQS = [
  {
    q: 'Do I need an account to get a quote?',
    a: 'No. Fill in the quote form or call the shop. An account is only for customers who want to follow orders and approve proofs online.',
  },
  {
    q: 'Is there a minimum order?',
    a: 'Direct-to-garment shirts have no minimum. For other products, tell us how many you need and we will quote the method that fits that number.',
  },
  {
    q: 'What artwork files can I send?',
    a: 'PDF, AI, EPS, PSD, SVG, PNG and JPG all work, up to 25 MB each. The original design file gives the sharpest result. If a photo or sketch is all you have, send that.',
  },
  {
    q: 'Can you design it for me?',
    a: 'Yes. We draw shirt art, logos, stickers and signs in the shop. Describe the idea in your quote request and attach any pictures that help.',
  },
  {
    q: 'Will I see it before it is made?',
    a: 'Yes. You approve a proof showing the design, colors, size and placement before production starts. Changes are easy at that stage.',
  },
  {
    q: 'How long does an order take?',
    a: 'It depends on the product, the quantity and how soon the proof is approved. Put the date you need it on the form and we will tell you if we can meet it.',
  },
  {
    q: 'Can I mix sizes and garment colors?',
    a: 'Yes. List the sizes and colors on the quote form, for example 5 M, 10 L, 5 XL in black.',
  },
  {
    q: 'Can I visit the shop?',
    a: `Yes. We are at ${SITE.address}, open Monday to Friday 9 AM to 6 PM and Saturday 10 AM to 2 PM. You can look through hats and shirts in person.`,
  },
];
