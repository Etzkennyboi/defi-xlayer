# DeFi Strategist Pro v2.0 - Complete API Reference

## Base URL
```
http://localhost:4000
```

---

## Endpoints Overview

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/` | MCP Manifest |
| GET | `/health` | System health |
| POST | `/skills/:skillId` | Execute any skill |
| POST | `/flows/intent-deploy` | Intent → Strategy → Execution |
| POST | `/flows/risk-check` | Multi-layer risk assessment |
| POST | `/flows/agent-loop` | Autonomous 24/7 loop |

---

## 1. MCP Manifest

### Request
```bash
GET /
```

### Response (200 OK)
```json
{
  "name": "defi-strategist-pro-v2",
  "version": "2.0.0",
  "description": "Modular Onchain AI Skill Suite",
  "serverVersion": "1.0.0",
  "tools": [
    {
      "name": "xlayer-capital-intent-engine",
      "description": "DeFi Strategist Pro skill: xlayer-capital-intent-engine"
    },
    ...
  ],
  "chainConfig": {
    "chainId": 196,
    "chainName": "X Layer Mainnet",
    "rpcUrl": "https://rpc.xlayer.tech",
    "tokens": { ... },
    "uniswap": { ... },
    "aave": { ... }
  },
  "skillGroups": {
    "core": 7,
    "entry": 4,
    "strategy": 4,
    "execute": 3,
    "defend": 4,
    "automate": 2,
    "earn": 2
  }
}
```

---

## 2. Health Check

### Request
```bash
GET /health
```

### Response (200 OK)
```json
{
  "status": "healthy",
  "version": "2.0.0",
  "skillsRegistered": 25,
  "uptime": 1234.567
}
```

---

## 3. Skill Execution (Generic)

### Request
```bash
POST /skills/:skillId
Content-Type: application/json

{
  // Payload depends on skill
}
```

### Response (200 OK)
```json
{
  "skillId": "xlayer-capital-intent-engine",
  "success": true,
  "data": {
    // Skill-specific response
  },
  "timestamp": "2026-04-03T12:00:00.000Z"
}
```

### Error Response (400/404)
```json
{
  "skillId": "invalid-skill",
  "success": false,
  "error": "Skill execution failed",
  "timestamp": "2026-04-03T12:00:00.000Z"
}
```

---

## 4. All Skill Endpoints

### CORE SKILLS (7)

#### 4.1 xlayer-capital-intent-engine ⭐
**Purpose**: Parse natural language intent into complete DeFi strategy

**Request**:
```bash
POST /skills/xlayer-capital-intent-engine

{
  "intent": "maximize yield with low risk",
  "capital_usd": 10000
}
```

**Response**:
```json
{
  "skillId": "xlayer-capital-intent-engine",
  "success": true,
  "data": {
    "intent": "maximize yield with low risk",
    "capital_usd": 10000,
    "strategy": "balanced_lp_with_lending",
    "allocations": {
      "uniswap_lp_pct": 60,
      "aave_lending_pct": 30,
      "idle_pct": 10
    },
    "estimated_net_apy_pct": "22.4",
    "composite_risk_score": 28,
    "steps": [
      "deposit USDC to Aave",
      "borrow WETH 40% LTV",
      "add WETH/USDC LP wide range"
    ],
    "reasoning": "Low volatility regime favors wide LP + stable lending base",
    "confidence": "HIGH",
    "execution_ready": true
  }
}
```

#### 4.2 cross-protocol-allocator
**Purpose**: Dynamic capital allocation across protocols

**Request**:
```bash
POST /skills/cross-protocol-allocator

{
  "capital_usd": 10000,
  "market_conditions": "neutral",
  "risk_tolerance": "moderate"
}
```

**Response**:
```json
{
  "data": {
    "allocations": {
      "uniswap_lp_pct": 60,
      "aave_pct": 30,
      "idle_pct": 10
    },
    "allocated_amounts": {
      "uniswap_lp_usd": 6000,
      "aave_usd": 3000,
      "idle_usd": 1000
    },
    "reasoning": "Balanced core allocation"
  }
}
```

#### 4.3 unified-risk-engine
**Purpose**: Composite risk scoring (Aave + Uniswap + MEV + liquidity)

**Request**:
```bash
POST /skills/unified-risk-engine

{
  "capital_usd": 10000,
  "leverage_ratio": 1.5,
  "volatility_score": 45,
  "liquidity_depth": "high"
}
```

**Response**:
```json
{
  "data": {
    "composite_risk_score": 35,
    "risk_verdict": "CAUTION",
    "breakdown": {
      "aave_liquidation_risk": 45,
      "impermanent_loss_risk": 54,
      "liquidity_risk": 10,
      "mev_risk": 22.5
    },
    "recommendations": [
      "Consider reducing leverage",
      "Monitor health factor hourly"
    ]
  }
}
```

#### 4.4 atomic-strategy-executor
**Purpose**: Execute deposit → borrow → LP in one atomic transaction

**Request**:
```bash
POST /skills/atomic-strategy-executor

{
  "strategy": "balanced_lp_with_lending",
  "capital_usd": 10000,
  "allocations": {
    "uniswap_lp_pct": 60,
    "aave_lending_pct": 30,
    "idle_pct": 10
  },
  "simulation_only": false
}
```

**Response**:
```json
{
  "data": {
    "tx_hash": "0x...",
    "status": "SUBMITTED",
    "final_position_summary": {
      "aave_collateral_value": 3000,
      "aave_borrowed_value": 1200,
      "uniswap_lp_value": 6000,
      "cash_reserve_value": 1000
    }
  }
}
```

#### 4.5 liquidity-migration-engine
**Purpose**: Migrate LP positions between pools

**Request**:
```bash
POST /skills/liquidity-migration-engine

{
  "current_position_value_usd": 5000,
  "current_pool": "WETH/USDC-0.3%",
  "target_pool": "WETH/USDC-0.05%",
  "current_apy_pct": 12,
  "target_apy_pct": 18
}
```

**Response**:
```json
{
  "data": {
    "recommendation": "MIGRATE",
    "migration_costs": {
      "total_cost_usd": "120.00"
    },
    "breakeven_analysis": {
      "days_to_breakeven": 18,
      "meets_threshold": true
    }
  }
}
```

#### 4.6 health-factor-guardian
**Purpose**: Monitor Aave health factor, trigger deleverage

**Request**:
```bash
POST /skills/health-factor-guardian

{
  "collateral_value_usd": 15000,
  "borrow_value_usd": 9000,
  "current_price": 2250,
  "price_drop_pct": 0
}
```

**Response**:
```json
{
  "data": {
    "current_health_factor": "2.22",
    "health_status": "HEALTHY",
    "liquidation_price": "1350.00",
    "auto_actions": [],
    "monitoring_active": true
  }
}
```

#### 4.7 x402-agent-monetizer
**Purpose**: Configure agent strategy monetization via x402

**Request**:
```bash
POST /skills/x402-agent-monetizer

{
  "strategy_id": "my-strategy-1",
  "skill_id": "xlayer-capital-intent-engine",
  "agent_wallet": "0xAgent123...",
  "usage_tier": "PRO",
  "volatility_multiplier": 1.2
}
```

**Response**:
```json
{
  "data": {
    "monetization_config": {
      "final_price_usdc": 60,
      "volatility_tier": "STANDARD"
    },
    "agent_earnings_estimate_daily_usd": "42.00",
    "settlement_scheduled": true
  }
}
```

### ENTRY SKILLS (4)

#### 4.8 uniswap-pool-intelligence
**Request**:
```bash
POST /skills/uniswap-pool-intelligence
{ "pool": "WETH/USDC", "fee_tier": "0.3%" }
```

#### 4.9 cross-dex-price-oracle
**Request**:
```bash
POST /skills/cross-dex-price-oracle
{ "token_pair": "WETH/USDC", "amount": 100 }
```

#### 4.10 liquidity-depth-analyzer
**Request**:
```bash
POST /skills/liquidity-depth-analyzer
{ "pool": "WETH/USDC", "token": "WETH", "trade_sizes_usd": [1000, 5000, 10000, 50000] }
```

#### 4.11 yield-sustainability-score
**Request**:
```bash
POST /skills/yield-sustainability-score
{ "pool": "WETH/USDC", "incentive_end_date": "2026-07-01T00:00:00Z" }
```

### STRATEGY SKILLS (4)

#### 4.12 uniswap-liquidity-manager
**Request**:
```bash
POST /skills/uniswap-liquidity-manager
{ "current_price": 2250, "capital_usd": 10000, "strategy_mode": "balanced" }
```

#### 4.13 leverage-strategy-optimizer
**Request**:
```bash
POST /skills/leverage-strategy-optimizer
{ "collateral_usd": 10000, "risk_appetite": "moderate" }
```

#### 4.14 impermanent-loss-forecaster
**Request**:
```bash
POST /skills/impermanent-loss-forecaster
{ "entry_price": 2250, "capital_usd": 10000, "fee_tier_bps": 30 }
```

#### 4.15 funding-cost-predictor
**Request**:
```bash
POST /skills/funding-cost-predictor
{ "borrow_amount_usd": 6000, "days_ahead": 7 }
```

### EXECUTION SKILLS (3)

#### 4.16 flashloan-strategy-executor
**Request**:
```bash
POST /skills/flashloan-strategy-executor
{ "strategy_type": "arbitrage", "flash_amount_usd": 1000000, "expected_profit_usd": 2000 }
```

#### 4.17 multi-hop-swap-router
**Request**:
```bash
POST /skills/multi-hop-swap-router
{ "token_in": "USDC", "token_out": "WETH", "amount_in_usd": 10000, "slippage_tolerance_pct": 0.5 }
```

#### 4.18 liquidity-migration-engine
(See Core Skill 4.5)

### DEFENSE SKILLS (4)

#### 4.19 uniswap-rug-detector
**Request**:
```bash
POST /skills/uniswap-rug-detector
{ "token_address": "0x...", "token_symbol": "TOKEN" }
```

#### 4.20 liquidation-risk-simulator
**Request**:
```bash
POST /skills/liquidation-risk-simulator
{ "collateral_value_usd": 15000, "borrow_value_usd": 9000, "collateral_type": "WETH" }
```

#### 4.21 smart-deleverage-engine
**Request**:
```bash
POST /skills/smart-deleverage-engine
{ "borrow_value_usd": 9000, "current_health_factor": 1.2, "target_health_factor": 2.0 }
```

#### 4.22 mev-risk-detector
**Request**:
```bash
POST /skills/mev-risk-detector
{ "swap_amount_usd": 50000, "gas_price_gwei": 50, "pool_liquidity_usd": 10000000 }
```

### AUTONOMY SKILLS (2)

#### 4.23 adaptive-strategy-switcher
**Request**:
```bash
POST /skills/adaptive-strategy-switcher
{ "volatility_score": 50, "trend": "sideways", "current_strategy": "balanced_lp" }
```

#### 4.24 profit-compounder
**Request**:
```bash
POST /skills/profit-compounder
{ "principal_usd": 10000, "daily_fee_earnings_usd": 3, "apy_pct": 15 }
```

### ECONOMY SKILLS (2)

#### 4.25 uniswap-x402-paywall
**Request**:
```bash
POST /skills/uniswap-x402-paywall
{ "skill_id": "xlayer-capital-intent-engine", "volatility_index": 50, "user_tier": "STANDARD" }
```

#### 4.26 agent-subscription-manager
**Request**:
```bash
POST /skills/agent-subscription-manager
{ "agent_address": "0xAgent...", "subscription_plan": "PRO", "check_access_for_skill": "xlayer-capital-intent-engine" }
```

---

## 5. Demo Flows

### Flow 1: Intent → Deploy
```bash
POST /flows/intent-deploy

{
  "intent": "maximize yield with low risk",
  "capital_usd": 10000
}
```

**Response**: 4-step execution with strategy input, allocation, risk assessment, and atomic execution.

### Flow 2: Risk Check
```bash
POST /flows/risk-check

{
  "token_address": "0xaaaa...",
  "capital_usd": 10000
}
```

**Response**: 4-step risk analysis with token safety, MEV, liquidation simulation, and composite risk.

### Flow 3: Agent Loop
```bash
POST /flows/agent-loop

{}
```

**Response**: 4-step autonomous loop with health monitoring, strategy adaptation, profit compounding, and monetization.

---

## Error Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad request (missing fields) |
| 404 | Skill not found |
| 500 | Server error |

---

## Rate Limiting

Default limits (configurable per tier):
- **FREE**: 100 calls/day
- **BASIC**: 1,000 calls/day
- **PRO**: 10,000 calls/day
- **ELITE**: Unlimited

---

## Authentication (Future)

Currently open access. Future versions will implement:
- API key authentication
- JWT token validation
- x402 payment verification

---

## Testing Tools

### cURL
```bash
# Test capital intent engine
curl -X POST http://localhost:4000/skills/xlayer-capital-intent-engine \
  -H "Content-Type: application/json" \
  -d '{"intent":"maximize yield with low risk","capital_usd":10000}'
```

### Postman
Import this collection: [Link to Postman collection]

### Dashboard
Navigate to http://localhost:4000 → Interactive API tester

---

## Troubleshooting

### Skill not found (404)
- Verify skill ID spelling
- Check `/health` to see registered skills
- Restart server

### Invalid JSON (400)
- Check required fields
- Validate JSON syntax
- Review example payloads above

### Server not responding
- Ensure `npm start` completed successfully
- Check port 4000 isn't blocked
- Verify X Layer RPC connection

---

## Performance Benchmarks

| Skill | Avg Time | Peak Load |
|-------|----------|-----------|
| capital-intent-engine | 45ms | 2000 req/s |
| unified-risk-engine | 30ms | 3000 req/s |
| atomic-executor | 150ms | 1500 req/s |
| health-guardian | 20ms | 5000 req/s |

---

## Support & Documentation

- **Full Docs**: [README.md](./README.md)
- **Submission**: [SUBMISSION.md](./SUBMISSION.md)
- **Examples**: [./examples](./examples)
- **Dashboard**: http://localhost:4000

---

*DeFi Strategist Pro v2.0 - Complete API Reference*
