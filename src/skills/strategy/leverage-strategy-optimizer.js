// leverage-strategy-optimizer
// Calculates safe Aave borrow ratio. Prevents over-leveraging with scenario modeling.

import DefiUtils from '../../utils/defi-utils.js';

export async function leverageStrategyOptimizer(input) {
  const { 
    collateral_usd, 
    risk_appetite = 'moderate',
    scenarios = true
  } = input;

  if (!collateral_usd) {
    throw new Error('Required field: collateral_usd');
  }

  // Safe LTV percentages by risk appetite
  const safeLtvs = {
    conservative: 0.3,
    moderate: 0.6,
    aggressive: 0.75,
  };

  const safeLtv = safeLtvs[risk_appetite] || safeLtvs.moderate;
  const optimalBorrowAmount = collateral_usd * safeLtv;
  const liquidationPrice = DefiUtils.calculateLiquidationPrice(optimalBorrowAmount, collateral_usd, safeLtv * 100);

  // Scenario modeling
  let scenarioResults = [];
  if (scenarios) {
    const ltv_tests = [0.4, 0.6, 0.75];
    scenarioResults = ltv_tests.map(ltv => {
      const borrow = collateral_usd * ltv;
      return {
        ltv_ratio: (ltv * 100).toFixed(0),
        borrow_amount_usd: borrow,
        net_apy_pct: (8 * ltv).toFixed(1), // Simplified
        liquidation_price: DefiUtils.calculateLiquidationPrice(borrow, collateral_usd, ltv * 100),
        risk_level: ltv <= 0.5 ? 'LOW' : ltv <= 0.7 ? 'MEDIUM' : 'HIGH',
      };
    });
  }

  return {
    collateral_usd,
    risk_appetite,
    leverage_optimization: {
      optimal_ltv_ratio: (safeLtv * 100).toFixed(0),
      optimal_borrow_amount_usd: optimalBorrowAmount.toFixed(2),
      net_apy_pct: (8 * safeLtv).toFixed(1),
      healthfactor_at_optimal: (1 / safeLtv / 0.8).toFixed(2),
    },
    safety_metrics: {
      liquidation_price: liquidationPrice?.toFixed(4),
      safety_buffer_pct: ((1 - safeLtv) * 100).toFixed(1),
      recommended_max_ltv: (safeLtv * 100).toFixed(0),
    },
    scenario_analysis: scenarioResults,
    recommendation: `OPTIMAL LTV: ${(safeLtv * 100).toFixed(0)}% for ${risk_appetite} risk`,
  };
}
