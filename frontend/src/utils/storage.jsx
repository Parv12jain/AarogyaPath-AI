
const STORAGE_KEY = "aarogyapath_plans";

export function getPlans() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function savePlans(plans) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(plans)
  );
}

export function saveHealthcarePlan(scenario, budget) {
  const plans = getPlans();

  const newPlan = {
    id: crypto.randomUUID(),

    treatment: scenario.treatment,

    hospital_name: scenario.hospital_name,

    city: scenario.city,

    hospital_category: scenario.hospital_category,

    room_category: scenario.room_category,

    budget: budget,

    estimated_cost: scenario.catalog_total,

    lower_estimate: scenario.lower_estimate,

    upper_estimate: scenario.upper_estimate,

    cost_breakdown: scenario.cost_breakdown,

    created_at: new Date().toISOString(),

    expenses: [],

    source_type: "synthetic",
  };

  savePlans([newPlan, ...plans]);

  return newPlan;
}
