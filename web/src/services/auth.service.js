import { api } from './api';

export const requestOtp = async (email) => {
  const res = await api.post('/auth/otp-request', { email });
  return res.data;
};

export const verifyOtp = async (email, code) => {
  const res = await api.post('/auth/otp-verify', { email, code });
  return res.data; // token + user
};
