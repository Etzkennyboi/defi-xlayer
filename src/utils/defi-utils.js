// Shared utility functions for DeFi Strategist Pro
import axios from 'axios';

export class DefiUtils {
  // Format large numbers for display
  static formatNumber(num, decimals = 2) {
    if (num === undefined || num === null) return '0.00';
    const parsed = parseFloat(num);
    if (isNaN(parsed)) return '0.00';
    return parsed.toLocaleString('en-US', { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    });
  }

  // Calculate APY from APR
  static calculateAPY(apr, compoundingFrequency = 365) {
    const apyDecimal = (1 + (apr / 100) / compoundingFrequency) ** compoundingFrequency - 1;
    return apyDecimal * 100;
  }

  // Risk score from 0-100 (normalized)
  static normalizeRiskScore(score) {
    return Math.min(100, Math.max(0, score));
  }

  // Liquidation price calculator for Aave
  static calculateLiquidationPrice(borrowAmount, collateralAmount, ltv) {
    if (borrowAmount === 0 || collateralAmount === 0) return null;
    // Simplified: liquidation price when LTV reaches limit
    return (borrowAmount * 1.1) / (collateralAmount * (ltv / 100));
  }

  // Impermanent loss calculator
  static calculateIL(entryPrice, currentPrice, percentageChange) {
    if (currentPrice === 0) return 0;
    const priceRatio = currentPrice / entryPrice;
    const il = (2 * Math.sqrt(priceRatio)) / (1 + priceRatio) - 1;
    return il * 100;
  }

  // Fee APY calculator for LP positions
  static calculateFeeAPY(dailyFeeUSD, positionValueUSD, daysSample = 1) {
    if (positionValueUSD === 0) return 0;
    const annualFeeUSD = dailyFeeUSD * 365 * daysSample;
    return (annualFeeUSD / positionValueUSD) * 100;
  }

  // Generate mock transaction hash (for testing)
  static generateTxHash() {
    return '0x' + Array.from({ length: 64 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }

  // Simulate HTTP 402 payment request
  static create402PaymentRequest(price, tier = 'STANDARD') {
    return {
      'www-authenticate': `Bearer realm="DeFi Strategist Pro", payment=${price}`,
      'payment-required': true,
      tier,
      price_usdc: price,
      currency: 'USDC',
      timestamp: new Date().toISOString(),
    };
  }

  // Calculate slippage impact
  static calculateSlippage(inputAmount, outputAmount, expectedOutput) {
    if (expectedOutput === 0) return 0;
    const slippage = ((expectedOutput - outputAmount) / expectedOutput) * 100;
    return Math.max(0, slippage);
  }

  // Risk verdict from score
  static getRiskVerdict(score) {
    if (score < 20) return 'SAFE';
    if (score < 50) return 'CAUTION';
    return 'DANGER';
  }

  // Health factor status from Aave
  static getHealthFactorStatus(healthFactor) {
    if (healthFactor > 2) return 'HEALTHY';
    if (healthFactor > 1.3) return 'AT_RISK';
    if (healthFactor > 1) return 'CRITICAL';
    return 'LIQUIDATED';
  }
}

export default DefiUtils;
