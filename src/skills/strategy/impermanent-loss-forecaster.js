// impermanent-loss-forecaster
// IL under 6 price multiplier scenarios. Shows fee breakeven per scenario.

import DefiUtils from '../../utils/defi-utils.js';

export async function impermanentLossForecaster(input) {
  const { entry_price, capital_usd, fee_tier_bps = 30 } = input;

  if (!entry_price || !capital_usd) {
    throw new Error('Required fields: entry_price, capital_usd');
  }

  // 6 price multiplier scenarios
  const priceMultipliers = [0.5, 0.8, 1.0, 1.2, 1.5, 2.0];
  
  const scenarios = priceMultipliers.map(multiplier => {
    const currentPrice = entry_price * multiplier;
    const il = DefiUtils.calculateIL(entry_price, currentPrice, multiplier);
    
    // Fee breakeven calculation
    const dailyFeeApy = (fee_tier_bps / 10000) * 365 * 100; // Simplified
    const daysToBreakeven = Math.abs(il) / (dailyFeeApy / 365);
    
    return {
      price_multiplier: multiplier.toFixed(2),
      current_price: currentPrice.toFixed(2),
      impermanent_loss_pct: il.toFixed(2),
      loss_amount_usd: (capital_usd * il / 100).toFixed(2),
      daily_fee_apy_pct: dailyFeeApy.toFixed(2),
      days_to_fee_breakeven: Math.max(0, daysToBreakeven).toFixed(0),
      breakeven_status: daysToBreakeven >= 0 ? 'PROFITABLE' : 'LOSING',
    };
  });

  const volatilityAssessment = scenarios.some(s => s.impermanent_loss_pct < -10) 
    ? 'HIGH_VOLATILITY_RISK' 
    : scenarios.some(s => s.impermanent_loss_pct < -5)
      ? 'MODERATE_VOLATILITY'
      : 'LOW_VOLATILITY';

  return {
    entry_price,
    capital_usd,
    fee_tier_bps,
    scenarios,
    volatility_assessment: volatilityAssessment,
    worst_case: {
      scenario: '50% price decline',
      impermanent_loss_pct: scenarios[0].impermanent_loss_pct,
      breakeven_days: scenarios[0].days_to_fee_breakeven,
    },
    best_case: {
      scenario: '200% price increase',
      impermanent_loss_pct: scenarios[5].impermanent_loss_pct,
      breakeven_days: scenarios[5].days_to_fee_breakeven,
    },
    recommendation: volatilityAssessment === 'HIGH_VOLATILITY_RISK' ? 'CONSIDER_WIDER_RANGE' : 'PROCEED',
  };
}
