function normalizeBaseUrl(value: string | undefined, fallback: string): string {
  return (value?.trim() || fallback).replace(/\/+$/, '');
}

export const EXPRESS_API_URL = normalizeBaseUrl(
  import.meta.env.VITE_EXPRESS_API_URL,
  'http://127.0.0.1:3000'
);

export const FLASK_API_URL = normalizeBaseUrl(
  import.meta.env.VITE_FLASK_API_URL,
  'http://127.0.0.1:5000'
);

export function expressApiUrl(path: string): string {
  return `${EXPRESS_API_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
