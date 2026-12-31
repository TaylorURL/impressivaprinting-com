import { ROUTES } from '@constants/routes/RouteConstants.js';

export const servicePath = (id) => `${ROUTES.products}/${id}`;

export const quotePath = (id) => (id ? `${ROUTES.quote}?service=${id}` : ROUTES.quote);

export const portalOrderPath = (id) => `${ROUTES.portalOrders}/${id}`;

export const adminOrderPath = (id) => `${ROUTES.adminOrders}/${id}`;

export const adminCustomerPath = (id) => `${ROUTES.adminCustomers}/${id}`;
