// agent-subscription-manager
// Per-agent plan gating: Basic / Pro / Elite with per-skill access control

export async function agentSubscriptionManager(input) {
  const { 
    agent_address,
    subscription_plan = 'PRO',
    check_access_for_skill
  } = input;

  if (!agent_address) {
    throw new Error('Required field: agent_address');
  }

  // Plan definitions
  const plans = {
    FREE: {
      monthly_price_usdc: 0,
      calls_per_day: 100,
      skill_access: ['uniswap-pool-intelligence', 'yield-sustainability-score'],
      features: ['Basic pool data', 'No advanced features'],
    },
    BASIC: {
      monthly_price_usdc: 99,
      calls_per_day: 1000,
      skill_access: [
        'uniswap-pool-intelligence',
        'cross-dex-price-oracle',
        'liquidity-depth-analyzer',
        'yield-sustainability-score',
      ],
      features: ['Entry-level discovery', 'Basic DEX oracle'],
    },
    PRO: {
      monthly_price_usdc: 499,
      calls_per_day: 10000,
      skill_access: [
        'xlayer-capital-intent-engine',
        'cross-protocol-allocator',
        'unified-risk-engine',
        'atomic-strategy-executor',
        'uniswap-liquidity-manager',
        'leverage-strategy-optimizer',
        'impermanent-loss-forecaster',
        'health-factor-guardian',
        'adaptive-strategy-switcher',
        'uniswap-rug-detector',
        'liquidation-risk-simulator',
        'mev-risk-detector',
      ],
      features: ['Full strategy engine', 'Risk management', 'Autonomy basics'],
    },
    ELITE: {
      monthly_price_usdc: 1999,
      calls_per_day: 999999,
      skill_access: 'ALL_26_SKILLS',
      features: ['All skills', 'Unlimited calls', 'Dedicated support', 'Custom workflows'],
    },
  };

  const userPlan = plans[subscription_plan] || plans.PRO;
  
  // Check access for specific skill
  let skillAccessGrant = null;
  if (check_access_for_skill) {
    const hasAccess = userPlan.skill_access === 'ALL_26_SKILLS' || 
                      userPlan.skill_access.includes(check_access_for_skill);
    skillAccessGrant = {
      skill_id: check_access_for_skill,
      has_access: hasAccess,
      reason: hasAccess ? 'Authorized' : `Not included in ${subscription_plan} plan`,
    };
  }

  return {
    agent: {
      address: agent_address,
    },
    current_subscription: {
      plan: subscription_plan,
      monthly_price_usdc: userPlan.monthly_price_usdc,
      billing_cycle: 'Monthly',
      auto_renew: true,
    },
    usage_limits: {
      calls_per_day: userPlan.calls_per_day,
      calls_used_today: 245,
      calls_remaining: userPlan.calls_per_day - 245,
        reset_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    },
    skill_access: {
      plan_tier: subscription_plan,
      authorized_skills: Array.isArray(userPlan.skill_access) ? userPlan.skill_access.length : 26,
      total_skills: 26,
      skill_list: userPlan.skill_access,
    },
    skill_gate_check: skillAccessGrant,
    plan_features: userPlan.features,
    upgrade_options: Object.entries(plans).map(([name, plan]) => ({
      name,
      price_usdc: plan.monthly_price_usdc,
      calls_per_day: plan.calls_per_day,
      recommended: name === 'PRO',
    })),
    status: 'ACTIVE',
    next_renewal: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
  };
}
