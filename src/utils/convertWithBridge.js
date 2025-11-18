// utils/convertWithBridge.js

import { getRate } from "./getRate";
import { findBridgeCurrency } from "./findBridgeCurrency";

export function convertWithBridge({ amount, from, to, adminRates, availablePairs }) {
  const bridge = findBridgeCurrency(from, to, availablePairs);

  // ---------------------------------------------------
  // CASE 1: DIRECT RATE
  // ---------------------------------------------------
  if (!bridge) {
    const rateObj = getRate(from, to, adminRates);
    if (!rateObj) return null;

    const rate = Number(rateObj.rate);
    // If the admin rate for this pair is marked as a reversal, the stored
    // value is the inverse of how we should compute the final received
    // amount — divide instead of multiply.
    const isReversal = Boolean(rateObj?.is_reversal);
    const finalAmount = isReversal ? Number(amount) / rate : Number(amount) * rate;

    return {
      finalAmount,
      bridge: null,
      path: [from, to],
      rateUsed: rate
    };
  }

  // ---------------------------------------------------
  // CASE 2: BRIDGE RATE (2-STEP)
  // ---------------------------------------------------
  const rate1 = getRate(from, bridge, adminRates);
  const rate2 = getRate(bridge, to, adminRates);

  if (!rate1 || !rate2) return null;

  const r1 = Number(rate1.rate);
  const r2 = Number(rate2.rate);

  // Respect 'is_reversal' flag per-rate when bridging.
  const isReversal1 = Boolean(rate1?.is_reversal);
  const isReversal2 = Boolean(rate2?.is_reversal);

  // Step 1: from → bridge
  const step1 = isReversal1 ? Number(amount) / r1 : Number(amount) * r1;

  // Step 2: bridge → target
  const finalAmount = isReversal2 ? step1 / r2 : step1 * r2;

  return {
    finalAmount,
    bridge,
    path: [from, bridge, to],
    rateUsed: { step1: r1, step2: r2 }
  };
}