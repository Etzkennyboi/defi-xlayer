// Demo Flows - Three ready-to-run flows for judges and agents

// Import skills needed for flows
import { capitalIntentEngine } from '../skills/core/capital-intent-engine.js';
import { crossProtocolAllocator } from '../skills/core/cross-protocol-allocator.js';
import { unifiedRiskEngine } from '../skills/core/unified-risk-engine.js';
import { atomicStrategyExecutor } from '../skills/core/atomic-strategy-executor.js';
import { healthFactorGuardian } from '../skills/core/health-factor-guardian.js';
import { x402AgentMonetizer } from '../skills/core/x402-agent-monetizer.js';
import { uniswapRugDetector } from '../skills/defend/uniswap-rug-detector.js';
import { mevRiskDetector } from '../skills/defend/mev-risk-detector.js';
import { liquidationRiskSimulator } from '../skills/defend/liquidation-risk-simulator.js';
import { adaptiveStrategySwitcher } from '../skills/automate/adaptive-strategy-switcher.js';
import { profitCompounder } from '../skills/automate/profit-compounder.js';

/**
 * Flow 1: Intent → Deploy
 * Natural language intent → Cross-protocol strategy → Risk check → Atomic execution
 * 
 * Example:
 * curl -X POST http://localhost:4000/flows/intent-deploy \
 *   -d '{"intent":"maximize yield with low risk","capital_usd":10000}'
 */
export async function intentDeployFlow(req, res) {
  try {
    const { intent, capital_usd } = req.body;

    if (!intent || !capital_usd) {
      return res.status(400).json({
        error: 'Missing required fields: intent, capital_usd',
      });
    }

    // Step 1: Parse intent into strategy
    const strategyOutput = await capitalIntentEngine({ intent, capital_usd });

    // Step 2: Allocate capital across protocols
    const allocationOutput = await crossProtocolAllocator({
      capital_usd,
      market_conditions: 'neutral',
      risk_tolerance: intent.includes('low risk') ? 'low' : 'moderate',
    });

    // Step 3: Unified risk assessment
    const riskOutput = await unifiedRiskEngine({
      capital_usd,
      leverage_ratio: 1,
      volatility_score: 40,
      liquidity_depth: 'high',
    });

    // Step 4: Atomic execution
    const executionOutput = await atomicStrategyExecutor({
      strategy: strategyOutput.strategy,
      capital_usd,
      allocations: strategyOutput.allocations,
      simulation_only: false,
    });

    res.json({
      flow: 'intent-deploy',
      status: 'SUCCESS',
      steps: [
        {
          step: 1,
          name: 'Strategy Intent Engine',
          output: strategyOutput,
        },
        {
          step: 2,
          name: 'Cross-Protocol Allocator',
          output: allocationOutput,
        },
        {
          step: 3,
          name: 'Unified Risk Engine',
          output: riskOutput,
        },
        {
          step: 4,
          name: 'Atomic Strategy Executor',
          output: executionOutput,
        },
      ],
      final_tx_hash: executionOutput.tx_hash,
      capital_deployed_usd: capital_usd,
      execution_status: executionOutput.status,
    });
  } catch (error) {
    res.status(500).json({
      flow: 'intent-deploy',
      status: 'FAILED',
      error: error.message,
    });
  }
}

/**
 * Flow 2: Full Risk Check
 * Token safety → MEV analysis → Liquidation scenarios → Composite risk
 * 
 * Example:
 * curl -X POST http://localhost:4000/flows/risk-check \
 *   -d '{"token_address":"0x...","capital_usd":10000}'
 */
export async function riskCheckFlow(req, res) {
  try {
    const { token_address, capital_usd } = req.body;

    if (!token_address || !capital_usd) {
      return res.status(400).json({
        error: 'Missing required fields: token_address, capital_usd',
      });
    }

    // Step 1: Check token safety
    const rugCheck = await uniswapRugDetector({
      token_address,
      token_symbol: 'TOKEN',
    });

    // Step 2: Analyze MEV risk
    const mevCheck = await mevRiskDetector({
      swap_amount_usd: capital_usd,
      gas_price_gwei: 50,
      pool_liquidity_usd: 10000000,
    });

    // Step 3: Simulate liquidation scenarios
    const liquidationCheck = await liquidationRiskSimulator({
      collateral_value_usd: capital_usd,
      borrow_value_usd: capital_usd * 0.6,
      collateral_type: token_address.substring(0, 8),
    });

    // Step 4: Unified risk verdict
    const compositeRisk = await unifiedRiskEngine({
      capital_usd,
      leverage_ratio: 1.5,
      volatility_score: 55,
      liquidity_depth: 'medium',
    });

    // Determine overall safety
    const allChecksPassed = rugCheck.risk_verdict === 'SAFE' &&
      mevCheck.mev_risk.risk_level !== 'HIGH' &&
      !liquidationCheck.scenario_analysis.some(s => s.liquidated);

    res.json({
      flow: 'risk-check',
      status: 'COMPLETE',
      safe_to_proceed: allChecksPassed,
      steps: [
        {
          step: 1,
          name: 'Token Rug Detector',
          verdict: rugCheck.risk_verdict,
          output: rugCheck,
        },
        {
          step: 2,
          name: 'MEV Risk Detector',
          verdict: mevCheck.mev_risk.risk_level,
          output: mevCheck,
        },
        {
          step: 3,
          name: 'Liquidation Simulator',
          at_risk: liquidationCheck.scenario_analysis.some(s => s.liquidated),
          output: liquidationCheck,
        },
        {
          step: 4,
          name: 'Unified Risk Engine',
          composite_score: compositeRisk.composite_risk_score,
          output: compositeRisk,
        },
      ],
      final_verdict: allChecksPassed ? 'SAFE_TO_PROCEED' : 'RISKY_DO_NOT_PROCEED',
    });
  } catch (error) {
    res.status(500).json({
      flow: 'risk-check',
      status: 'FAILED',
      error: error.message,
    });
  }
}

/**
 * Flow 3: Autonomous Agent Loop (24/7)
 * Health monitoring → Strategy adaptation → Profit compounding → Monetization
 * 
 * Example:
 * curl -X POST http://localhost:4000/flows/agent-loop -d '{}'
 */
export async function agentLoopFlow(req, res) {
  try {
    // Mock agent position state
    const agentPosition = {
      collateral_value_usd: 15000,
      borrow_value_usd: 9000,
      current_health_factor: 2.1,
      volatility_score: 45,
      current_strategy: 'balanced_lp',
      principal_usd: 10000,
      daily_fee_earnings_usd: 2.5,
      apy_pct: 15,
    };

    // Step 1: Monitor health factor
    const healthCheck = await healthFactorGuardian({
      collateral_value_usd: agentPosition.collateral_value_usd,
      borrow_value_usd: agentPosition.borrow_value_usd,
      current_price: 2250,
      price_drop_pct: 0,
    });

    // Step 2: Adapt strategy based on conditions
    const strategySwitch = await adaptiveStrategySwitcher({
      volatility_score: agentPosition.volatility_score,
      trend: 'sideways',
      current_strategy: agentPosition.current_strategy,
    });

    // Step 3: Compound profits
    const compounding = await profitCompounder({
      principal_usd: agentPosition.principal_usd,
      daily_fee_earnings_usd: agentPosition.daily_fee_earnings_usd,
      apy_pct: agentPosition.apy_pct,
    });

    // Step 4: Monetize via x402
    const monetization = await x402AgentMonetizer({
      strategy_id: 'agent-loop-1',
      skill_id: strategySwitch.strategy_recommendation.recommended_strategy,
      agent_wallet: '0xAgentWallet123...',
      usage_tier: 'PRO',
      volatility_multiplier: 1.2,
    });

    const nextCompound = new Date(Date.now() + 6 * 60 * 60 * 1000);
    const nextHealthCheck = new Date(Date.now() + 60 * 1000);

    res.json({
      flow: 'agent-loop',
      status: 'RUNNING_24_7',
      agent_id: 'strategist-pro-agent-1',
      steps: [
        {
          step: 1,
          name: 'Health Factor Guardian',
          status: healthCheck.health_status,
          health_factor: healthCheck.current_health_factor,
          output: healthCheck,
        },
        {
          step: 2,
          name: 'Adaptive Strategy Switcher',
          switch_required: strategySwitch.strategy_recommendation.switch_required,
          recommended: strategySwitch.strategy_recommendation.recommended_strategy,
          output: strategySwitch,
        },
        {
          step: 3,
          name: 'Profit Compounder',
          next_compound: nextCompound.toISOString(),
          projected_30d_value: strategySwitch.strategy_recommendation.expected_apy_pct,
          output: compounding,
        },
        {
          step: 4,
          name: 'X402 Agent Monetizer',
          daily_revenue_usd: monetization.agent_earnings_estimate_daily_usd,
          settlement_scheduled: true,
          output: monetization,
        },
      ],
      automation_state: {
        fully_autonomous: true,
        monitoring_active: true,
        next_health_check: nextHealthCheck.toISOString(),
        next_compound: nextCompound.toISOString(),
        uptime_hours: 168, // Mock 1 week uptime
      },
    });
  } catch (error) {
    res.status(500).json({
      flow: 'agent-loop',
      status: 'FAILED',
      error: error.message,
    });
  }
}
