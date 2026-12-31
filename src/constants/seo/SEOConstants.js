import { ROUTES } from '@constants/routes/RouteConstants.js';
import { servicePath } from '@utils/routes/RouteUtility.js';
import { SERVICES } from '@constants/services/ServiceConstants.js';

// Must be absolute: crawlers drop a relative og:image.
export const ORIGIN = 'https://impressivaprinting.com';
export const OG_IMAGE = `${ORIGIN}/og-card.png`;
export const TWITTER_CARD = 'summary_large_image';

// Titles run 30-60 characters and descriptions 120-160, which is what a result
// row renders before it truncates. No two routes share either.
export const PAGE_META = {
  [ROUTES.home]: {
    title: 'Screen Printing & Embroidery in Pasadena, TX | Impressiva',
    description:
      'Family-owned print shop in Pasadena, TX. Custom screen printing, embroidery, hats, uniforms, signs, stickers and wraps for Houston. Free quotes.',
    breadcrumb: null,
  },
  [ROUTES.products]: {
    title: 'Printing & Embroidery Services | Impressiva Printing',
    description:
      'Screen printing, embroidery, hats, uniforms, vehicle graphics, stickers, banners, window graphics, cups and business cards made in Pasadena, TX.',
    breadcrumb: 'Services',
  },
  [ROUTES.quote]: {
    title: 'Get a Free Printing Quote | Impressiva Printing',
    description:
      'Request a free quote for shirts, embroidery, hats, signs, stickers or wraps. Upload your artwork, pick quantity and sizes. No account needed.',
    breadcrumb: 'Get a Quote',
  },
  [ROUTES.ordering]: {
    title: 'How to Order & Common Questions | Impressiva Printing',
    description:
      'How ordering works at our Pasadena, TX print shop: quotes, artwork files, proof approval, production and pickup, with answers to common questions.',
    breadcrumb: 'How to Order',
  },
  [ROUTES.work]: {
    title: 'Finished Shirts, Hats & Signs | Impressiva Printing',
    description:
      'Photos of finished shirts, embroidered hats, window graphics, signs, stickers and engraved cups made in our Pasadena, TX print shop.',
    breadcrumb: 'Our Work',
  },
  [ROUTES.about]: {
    title: 'Family-Owned Pasadena Print Shop | Impressiva Printing',
    description:
      'Meet Impressiva Printing, a family-owned, woman-owned print and embroidery shop on South Houston Road in Pasadena, TX. See the shop and equipment.',
    breadcrumb: 'About',
  },
  [ROUTES.contact]: {
    title: 'Contact & Directions | Impressiva Printing Pasadena',
    description:
      'Call (832) 731-9865 or visit Impressiva Printing at 1705 S Houston Rd, Pasadena, TX 77502. Map, shop hours, email and free quote requests.',
    breadcrumb: 'Contact',
  },
  [ROUTES.privacy]: {
    title: 'Privacy Notice | Impressiva Printing',
    description:
      'What Impressiva Printing stores about an account, an order and the artwork behind it, why each item is kept, and how to have any of it removed.',
    breadcrumb: 'Privacy',
  },
  [ROUTES.terms]: {
    title: 'Terms of Service | Impressiva Printing',
    description:
      'The terms behind a print order at Impressiva Printing: quotes, artwork rights, proofs, color, timing, payment, cancellation and reprints.',
    breadcrumb: 'Terms',
  },
  [ROUTES.login]: {
    title: 'Log In to Your Account | Impressiva Printing',
    description:
      'Sign in to the Impressiva Printing client portal to upload artwork, approve a proof, and follow an order from prepress through to collection.',
    breadcrumb: 'Log In',
    noindex: true,
  },
  [ROUTES.signup]: {
    title: 'Create an Account | Impressiva Printing',
    description:
      'Open an Impressiva Printing account to place print orders, send artwork to the shop, approve proofs, and keep every past job in one place.',
    breadcrumb: 'Create Account',
    noindex: true,
  },
  [ROUTES.forgotPassword]: {
    title: 'Reset Your Password | Impressiva Printing',
    description:
      'Send a reset link to the email on an Impressiva Printing account and choose a new password to get back into the client portal.',
    breadcrumb: 'Reset Password',
    noindex: true,
  },
  [ROUTES.resetPassword]: {
    title: 'Choose a New Password | Impressiva Printing',
    description:
      'Set a new password on an Impressiva Printing account after opening the emailed recovery link, then sign back in to the client portal.',
    breadcrumb: 'New Password',
    noindex: true,
  },
  ...Object.fromEntries(
    SERVICES.map((service) => [
      servicePath(service.id),
      {
        title: service.seoTitle,
        description: service.seoDescription,
        breadcrumb: service.name,
        service: service.name,
      },
    ]),
  ),
};

export const NOT_FOUND_META = {
  title: 'Page Not Found | Impressiva Printing',
  description:
    'That address does not match a page on the Impressiva Printing site. Head back to the services, the portfolio, or the shop contact details.',
  noindex: true,
};

// Anything behind a sign-in: one title, never indexed, no share card worth
// generating for a page nobody outside the account can open.
export const PRIVATE_META = {
  title: 'Client Portal | Impressiva Printing',
  description:
    'Order status, artwork, proofs and account details for Impressiva Printing customers. Reachable only after signing in to the client portal.',
  noindex: true,
};
