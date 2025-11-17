// utils/getRate.js

export function getRate(from, to, adminRates) {
  return adminRates.find(
    (r) =>
      r.currency_from.toUpperCase() === from.toUpperCase() &&
      r.currency_to.toUpperCase() === to.toUpperCase()
  );
}