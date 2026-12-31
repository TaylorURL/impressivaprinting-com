export const ROUTES = {
  home: '/',
  products: '/products',
  quote: '/quote',
  ordering: '/ordering',
  work: '/work',
  about: '/about',
  contact: '/contact',
  privacy: '/privacy',
  terms: '/terms',
  login: '/login',
  signup: '/signup',
  forgotPassword: '/forgot-password',
  // Also where Supabase's emailed recovery links land.
  resetPassword: '/reset-password',
  // Bookmarks and outside links still arrive here; it redirects into the portal.
  account: '/account',
  portal: '/portal',
  portalOrders: '/portal/orders',
  portalNewOrder: '/portal/orders/new',
  portalProfile: '/portal/profile',
  admin: '/admin',
  adminQuotes: '/admin/quotes',
  adminPortfolio: '/admin/portfolio',
  adminOrders: '/admin/orders',
  adminCustomers: '/admin/customers',
};

export const NAV_ITEMS = [
  { label: 'Home', to: ROUTES.home },
  { label: 'Services', to: ROUTES.products },
  { label: 'Our Work', to: ROUTES.work },
  { label: 'How to Order', to: ROUTES.ordering },
  { label: 'About', to: ROUTES.about },
  { label: 'Contact', to: ROUTES.contact },
];
