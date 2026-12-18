import axios from 'axios';

export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api/products';

export const formatRupiah = (number) => {
  const num = Number(number) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatNumber = (number) => {
  const num = Number(number) || 0;
  return new Intl.NumberFormat('id-ID').format(num);
};

export const fetchProducts = async () => {
  const response = await axios.get(API_BASE_URL, {
    headers: { Accept: 'application/json' },
    timeout: 5000,
  });
  return response.data;
};
