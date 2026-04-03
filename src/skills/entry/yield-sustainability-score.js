// yield-sustainability-score
// Organic vs incentive-inflated APY check with expiry timeline

export async function yieldSustainabilityScore(input) {
  const { pool, incentive_end_date } = input;

  if (!pool) {
    throw new Error('Required field: pool (e.g., "WETH/USDC")');
  }

  // Mock yield data
  const yieldData = {
    total_apy_pct: 22,
    organic_fee_apy_pct: 8,
    incentive_apy_pct: 14,
  };

  const organicPct = (yieldData.organic_fee_apy_pct / yieldData.total_apy_pct) * 100;
  const incentivePct = (yieldData.incentive_apy_pct / yieldData.total_apy_pct) * 100;

  let rating = 'ORGANIC';
  if (organicPct < 30) rating = 'INFLATED';
  else if (organicPct < 60) rating = 'MIXED';

  const now = new Date();
  const incentiveEnd = incentive_end_date ? new Date(incentive_end_date) : new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
  const daysUntilExpiry = Math.ceil((incentiveEnd - now) / (24 * 60 * 60 * 1000));

  // Post-incentive APY is just organic APY
  const projectedApy = yieldData.organic_fee_apy_pct;

  return {
    pool,
    yield_analysis: {
      total_apy_pct: yieldData.total_apy_pct,
      organic_fee_apy_pct: yieldData.organic_fee_apy_pct,
      incentive_apy_pct: yieldData.incentive_apy_pct,
      organic_pct: organicPct.toFixed(1),
      incentive_pct: incentivePct.toFixed(1),
    },
    sustainability_rating: rating,
    incentive_timeline: {
      expiry_date: incentiveEnd.toISOString(),
      days_remaining: daysUntilExpiry,
    },
    post_incentive_projection: {
      projected_apy_pct: projectedApy,
      apy_cliff_pct: (yieldData.total_apy_pct - projectedApy).toFixed(1),
    },
    sustainability_score: organicPct > 70 ? 90 : organicPct > 50 ? 70 : organicPct > 30 ? 45 : 20,
    recommendation: rating === 'ORGANIC' ? 'SAFE_LONG_TERM' : rating === 'MIXED' ? 'MONITOR_EXPIRY' : 'HIGH_CLIFF_RISK',
  };
}
