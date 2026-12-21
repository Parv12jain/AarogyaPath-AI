
def analyze_budget(
    budget: int,
    catalog_cost: int,
    lower_estimate: int,
    estimated_cost: int,
    upper_estimate: int
):

    if upper_estimate <= budget:

        risk_level = "within_interval_budget"

        risk_score = 0

        explanation = (
            "The entire model prediction interval "
            "fits within the available budget."
        )

    elif lower_estimate > budget:

        risk_level = "above_budget"

        risk_score = 2

        explanation = (
            "Even the lower model estimate "
            "exceeds the available budget."
        )

    else:

        risk_level = "potential_overrun"

        risk_score = 1

        explanation = (
            "The prediction interval crosses "
            "the available budget."
        )

    return {

        "risk_level": risk_level,

        "risk_score": risk_score,

        "risk_explanation": explanation,

        "catalog_within_budget": (
            catalog_cost <= budget
        ),

        "catalog_remaining_budget": (
            budget - catalog_cost
        ),

        "estimated_remaining_budget": (
            budget - estimated_cost
        ),

        "catalog_shortfall": max(
            0,
            catalog_cost - budget
        ),

        "upper_estimate_shortfall": max(
            0,
            upper_estimate - budget
        ),

        "additional_budget_for_upper_estimate": max(
            0,
            upper_estimate - budget
        )
    }
