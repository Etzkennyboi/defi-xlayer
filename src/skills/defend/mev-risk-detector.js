// mev-risk-detector
// Detects sandwich attack and frontrun exposure before TX submission

export async function mevRiskDetector(input) {
  const { 
    swap_amount_usd,
    gas_price_gwei = 50,
    pool_liquidity_usd = 10000000
  } = input;

  if (!swap_amount_usd) {
    throw new Error('Required field: swap_amount_usd');
  }

  // Calculate MEV exposure
  const swapSizeRatio = swap_amount_usd / pool_liquidity_usd;
  
  let mevRiskLevel = 'LOW';
  let estimatedMevLoss = 0;
  
  if (swapSizeRatio > 0.005) {
    mevRiskLevel = 'MEDIUM';
    estimatedMevLoss = swap_amount_usd * 0.005;
  }
  if (swapSizeRatio > 0.02) {
    mevRiskLevel = 'HIGH';
    estimatedMevLoss = swap_amount_usd * 0.02;
  }

  // Sandwich attack vulnerability
  const sandwichVulnerable = swapSizeRatio > 0.001;
  
  // Frontrun risk based on gas price
  const frontrunRisk = gas_price_gwei > 100 ? 'HIGH' : gas_price_gwei > 50 ? 'MEDIUM' : 'LOW';

  // Recommendations
  const recommendations = [];
  if (mevRiskLevel === 'HIGH') recommendations.push('USE_PRIVATE_RPC_POOL');
  if (sandwichVulnerable) recommendations.push('ENABLE_SANDWICH_PROTECTION');
  if (frontrunRisk === 'HIGH') recommendations.push('WAIT_FOR_LOWER_GAS');

  return {
    transaction_analysis: {
      swap_amount_usd,
      pool_liquidity_usd,
      swap_size_ratio_pct: (swapSizeRatio * 100).toFixed(3),
    },
    mev_risk: {
      risk_level: mevRiskLevel,
      estimated_mev_loss_usd: estimatedMevLoss.toFixed(2),
      sandwich_vulnerable: sandwichVulnerable,
      frontrun_risk: frontrunRisk,
    },
    recommendations,
    mitigation_options: [
      {
        option: 'Private mempool (MEV-resistant)',
        cost_usd: 5,
        effectiveness: 'HIGH',
      },
      {
        option: 'Slippage protection (tight limits)',
        cost_usd: 0,
        effectiveness: 'MEDIUM',
      },
      {
        option: 'Split transaction into multiple smaller swaps',
        cost_usd: 100,
        effectiveness: 'HIGH',
      },
    ],
    recommended_action: mevRiskLevel === 'HIGH' ? 'USE_PRIVATE_POOL' : 'PROCEED_WITH_SLIPPAGE_CONTROL',
  };
}
