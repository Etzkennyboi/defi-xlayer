// liquidation-risk-simulator
// Simulates 5 price-drop scenarios against Aave position

import DefiUtils from '../../utils/defi-utils.js';

export async function liquidationRiskSimulator(input) {
  const { 
    collateral_value_usd,
    borrow_value_usd,
    collateral_type = 'WETH'
  } = input;

  if (!collateral_value_usd || !borrow_value_usd) {
    throw new Error('Required fields: collateral_value_usd, borrow_value_usd');
  }

  const liquidationThreshold = 0.8; // 80%
  
  // 5 price drop scenarios
  const scenarios = [
    { drop_pct: 5, label: 'Minor pullback' },
    { drop_pct: 10, label: 'Moderate correction' },
    { drop_pct: 20, label: 'Sharp decline' },
    { drop_pct: 30, label: 'Crash' },
    { drop_pct: 50, label: 'Severe crash' },
  ];

  const scenarioResults = scenarios.map(scenario => {
    const adjustedCollateral = collateral_value_usd * (1 - scenario.drop_pct / 100);
    const healthFactor = (adjustedCollateral * liquidationThreshold) / borrow_value_usd;
    const status = DefiUtils.getHealthFactorStatus(healthFactor);
    const liquidated = healthFactor < 1;

    return {
      price_drop_pct: scenario.drop_pct,
      scenario_name: scenario.label,
      adjusted_collateral_usd: adjustedCollateral.toFixed(2),
      health_factor: healthFactor.toFixed(2),
      health_status: status,
      liquidated,
      margin_to_liquidation_pct: Math.max(0, (healthFactor - 1) * 100).toFixed(1),
    };
  });

  const liquidationThresholdPrice = DefiUtils.calculateLiquidationPrice(borrow_value_usd, collateral_value_usd, 80);

  return {
    position: {
      collateral_type,
      collateral_value_usd,
      borrow_value_usd,
      current_ltv_pct: (borrow_value_usd / collateral_value_usd * 100).toFixed(1),
    },
    scenario_analysis: scenarioResults,
    critical_levels: {
      liquidation_threshold_price: liquidationThresholdPrice?.toFixed(4),
      price_drop_to_liquidation_pct: 20,
      max_safe_ltv_pct: 75,
    },
    risk_assessment: {
      worst_case_scenario: '50% price crash',
      worst_case_health_factor: scenarioResults[4].health_factor,
      at_risk_threshold: scenarioResults.some(s => s.health_factor < 1.5),
    },
    recommendations: scenarioResults.some(s => s.liquidated)
      ? ['REDUCE_LEVERAGE_IMMEDIATELY', 'MONITOR_HEALTH_FACTOR']
      : ['CONTINUE_MONITORING', 'SET_ALERT_AT_HF_1.5'],
  };
}
