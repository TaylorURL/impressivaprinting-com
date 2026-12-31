import { SERVICES } from '@constants/services/ServiceConstants.js';

export const serviceById = (id) => SERVICES.find((service) => service.id === id) || null;

export const serviceName = (id) => serviceById(id)?.name || 'Not sure yet';

export const serviceImage = (id) => `/services/${id}`;
