
from backend.optimizer.schemas import OptimizationRequest

from backend.optimizer.risk import analyze_budget

from backend.services.hospital_service import (
    get_cities,
    get_treatments,
    find_care_options
)

from backend.ml.predict import predict_cost


def optimize_healthcare(request: OptimizationRequest):

    # ======================================
    # 1. VALIDATE CITY AND TREATMENT
    # ======================================

    cities = get_cities()

    city_lookup = {
        city.casefold(): city
        for city in cities
    }

    preferred_city = city_lookup.get(
        request.city.strip().casefold()
    )

    if preferred_city is None:

        raise ValueError(
            "Unsupported city. Available cities: "
            + ", ".join(cities)
        )

    treatments = get_treatments()

    treatment_lookup = {
        item["name"].casefold(): item
        for item in treatments
    }

    treatment = treatment_lookup.get(
        request.treatment.strip().casefold()
    )

    if treatment is None:

        raise ValueError(
            "Treatment is not available "
            "in the prototype catalog."
        )

    stay_days = (
        request.stay_days
        if request.stay_days is not None
        else treatment["stay_days"]
    )

    # ======================================
    # 2. GENERATE SCENARIOS
    # ======================================

    selected_cities = [preferred_city]

    if request.include_other_cities:

        selected_cities += [
            city
            for city in cities
            if city != preferred_city
        ]

    room_categories = (
        ["general", "semi_private", "private"]
        if request.room_category == "all"
        else [request.room_category]
    )

    hospital_category = (
        None
        if request.hospital_category == "all"
        else request.hospital_category
    )

    scenarios = []

    prediction_cache = {}

    skipped_predictions = 0

    # ======================================
    # 3. RETRIEVE HOSPITAL OPTIONS
    # ======================================

    for city in selected_cities:

        for room in room_categories:

            hospitals = find_care_options(
                city=city,
                treatment=treatment["name"],
                hospital_category=hospital_category,
                room_category=room
            )

            for hospital in hospitals:

                category = hospital["category"]

                # ==========================
                # 4. ML COST PREDICTION
                # ==========================

                cache_key = (
                    city,
                    category,
                    treatment["name"],
                    room,
                    stay_days
                )

                if cache_key not in prediction_cache:

                    try:

                        prediction_cache[cache_key] = (
                            predict_cost(
                                city=city,
                                hospital_category=category,
                                treatment=treatment["name"],
                                room_category=room,
                                stay_days=stay_days
                            )
                        )

                    except ValueError:

                        prediction_cache[cache_key] = None

                prediction = prediction_cache[cache_key]

                if prediction is None:

                    skipped_predictions += 1

                    continue

                # ==========================
                # 5. TRAVEL ALLOWANCE
                # ==========================

                travel_cost = (
                    request.travel_budget_per_other_city
                    if city != preferred_city
                    else 0
                )

                medical_cost = int(
                    hospital["medical_total"]
                )

                catalog_total = (
                    medical_cost + travel_cost
                )

                predicted_total = (
                    prediction["estimated_cost"]
                    + travel_cost
                )

                lower_total = (
                    prediction["lower_estimate"]
                    + travel_cost
                )

                upper_total = (
                    prediction["upper_estimate"]
                    + travel_cost
                )

                # ==========================
                # 6. FINANCIAL RISK ANALYSIS
                # ==========================

                financial_analysis = analyze_budget(
                    budget=request.budget,
                    catalog_cost=catalog_total,
                    lower_estimate=lower_total,
                    estimated_cost=predicted_total,
                    upper_estimate=upper_total
                )

                scenario = {

                    "hospital_id": hospital["hospital_id"],

                    "hospital_name": hospital["hospital_name"],

                    "city": city,

                    "hospital_category": category,

                    "room_category": room,

                    "treatment": treatment["name"],

                    "specialty": treatment["specialty"],

                    "catalog_stay_days": hospital["stay_days"],

                    "simulated_stay_days": stay_days,

                    "medical_cost": medical_cost,

                    "travel_allowance": travel_cost,

                    "catalog_total": catalog_total,

                    "predicted_total": predicted_total,

                    "lower_estimate": lower_total,

                    "upper_estimate": upper_total,

                    "target_interval_coverage": (
                        prediction["target_interval_coverage"]
                    ),

                    "latitude": hospital["latitude"],

                    "longitude": hospital["longitude"],

                    "cost_breakdown": {

                        "consultation": hospital["consultation"],

                        "diagnostics": hospital["diagnostics"],

                        "procedure": hospital["procedure"],

                        "medicines": hospital["medicines"],

                        "room_cost": hospital["room_cost"],

                        "follow_up": hospital["follow_up"],

                        "travel_allowance": travel_cost
                    },

                    "financial_analysis": financial_analysis,

                    "source_type": "synthetic"
                }

                scenarios.append(scenario)

    # ======================================
    # 7. HANDLE EMPTY RESULTS
    # ======================================

    if not scenarios:

        return {

            "status": "no_results",

            "message": (
                "No matching scenarios with available "
                "ML predictions were found."
            ),

            "skipped_predictions": skipped_predictions,

            "scenarios": [],

            "source_type": "synthetic"
        }

    # ======================================
    # 8. FINANCIAL OPTIMIZATION AND RANKING
    # ======================================

    scenarios.sort(
        key=lambda item: (

            not item["financial_analysis"][
                "catalog_within_budget"
            ],

            item["financial_analysis"]["risk_score"],

            item["upper_estimate"],

            item["catalog_total"],

            item["city"] != preferred_city
        )
    )

    for rank, scenario in enumerate(
        scenarios,
        start=1
    ):

        scenario["rank"] = rank

    # ======================================
    # 9. GENERATE SUMMARY
    # ======================================

    affordable = [

        item for item in scenarios

        if item["financial_analysis"][
            "catalog_within_budget"
        ]
    ]

    interval_within_budget = [

        item for item in scenarios

        if item["financial_analysis"]["risk_level"]
        == "within_interval_budget"
    ]

    cheapest = min(
        scenarios,
        key=lambda item: item["catalog_total"]
    )

    most_expensive = max(
        scenarios,
        key=lambda item: item["catalog_total"]
    )

    assumptions = [

        "All facility and pricing data is synthetic.",

        "Ranking evaluates financial factors only.",

        "ML predictions are category-level estimates.",

        "Catalog costs use the standard catalog stay.",

        "Travel allowance is user supplied and is "
        "not an actual travel quotation."
    ]

    if stay_days != treatment["stay_days"]:

        assumptions.append(
            "Requested stay differs from the catalog stay. "
            "ML estimates use requested stay duration, "
            "but catalog totals remain unchanged."
        )

    if request.include_other_cities and (
        request.travel_budget_per_other_city == 0
    ):

        assumptions.append(
            "No additional travel allowance was provided "
            "for alternative cities."
        )

    # ======================================
    # 10. RETURN OPTIMIZED RESULTS
    # ======================================

    return {

        "status": "success",

        "preferred_city": preferred_city,

        "treatment": treatment["name"],

        "budget": request.budget,

        "simulated_stay_days": stay_days,

        "summary": {

            "total_scenarios": len(scenarios),

            "catalog_affordable_scenarios": len(
                affordable
            ),

            "interval_within_budget_scenarios": len(
                interval_within_budget
            ),

            "lowest_catalog_total": cheapest[
                "catalog_total"
            ],

            "highest_catalog_total": most_expensive[
                "catalog_total"
            ],

            "potential_cost_difference": (
                most_expensive["catalog_total"]
                - cheapest["catalog_total"]
            ),

            "cities_compared": sorted({
                item["city"]
                for item in scenarios
            }),

            "skipped_predictions": skipped_predictions
        },

        "top_financial_option": scenarios[0],

        "cheapest_option": cheapest,

        "scenarios": scenarios[:request.max_results],

        "assumptions": assumptions,

        "source_type": "synthetic",

        "disclaimer": (
            "Financial simulation only. "
            "Not a medical recommendation or verified "
            "hospital quotation. Consult qualified healthcare "
            "professionals and confirm actual costs."
        )
    }


# ==========================================
# COMMAND LINE TEST
# ==========================================

if __name__ == "__main__":

    import json

    request = OptimizationRequest(

        city="Sagar",

        treatment="Gallbladder surgery",

        budget=25000,

        hospital_category="all",

        room_category="all",

        include_other_cities=False,

        max_results=5
    )

    result = optimize_healthcare(request)

    print(
        json.dumps(
            result,
            indent=2,
            ensure_ascii=False
        )
    )
