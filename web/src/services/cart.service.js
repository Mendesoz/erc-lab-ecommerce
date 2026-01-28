import { api } from './api';

export const checkout = async (items) => {
  return api.post('/checkout', { items });
};
