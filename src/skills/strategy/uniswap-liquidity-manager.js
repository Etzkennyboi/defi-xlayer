// uniswap-liquidity-manager v2
// LP range optimization for tight/balanced/wide strategies. Rebalance trigger logic.

export async function uniswapLiquidityManager(input) {
  const { current_price, capital_usd, strategy_mode = 'balanced' } = input;

  if (!current_price || !capital_usd) {
    throw new Error('Required fields: current_price, capital_usd');
  }

  // Strategy modes with different price ranges
  const strategies = {
    tight: {
      range_width_pct: 5,
      target_utilization_pct: 70,
      daily_fee_estimate_pct: 0.4,
      rebalance_trigger_pct: 3,
    },
    balanced: {
      range_width_pct: 20,
      target_utilization_pct: 50,
      daily_fee_estimate_pct: 0.15,
      rebalance_trigger_pct: 10,
    },
    wide: {
      range_width_pct: 50,
      target_utilization_pct: 25,
      daily_fee_estimate_pct: 0.05,
      rebalance_trigger_pct: 20,
    },
  };

  const selected = strategies[strategy_mode] || strategies.balanced;
  const lowerPrice = current_price * (1 - selected.range_width_pct / 100 / 2);
  const upperPrice = current_price * (1 + selected.range_width_pct / 100 / 2);
  const dailyFeeUsd = (capital_usd * selected.daily_fee_estimate_pct) / 100;
  const annualFeeUsd = dailyFeeUsd * 365;

  return {
    strategy: strategy_mode,
    current_price,
    capital_usd,
    price_range: {
      lower_price: lowerPrice.toFixed(2),
      upper_price: upperPrice.toFixed(2),
      width_pct: selected.range_width_pct,
    },
    fee_metrics: {
      daily_fee_estimate_usd: dailyFeeUsd.toFixed(2),
      annual_fee_estimate_usd: annualFeeUsd.toFixed(2),
      utilization_pct: selected.target_utilization_pct,
    },
    rebalance_logic: {
      trigger_price_move_pct: selected.rebalance_trigger_pct,
      trigger_price_lower: (current_price * (1 - selected.rebalance_trigger_pct / 100)).toFixed(2),
      trigger_price_upper: (current_price * (1 + selected.rebalance_trigger_pct / 100)).toFixed(2),
      rebalance_frequency: 'As needed',
    },
    fee_tier: '0.3%',
    position_ready: true,
  };
}
