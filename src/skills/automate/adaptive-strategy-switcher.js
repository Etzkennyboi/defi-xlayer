// adaptive-strategy-switcher
// Reads market regime (vol, trend) and switches between LP/lending/idle

export async function adaptiveStrategySwitcher(input) {
  const { 
    volatility_score = 50,
    trend = 'sideways',
    current_strategy = 'balanced_lp'
  } = input;

  // Determine market regime
  let regime = 'neutral';
  if (volatility_score > 70) regime = 'high_vol';
  else if (volatility_score < 30) regime = 'low_vol';

  // Strategy mapping by regime and trend
  const strategySuggestions = {
    high_vol: {
      sideways: 'pure_lending',
      up: 'balanced_lp',
      down: 'pure_lending',
      description: 'High volatility = reduce LP exposure, increase stable lending base',
    },
    low_vol: {
      sideways: 'lp_focus',
      up: 'aggressive_lp',
      down: 'balanced_lp',
      description: 'Low volatility = maximize LP capital for fee capture',
    },
    neutral: {
      sideways: 'balanced_lp',
      up: 'lp_focus',
      down: 'lending_defense',
      description: 'Neutral regime = balanced across protocols',
    },
  };

  const regimeData = strategySuggestions[regime] || strategySuggestions.neutral;
  const recommendedStrategy = regimeData[trend] || regimeData.sideways;

  const needsSwitch = recommendedStrategy !== current_strategy;

  return {
    market_analysis: {
      volatility_score,
      market_trend: trend,
      detected_regime: regime,
      regime_description: regimeData.description,
    },
    strategy_recommendation: {
      current_strategy,
      recommended_strategy: recommendedStrategy,
      switch_required: needsSwitch,
      expected_apy_pct: recommendedStrategy === 'aggressive_lp' ? 35 : 
                        recommendedStrategy === 'lp_focus' ? 22 :
                        recommendedStrategy === 'balanced_lp' ? 15 :
                        recommendedStrategy === 'lending_defense' ? 8 : 12,
    },
    trigger_event: needsSwitch ? 'SWITCH_STRATEGY' : 'HOLD_CURRENT',
    switch_cost_usd: needsSwitch ? 150 : 0,
    expected_apy_improvement_pct: 0,
    next_evaluation: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  };
}
