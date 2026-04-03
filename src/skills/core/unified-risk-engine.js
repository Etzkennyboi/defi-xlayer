// unified-risk-engine
// Combines Aave liquidation risk + Uniswap IL + liquidity depth into ONE composite risk score

import DefiUtils from '../../utils/defi-utils.js';

export async function unifiedRiskEngine(input) {
  const { 
    capital_usd, 
    leverage_ratio = 1, 
    volatility_score = 50,
    liquidity_depth = 'high'
  } = input;

  if (!capital_usd) {
    throw new Error('Required field: capital_usd');
  }

  // Calculate sub-risk scores
  const aaveLiquidationRisk = Math.min(100, leverage_ratio * 30); // 0-100
  const impermanentLossRisk = volatility_score * 1.2; // Higher vol = higher IL risk
  const liquidityRisk = liquidity_depth === 'low' ? 40 : liquidity_depth === 'medium' ? 20 : 10;
  const mevRisk = leverage_ratio > 2 ? 35 : leverage_ratio > 1 ? 15 : 5;

  // Composite score (weighted average)
  const compositeScore = Math.round(
    (aaveLiquidationRisk * 0.3 + impermanentLossRisk * 0.25 + liquidityRisk * 0.2 + mevRisk * 0.25)
  );

  const riskVerdict = DefiUtils.getRiskVerdict(compositeScore);

  return {
    composite_risk_score: compositeScore,
    risk_verdict: riskVerdict,
    breakdown: {
      aave_liquidation_risk: aaveLiquidationRisk,
      impermanent_loss_risk: impermanentLossRisk,
      liquidity_risk: liquidityRisk,
      mev_risk: mevRisk,
    },
    safety_metrics: {
      max_recommended_leverage: compositeScore < 30 ? 3 : compositeScore < 60 ? 2 : 1.5,
      liquidation_distance_pct: Math.max(5, 100 - compositeScore),
      safe_position_size_usd: capital_usd * (100 - compositeScore) / 100,
    },
    recommendations: riskVerdict === 'SAFE' 
      ? ['Proceed with deployment']
      : riskVerdict === 'CAUTION'
        ? ['Consider reducing leverage', 'Monitor health factor hourly']
        : ['Do not deploy', 'Risk level too high', 'Reduce volatility exposure'],
    calculated_at: new Date().toISOString(),
  };
}
