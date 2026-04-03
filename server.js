// DeFi Strategist Pro v2.0 - MCP Server
// Modular Onchain AI Skill Suite
// X Layer Mainnet - localhost:4000

import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import 'dotenv/config';

import X_LAYER_CONFIG from './src/config/xlayer.js';

// Import skill groups
import * as coreSkills from './src/skills/core/index.js';
import * as entrySkills from './src/skills/entry/index.js';
import * as strategySkills from './src/skills/strategy/index.js';
import * as executeSkills from './src/skills/execute/index.js';
import * as defendSkills from './src/skills/defend/index.js';
import * as automateSkills from './src/skills/automate/index.js';
import * as earnSkills from './src/skills/earn/index.js';

// Import demo flows
import * as flows from './src/flows/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(express.json());

// Skill registry
const skillRegistry = new Map();

// Group variables (declared globally for use in routes)
let coreGroup, entryGroup, strategyGroup, executeGroup, defendGroup, automateGroup, earnGroup;

// Register all skills
function registerSkills() {
  // Core Skills (7)
  coreGroup = [
    { id: 'xlayer-capital-intent-engine', handler: coreSkills.capitalIntentEngine },
    { id: 'cross-protocol-allocator', handler: coreSkills.crossProtocolAllocator },
    { id: 'unified-risk-engine', handler: coreSkills.unifiedRiskEngine },
    { id: 'atomic-strategy-executor', handler: coreSkills.atomicStrategyExecutor },
    { id: 'liquidity-migration-engine', handler: coreSkills.liquidityMigrationEngine },
    { id: 'health-factor-guardian', handler: coreSkills.healthFactorGuardian },
    { id: 'x402-agent-monetizer', handler: coreSkills.x402AgentMonetizer },
  ];

  // Entry Skills (4)
  entryGroup = [
    { id: 'uniswap-pool-intelligence', handler: entrySkills.uniswapPoolIntelligence },
    { id: 'cross-dex-price-oracle', handler: entrySkills.crossDexPriceOracle },
    { id: 'liquidity-depth-analyzer', handler: entrySkills.liquidityDepthAnalyzer },
    { id: 'yield-sustainability-score', handler: entrySkills.yieldSustainabilityScore },
  ];

  // Strategy Skills (4)
  strategyGroup = [
    { id: 'uniswap-liquidity-manager', handler: strategySkills.uniswapLiquidityManager },
    { id: 'leverage-strategy-optimizer', handler: strategySkills.leverageStrategyOptimizer },
    { id: 'impermanent-loss-forecaster', handler: strategySkills.impermanentLossForecaster },
    { id: 'funding-cost-predictor', handler: strategySkills.fundingCostPredictor },
  ];

  // Execution Skills (3)
  executeGroup = [
    { id: 'flashloan-strategy-executor', handler: executeSkills.flashloanStrategyExecutor },
    { id: 'multi-hop-swap-router', handler: executeSkills.multiHopSwapRouter },
    { id: 'liquidity-migration-engine', handler: executeSkills.liquidityMigrationEngine },
  ];

  // Defense Skills (4)
  defendGroup = [
    { id: 'uniswap-rug-detector', handler: defendSkills.uniswapRugDetector },
    { id: 'liquidation-risk-simulator', handler: defendSkills.liquidationRiskSimulator },
    { id: 'smart-deleverage-engine', handler: defendSkills.smartDeleverageEngine },
    { id: 'mev-risk-detector', handler: defendSkills.mevRiskDetector },
  ];

  // Autonomy Skills (2)
  automateGroup = [
    { id: 'adaptive-strategy-switcher', handler: automateSkills.adaptiveStrategySwitcher },
    { id: 'profit-compounder', handler: automateSkills.profitCompounder },
  ];

  // Economy Skills (2)
  earnGroup = [
    { id: 'uniswap-x402-paywall', handler: earnSkills.uniswapX402Paywall },
    { id: 'agent-subscription-manager', handler: earnSkills.agentSubscriptionManager },
  ];

  // Register all
  [...coreGroup, ...entryGroup, ...strategyGroup, ...executeGroup, ...defendGroup, ...automateGroup, ...earnGroup].forEach(skill => {
    skillRegistry.set(skill.id, skill);
  });

  console.log(`✓ Registered ${skillRegistry.size} skills across 7 groups`);
}

// MCP Manifest endpoint
app.get('/', (req, res) => {
  const skills = Array.from(skillRegistry.keys());
  const manifest = {
    name: 'defi-strategist-pro-v2',
    version: '2.0.0',
    description: 'Modular Onchain AI Skill Suite - Uniswap V3 + Aave V3 - X Layer Mainnet',
    serverVersion: '1.0.0',
    capabilities: {
      resources: false,
      tools: true,
      prompts: false,
    },
    tools: skills.map(skillId => ({
      name: skillId,
      description: `DeFi Strategist Pro skill: ${skillId}`,
      inputSchema: {
        type: 'object',
        properties: {},
      },
    })),
  };

  res.json({
    ...manifest,
    chainConfig: X_LAYER_CONFIG,
    skillGroups: {
      core: coreGroup ? skills.filter(s => coreGroup.some(c => c.id === s)).length : 0,
      entry: entryGroup ? skills.filter(s => entryGroup.some(c => c.id === s)).length : 0,
      strategy: strategyGroup ? skills.filter(s => strategyGroup.some(c => c.id === s)).length : 0,
      execute: executeGroup ? skills.filter(s => executeGroup.some(c => c.id === s)).length : 0,
      defend: defendGroup ? skills.filter(s => defendGroup.some(c => c.id === s)).length : 0,
      automate: automateGroup ? skills.filter(s => automateGroup.some(c => c.id === s)).length : 0,
      earn: earnGroup ? skills.filter(s => earnGroup.some(c => c.id === s)).length : 0,
    },
  });
});

// Skill execution endpoints
app.post('/skills/:skillId', async (req, res) => {
  const { skillId } = req.params;
  const skill = skillRegistry.get(skillId);

  if (!skill) {
    return res.status(404).json({
      error: 'SKILL_NOT_FOUND',
      skillId,
      message: `Skill '${skillId}' not registered`,
      availableSkills: Array.from(skillRegistry.keys()),
    });
  }

  try {
    const result = await skill.handler(req.body);
    res.json({
      skillId,
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(400).json({
      skillId,
      success: false,
      error: error.message || 'Skill execution failed',
      timestamp: new Date().toISOString(),
    });
  }
});

// Demo flows endpoints
app.post('/flows/intent-deploy', flows.intentDeployFlow);
app.post('/flows/risk-check', flows.riskCheckFlow);
app.post('/flows/agent-loop', flows.agentLoopFlow);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    version: '2.0.0',
    skillsRegistered: skillRegistry.size,
    uptime: process.uptime(),
  });
});

// Serve static files (dashboard)
app.use(express.static(join(__dirname, 'public')));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    path: req.path,
    availableEndpoints: [
      'GET /',
      'GET /health',
      'POST /skills/:skillId',
      'POST /flows/intent-deploy',
      'POST /flows/risk-check',
      'POST /flows/agent-loop',
    ],
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'SERVER_ERROR',
    message: err.message,
  });
});

// Startup
const startServer = () => {
  registerSkills();
  
  app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║   DeFi Strategist Pro v2.0.0                               ║
║   Modular Onchain AI Skill Suite                           ║
║   Uniswap V3 + Aave V3 · X Layer Mainnet (Chain ID 196)    ║
╚════════════════════════════════════════════════════════════╝

🚀 Server running on http://localhost:${PORT}
📊 MCP Manifest: GET http://localhost:${PORT}/
💪 ${skillRegistry.size} skills registered across 7 groups
🔗 Chain: X Layer Mainnet
🪙 Economy: x402 + USDC

Ready for connections...
    `);
  });
};

startServer();

export { app, skillRegistry };
