import btcIcon from '../assets/svg/btc.svg';
import ngnIcon from '../assets/svg/ngn.svg';
import ugxIcon from '../assets/svg/ugx.svg';
import usdIcon from '../assets/svg/usd.svg';
import xafIcon from '../assets/svg/xaf.svg';
import usdcIcon from '../assets/svg/usdc.svg';

const ICON_MAP = {
  BTC: btcIcon,
  USDT: btcIcon,
  NGN: ngnIcon,
  UGX: ugxIcon,
  USD: usdIcon,
  XAF: xafIcon,
  USDC: usdcIcon,
};

export const getCurrencyIcon = (currencyCode) => {
  if (!currencyCode) return null;
  return ICON_MAP[currencyCode.trim().toUpperCase()] || null;
};

export const currencyIcons = ICON_MAP;

export default ICON_MAP;
