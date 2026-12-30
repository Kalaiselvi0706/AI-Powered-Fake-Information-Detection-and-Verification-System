function normalizeBaseUrl(value: string | undefined, fallback: string): string {
  return (value?.trim() || fallback).replace(/\/+$/, '');
}

const localExpressApiUrl = 'http://127.0.0.1:3000';
const productionExpressApiUrl = 'https://truthlens-express.onrender.com';
const localFlaskApiUrl = 'http://127.0.0.1:5001';
const productionFlaskApiUrl =
  'https://ai-powered-fake-information-detection.onrender.com';

export const EXPRESS_API_URL = normalizeBaseUrl(
  import.meta.env.VITE_EXPRESS_API_URL,
  import.meta.env.PROD ? productionExpressApiUrl : localExpressApiUrl
);

export const FLASK_API_URL = normalizeBaseUrl(
  import.meta.env.VITE_FLASK_API_URL,
  import.meta.env.PROD ? productionFlaskApiUrl : localFlaskApiUrl
);

export function expressApiUrl(path: string): string {
  return `${EXPRESS_API_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
