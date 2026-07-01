// API configuration that works for both local and production environments
export const getApiUrl = () => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }

  // In production (static export), use relative path which CloudFront will route to API Gateway
  // In development, use localhost:8000
  if (typeof window !== 'undefined') {
    // Client-side: check if we're on localhost
    if (['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) {
      return 'http://localhost:8000';
    } else {
      // Production: use relative path (CloudFront handles routing /api/* to API Gateway)
      return '';
    }
  }
  // Server-side during build
  return '';
};

export const API_URL = getApiUrl();
