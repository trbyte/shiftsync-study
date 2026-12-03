import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Validation errors (400) carry a message meant for the user; anything else stays generic.
export function describeError(err) {
  if (err.response && err.response.status === 400 && err.response.data && err.response.data.error) {
    return err.response.data.error;
  }
  return 'Something went wrong. Please try again.';
}

export default api;
