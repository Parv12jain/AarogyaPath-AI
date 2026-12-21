
def analyze_financial_risk(
    catalog_total,
    budget,
    prediction=None
):
    prediction = prediction or {}

    estimated = prediction.get("estimated_cost")
    lower = prediction.get("lower_estimate")
    upper = prediction.get("upper_estimate")

    analysis = {
        "budget": budget,
        "catalog_total": catalog_total,
        "estimated_cost": estimated,
        "lower_estimate": lower,
        "upper_estimate": upper,
        "catalog_within_budget": None,
        "budget_utilization": None,
        "remaining_budget": None,
        "budget_shortfall": None,
        "additional_budget_for_upper_estimate": None,
        "risk_level": "unknown",
        "risk_explanation": "",
    }

    if budget is None:
        analysis["risk_explanation"] = (
            "Provide a budget to evaluate affordability."
        )
        return analysis

    analysis["catalog_within_budget"] = (
        catalog_total <= budget
    )

    analysis["remaining_budget"] = budget - catalog_total

    analysis["budget_shortfall"] = max(
        0, catalog_total - budget
    )

    if budget > 0:
        analysis["budget_utilization"] = round(
            catalog_total / budget * 100, 2
        )

    if upper is not None:
        analysis["additional_budget_for_upper_estimate"] = max(
            0, upper - budget
        )

    if catalog_total > budget:
        analysis["risk_level"] = "high"
        analysis["risk_explanation"] = (
            f"Catalog medical cost exceeds your budget "
            f"by Rs. {catalog_total - budget:,}."
        )

    elif lower is None or upper is None:
        analysis["risk_level"] = "unknown"
        analysis["risk_explanation"] = (
            "Catalog cost fits your budget, but ML "
            "uncertainty estimates are unavailable."
        )

    elif lower > budget:
        analysis["risk_level"] = "high"
        analysis["risk_explanation"] = (
            "Catalog cost fits your budget, but the "
            "entire ML prediction interval exceeds it."
        )

    elif upper > budget:
        analysis["risk_level"] = "moderate"
        analysis["risk_explanation"] = (
            "Catalog cost fits your budget, but the "
            f"upper ML estimate exceeds it by "
            f"Rs. {upper - budget:,}."
        )

    else:
        analysis["risk_level"] = "low"
        analysis["risk_explanation"] = (
            "Both catalog cost and the ML prediction "
            "interval fit within your budget."
        )

    return analysis
