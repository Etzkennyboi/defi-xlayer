// smart-deleverage-engine
// Stepwise deleverage plan — avoids panic exits and slippage spikes

export async function smartDeleverageEngine(input) {
  const { 
    borrow_value_usd,
    current_health_factor = 1.2,
    target_health_factor = 2.0
  } = input;

  if (!borrow_value_usd) {
    throw new Error('Required field: borrow_value_usd');
  }

  // Calculate required repayment
  const repaymentNeeded = borrow_value_usd * (1 - current_health_factor / target_health_factor);
  const steps = [];
  const stepCount = Math.ceil(repaymentNeeded / (borrow_value_usd * 0.15)); // Max 15% per step

  // Generate stepwise plan
  let remainingRepay = repaymentNeeded;
  for (let i = 0; i < stepCount; i++) {
    const stepAmount = Math.min(remainingRepay, borrow_value_usd * 0.15);
    steps.push({
      step: i + 1,
      action: 'REPAY_AAVE_BORROW',
      amount_usd: stepAmount.toFixed(2),
      expected_health_factor_after: ((current_health_factor + (stepAmount / borrow_value_usd))).toFixed(2),
      gas_cost_usd: 40,
      time_between_steps_minutes: i === 0 ? 0 : 5, // Spread steps over time
    });
    remainingRepay -= stepAmount;
  }

  const totalGasCost = steps.length * 40;
  const savingsVsPanic = (borrow_value_usd * 0.05).toFixed(2); // Avoid 5% panic exit slippage

  return {
    current_situation: {
      borrow_value_usd,
      current_health_factor,
      target_health_factor,
      repayment_needed_usd: repaymentNeeded.toFixed(2),
    },
    deleverage_plan: {
      total_steps: steps.length,
      steps,
    },
    cost_analysis: {
      total_gas_cost_usd: totalGasCost.toFixed(2),
      slippage_avoided_usd: savingsVsPanic,
      net_savings_usd: (parseFloat(savingsVsPanic) - totalGasCost).toFixed(2),
    },
    timing: {
      estimated_completion_minutes: steps.length * 5,
      start_immediately: true,
    },
    recommendation: 'EXECUTE_STEPWISE_PLAN',
  };
}
