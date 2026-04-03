// xlayer-capital-intent-engine ⭐
// Natural language intent → complete cross-protocol strategy
// Main differentiator: NL input → full DeFi strategy output

import DefiUtils from '../../utils/defi-utils.js';

export async function capitalIntentEngine(input) {
  const { intent, capital_usd } = input;

  if (!intent || !capital_usd) {
    throw new Error('Required fields: intent (string), capital_usd (number)');
  }

  // NL intent parsing
  const intentLower = intent.toLowerCase();
  
  let strategy = 'balanced_lp_with_lending'; // default
  let allocations = {
    uniswap_lp_pct: 60,
    aave_lending_pct: 30,
    idle_pct: 10,
  };
  let riskScore = 28;
  let reasoning = 'Balanced strategy for moderate risk appetite';

  // Parse different intents
  if (intentLower.includes('maximize yield') || intentLower.includes('high yield')) {
    strategy = 'aggressive_lp_with_leverage';
    allocations = { uniswap_lp_pct: 70, aave_lending_pct: 25, idle_pct: 5 };
    riskScore = 65;
    reasoning = 'Aggressive LP with leverage farming. High yield but elevated liquidation risk.';
  } else if (intentLower.includes('low risk') || intentLower.includes('conservative')) {
    strategy = 'lending_only_stablecoin';
    allocations = { uniswap_lp_pct: 10, aave_lending_pct: 85, idle_pct: 5 };
    riskScore = 18;
    reasoning = 'Conservative stablecoin lending. Minimal volatility, steady returns.';
  } else if (intentLower.includes('etl') || intentLower.includes('liquidation')) {
    strategy = 'liquidation_trigger_trap';
    allocations = { uniswap_lp_pct: 40, aave_lending_pct: 50, idle_pct: 10 };
    riskScore = 42;
    reasoning = 'Position designed to capture liquidations. Requires active monitoring.';
  } else if (intentLower.includes('stable') || intentLower.includes('balanced')) {
    strategy = 'balanced_lp_with_lending';
    allocations = { uniswap_lp_pct: 60, aave_lending_pct: 30, idle_pct: 10 };
    riskScore = 28;
    reasoning = 'Balanced strategy across LP and lending for steady growth.';
  }

  // Calculate estimated APY
  const lpApy = allocations.uniswap_lp_pct * 0.35; // Example: 35% LP APY
  const lendingApy = allocations.aave_lending_pct * 0.08; // Example: 8% lending APY
  const estimatedNetApy = (lpApy + lendingApy).toFixed(1);

  return {
    intent,
    capital_usd,
    strategy,
    allocations,
    estimated_net_apy_pct: estimatedNetApy,
    composite_risk_score: riskScore,
    steps: [
      allocations.aave_lending_pct > 0 ? 'deposit USDC to Aave lending pool' : null,
      allocations.uniswap_lp_pct > 0 && allocations.aave_lending_pct > 0 ? 'borrow WETH at 40% LTV for leverage' : null,
      allocations.uniswap_lp_pct > 0 ? 'add capital to WETH/USDC LP with optimal range' : null,
      'enable health monitor for auto-deleverage triggers',
    ].filter(Boolean),
    reasoning,
    confidence: 'HIGH',
    execution_ready: true,
    timestamp: new Date().toISOString(),
  };
}
