const CF_TEST_KEY = '1x00000000000000000000AA';

const prodKey = import.meta.env?.VITE_TURNSTILE_SITE_KEY_PROD || '0x4AAAAAACC2qr1ledE-uCc9eh2EqzH310A';
const previewKey = import.meta.env?.VITE_TURNSTILE_SITE_KEY_PREVIEW || prodKey;
const devKey = import.meta.env?.VITE_TURNSTILE_SITE_KEY_DEV || CF_TEST_KEY;

const isLocalHost = (hostname) => {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname?.endsWith('.local')
  );
};

export const getTurnstileSiteKey = () => {
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

  if (isLocalHost(hostname)) {
    return devKey;
  }

  if (hostname && (hostname.includes('vercel.app') || hostname.includes('preview'))) {
    return previewKey;
  }

  return prodKey;
};

export default getTurnstileSiteKey;
