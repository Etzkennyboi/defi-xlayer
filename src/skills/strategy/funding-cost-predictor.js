// funding-cost-predictor
// Predicts Aave borrow rate trend over next N days

export async function fundingCostPredictor(input) {
  const { borrow_amount_usd, days_ahead = 7 } = input;

  if (!borrow_amount_usd) {
    throw new Error('Required field: borrow_amount_usd');
  }

  // Mock current rate and trend
  const currentBorrowRateApy = 8.5;
  const volatilityIndex = 45; // Mock market volatility

  // Predict trend
  let trend = 'STABLE';
  let trendDescription = 'No significant change expected';
  if (volatilityIndex > 60) {
    trend = 'RISING';
    trendDescription = 'High volatility suggests rising rates';
  } else if (volatilityIndex < 30) {
    trend = 'FALLING';
    trendDescription = 'Low volatility suggests stable/declining rates';
  }

  // Generate forecast for next N days
  const forecast = [];
  for (let day = 1; day <= days_ahead; day++) {
    const rateChange = trend === 'RISING' ? 0.1 : trend === 'FALLING' ? -0.05 : 0;
    const forecastRate = currentBorrowRateApy + (rateChange * day);
    const costPerDay = (borrow_amount_usd * forecastRate / 100 / 365);
    
    forecast.push({
      day,
      predicted_borrow_rate_apy: forecastRate.toFixed(2),
      daily_cost_usd: costPerDay.toFixed(2),
      cumulative_cost_usd: (costPerDay * day).toFixed(2),
    });
  }

  const totalCost = forecast[forecast.length - 1].cumulative_cost_usd;

  return {
    borrow_amount_usd,
    current_borrow_rate_apy: currentBorrowRateApy,
    trend,
    trend_description: trendDescription,
    volatility_index: volatilityIndex,
    forecast,
    summary: {
      days_ahead,
      total_estimated_cost_usd: totalCost,
      average_daily_cost_usd: (parseFloat(totalCost) / days_ahead).toFixed(2),
    },
    borrow_timing_advice: trend === 'RISING' 
      ? 'BORROW_NOW_BEFORE_RATES_RISE' 
      : trend === 'FALLING'
        ? 'WAIT_FOR_LOWER_RATES'
        : 'BORROW_ANYTIME',
  };
}
