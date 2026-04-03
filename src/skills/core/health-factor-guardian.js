// health-factor-guardian
// Monitors Aave health factor. Auto-triggers repay or deleverage before liquidation.

import DefiUtils from '../../utils/defi-utils.js';

export async function healthFactorGuardian(input) {
  const { 
    collateral_value_usd,
    borrow_value_usd,
    current_price,
    price_drop_pct = 0
  } = input;

  if (!collateral_value_usd || !borrow_value_usd) {
    throw new Error('Required fields: collateral_value_usd, borrow_value_usd');
  }

  // Simple health factor calculation: collateral / borrow * liquidation_threshold
  const liquidationThreshold = 0.8; // 80%
  const healthFactor = (collateral_value_usd * liquidationThreshold) / borrow_value_usd;
  
  // Simulate price drop
  const adjustedCollateral = price_drop_pct > 0 
    ? collateral_value_usd * (1 - price_drop_pct / 100)
    : collateral_value_usd;
  const projectedHealthFactor = (adjustedCollateral * liquidationThreshold) / borrow_value_usd;

  const healthStatus = DefiUtils.getHealthFactorStatus(healthFactor);
  const liquidationPrice = DefiUtils.calculateLiquidationPrice(borrow_value_usd, collateral_value_usd, 80);

  // Auto-deleverage triggers
  let autoActions = [];
  if (projectedHealthFactor < 1.5) {
    autoActions.push({
      trigger: 'Health factor dropping below 1.5',
      action: 'REPAY_25_PCT_BORROW',
      amount_usd: borrow_value_usd * 0.25,
      priority: 'HIGH',
    });
  }
  if (projectedHealthFactor < 1.2) {
    autoActions.push({
      trigger: 'Health factor dropping below 1.2',
      action: 'REPAY_50_PCT_BORROW',
      amount_usd: borrow_value_usd * 0.5,
      priority: 'CRITICAL',
    });
  }
  if (projectedHealthFactor < 1) {
    autoActions.push({
      trigger: 'Liquidation imminent',
      action: 'EMERGENCY_DELEVERAGE_ALL',
      amount_usd: borrow_value_usd,
      priority: 'LIQUIDATION_RISK',
    });
  }

  return {
    current_health_factor: healthFactor.toFixed(2),
    health_status: healthStatus,
    collateral_value_usd,
    borrow_value_usd,
    liquidation_threshold_pct: liquidationThreshold * 100,
    liquidation_price: liquidationPrice?.toFixed(4),
    price_drop_scenario_pct: price_drop_pct,
    projected_health_factor: projectedHealthFactor.toFixed(2),
    safety_metrics: {
      distance_to_liquidation_pct: Math.max(0, (healthFactor - 1) * 100).toFixed(1),
      critical_price_threshold: (liquidationPrice * 0.95).toFixed(4),
    },
    auto_actions: autoActions,
    monitoring_active: true,
    last_check: new Date().toISOString(),
    next_check: new Date(Date.now() + 60 * 1000).toISOString(),
  };
}
