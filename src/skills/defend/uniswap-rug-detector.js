// uniswap-rug-detector v2
// Token safety: honeypot, buy/sell tax, holder concentration, exit simulation

import DefiUtils from '../../utils/defi-utils.js';

export async function uniswapRugDetector(input) {
  const { token_address, token_symbol = 'TOKEN' } = input;

  if (!token_address) {
    throw new Error('Required field: token_address');
  }

  // Mock safety analysis
  const analysis = {
    is_honeypot: false,
    buy_tax_pct: 0.5,
    sell_tax_pct: 0.5,
    holder_concentration_top10_pct: 15,
    liquidity_is_locked: true,
    contract_verified: true,
    proxy_pattern_detected: false,
    suspicious_functions: [],
  };

  // Calculate safety score
  let safetyScore = 100;
  if (analysis.is_honeypot) safetyScore -= 100;
  if (analysis.buy_tax_pct > 2 || analysis.sell_tax_pct > 2) safetyScore -= 20;
  if (analysis.holder_concentration_top10_pct > 30) safetyScore -= 15;
  if (!analysis.liquidity_is_locked) safetyScore -= 25;
  if (!analysis.contract_verified) safetyScore -= 10;
  if (analysis.proxy_pattern_detected) safetyScore -= 10;
  if (analysis.suspicious_functions.length > 0) safetyScore -= analysis.suspicious_functions.length * 5;

  const verdict = DefiUtils.getRiskVerdict(100 - safetyScore);

  // Simulate exit
  const exitSimulation = {
    liquidity_available_usd: 250000,
    max_safe_exit_usd: 250000 * 0.5, // 50% of liquidity
    estimated_slippage_pct: 2.5,
  };

  return {
    token: {
      address: token_address,
      symbol: token_symbol,
    },
    token_safety_analysis: analysis,
    safety_score: safetyScore,
    risk_verdict: verdict,
    red_flags: [
      !analysis.contract_verified && 'Contract not verified',
      !analysis.liquidity_is_locked && 'Liquidity not locked',
      analysis.holder_concentration_top10_pct > 30 && 'High holder concentration',
    ].filter(Boolean),
    exit_simulation: exitSimulation,
    recommendation: verdict === 'SAFE' ? 'SAFE_TO_TRADE' : verdict === 'CAUTION' ? 'TRADE_WITH_CAUTION' : 'DO_NOT_TRADE',
    checked_at: new Date().toISOString(),
  };
}
