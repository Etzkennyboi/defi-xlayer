// uniswap-x402-paywall v2
// Dynamic API pricing via HTTP 402. Price tier adjusts with market volatility.

import DefiUtils from '../../utils/defi-utils.js';

export async function uniswapX402Paywall(input) {
  const { 
    skill_id,
    volatility_index = 50,
    user_tier = 'STANDARD'
  } = input;

  if (!skill_id) {
    throw new Error('Required field: skill_id');
  }

  // Base prices by skill tier
  const basePriceMap = {
    'xlayer-capital-intent-engine': 100, // Most expensive - main differentiator
    'unified-risk-engine': 50,
    'atomic-strategy-executor': 75,
    'default': 25,
  };

  const basePrice = basePriceMap[skill_id] || basePriceMap.default;

  // Volatility multiplier (0.5x to 2x)
  const volatilityMultiplier = volatility_index > 70 ? 1.8 :
                               volatility_index > 50 ? 1.2 :
                               volatility_index > 30 ? 0.9 : 0.5;

  // Determine volatility tier
  let volatilityTier = 'STANDARD';
  if (volatilityMultiplier > 1.5) volatilityTier = 'SURGE';
  else if (volatilityMultiplier < 0.7) volatilityTier = 'DISCOUNT';

  // User tier discounts
  const tierDiscounts = {
    FREE: 0.1,
    BASIC: 0.85,
    PRO: 0.7,
    ELITE: 0.5,
  };

  const tierDiscount = tierDiscounts[user_tier] || tierDiscounts.STANDARD;
  const finalPrice = basePrice * volatilityMultiplier * tierDiscount;

  // X402 payment response
  const payment402 = {
    'www-authenticate': `Bearer realm="DeFi Strategist Pro", payment=${finalPrice}`,
    'x-price-tier': volatilityTier,
    'x-availability-after': 'payment-received',
  };

  return {
    skill_id,
    pricing: {
      base_price_usdc: basePrice,
      volatility_index,
      volatility_multiplier: volatilityMultiplier.toFixed(2),
      volatility_tier: volatilityTier,
      user_tier,
      tier_discount_pct: ((1 - tierDiscount) * 100).toFixed(0),
      final_price_usdc: finalPrice.toFixed(2),
    },
    payment_protocol: {
      method: 'http-402',
      headers: payment402,
      currency: 'USDC',
      chain: 'X_LAYER_MAINNET',
      settlement_address: '0x402PaymentReceiver',
    },
    tiers_available: [
      { name: 'FREE', calls_per_day: 100, price_usdc: 0 },
      { name: 'BASIC', calls_per_day: 1000, price_usdc: finalPrice * 10 },
      { name: 'PRO', calls_per_day: 10000, price_usdc: finalPrice * 45 },
      { name: 'ELITE', calls_per_day: 'unlimited', price_usdc: finalPrice * 200 },
    ],
    tax_effect: {
      price_will_surge_if_vol_exceeds: 70,
      price_will_discount_if_vol_below: 30,
    },
  };
}
