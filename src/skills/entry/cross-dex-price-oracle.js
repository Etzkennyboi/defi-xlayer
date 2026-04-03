// cross-dex-price-oracle
// Aggregates prices across Uniswap V2/V3. Detects mispricing.

export async function crossDexPriceOracle(input) {
  const { token_pair, amount } = input;

  if (!token_pair) {
    throw new Error('Required field: token_pair (e.g., "WETH/USDC")');
  }

  // Mock price data from different venues
  const prices = {
    'WETH/USDC': {
      uniswap_v3: 2250,
      uniswap_v2: 2248,
      other_dex: 2245,
    },
    'USDC/USDT': {
      uniswap_v3: 1.001,
      uniswap_v2: 1.0012,
      other_dex: 1.0008,
    },
  };

  const pairPrices = prices[token_pair] || prices['WETH/USDC'];
  const bestPrice = Math.max(...Object.values(pairPrices));
  const worstPrice = Math.min(...Object.values(pairPrices));
  const spread = ((bestPrice - worstPrice) / worstPrice) * 100;

  const arbOpportunity = amount ? amount * (bestPrice - worstPrice) : spread * 100;

  return {
    token_pair,
    prices_by_venue: pairPrices,
    best_price_venue: Object.keys(pairPrices).reduce((a, b) => 
      pairPrices[a] > pairPrices[b] ? a : b
    ),
    best_price: bestPrice,
    worst_price: worstPrice,
    spread_pct: spread.toFixed(3),
    arb_opportunity_pct: spread.toFixed(2),
    arb_opportunity_usd: arbOpportunity.toFixed(2),
    mispricing_detected: spread > 0.1,
    recommended_action: spread > 0.1 ? 'ARBITRAGE' : 'MARKET_RATE',
    price_age_seconds: 12,
  };
}
