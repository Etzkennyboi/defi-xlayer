// cross-protocol-allocator
// Decides LP vs lending vs idle. Dynamically allocates capital based on market conditions.

export async function crossProtocolAllocator(input) {
  const { capital_usd, market_conditions, risk_tolerance } = input;

  if (!capital_usd) {
    throw new Error('Required field: capital_usd (number)');
  }

  const conditions = market_conditions?.toLowerCase() || 'neutral';
  const riskTol = risk_tolerance?.toLowerCase() || 'moderate';

  let allocations = {};
  let reasoning = '';

  // Market-based allocation logic
  if (conditions.includes('bull') || conditions.includes('high vol')) {
    if (riskTol.includes('high')) {
      allocations = { uniswap_lp_pct: 75, aave_pct: 20, idle_pct: 5 };
      reasoning = 'Bull market with high volatility = aggressive LP positioning';
    } else {
      allocations = { uniswap_lp_pct: 50, aave_pct: 40, idle_pct: 10 };
      reasoning = 'Bull market, cautious approach = balanced allocation';
    }
  } else if (conditions.includes('bear') || conditions.includes('down')) {
    allocations = { uniswap_lp_pct: 20, aave_pct: 70, idle_pct: 10 };
    reasoning = 'Bear market = reduce LP exposure, increase stable lending';
  } else {
    allocations = { uniswap_lp_pct: 60, aave_pct: 30, idle_pct: 10 };
    reasoning = 'Neutral market conditions = balanced core allocation';
  }

  const allocated_uniswap = (capital_usd * allocations.uniswap_lp_pct) / 100;
  const allocated_aave = (capital_usd * allocations.aave_pct) / 100;
  const allocated_idle = (capital_usd * allocations.idle_pct) / 100;

  return {
    capital_usd,
    market_conditions: conditions,
    risk_tolerance: riskTol,
    allocations,
    allocated_amounts: {
      uniswap_lp_usd: allocated_uniswap,
      aave_usd: allocated_aave,
      idle_usd: allocated_idle,
    },
    reasoning,
    rebalance_trigger: 'Price moves >10% or APY changes >50bps',
    next_review: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };
}
