import axios from 'axios';

const BASE = 'http://localhost:8000';

export const api = {
  health: () => axios.get(`${BASE}/health`),
  predict: (account) => axios.post(`${BASE}/predict`, account),
  results: () => axios.get(`${BASE}/results`),
  examples: () => axios.get(`${BASE}/examples`),
};
