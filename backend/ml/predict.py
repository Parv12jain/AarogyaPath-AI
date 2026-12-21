
import math
from pathlib import Path
from functools import lru_cache

import joblib
import pandas as pd


BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "model.joblib"


# ==========================================
# 1. LOAD TRAINED MODEL
# ==========================================

@lru_cache(maxsize=1)
def load_model():

    if not MODEL_PATH.exists():

        raise FileNotFoundError(
            "Model not found. Run train.py first."
        )

    return joblib.load(MODEL_PATH)


# ==========================================
# 2. PREDICTION FUNCTION
# ==========================================

def predict_cost(
    city: str,
    hospital_category: str,
    treatment: str,
    room_category: str,
    stay_days: int
):

    artifact = load_model()

    model = artifact["model"]

    q_hat = artifact["q_hat"]

    input_data = {
        "city": city.strip(),
        "hospital_category": (
            hospital_category.strip()
        ),
        "treatment": treatment.strip(),
        "room_category": (
            room_category.strip()
        ),
        "stay_days": stay_days
    }


    # ======================================
    # 3. VALIDATE CATEGORICAL INPUTS
    # ======================================

    for field, allowed in (
        artifact["allowed_values"].items()
    ):

        lookup = {
            value.casefold(): value
            for value in allowed
        }

        user_value = (
            input_data[field].casefold()
        )

        if user_value not in lookup:

            raise ValueError(
                f"Unsupported {field}: "
                f"{input_data[field]}. "
                f"Allowed values: {allowed}"
            )

        input_data[field] = lookup[user_value]


    # ======================================
    # 4. VALIDATE NUMERICAL INPUT
    # ======================================

    minimum = artifact["stay_days_min"]
    maximum = artifact["stay_days_max"]

    if (
        not isinstance(stay_days, int)
        or isinstance(stay_days, bool)
        or not minimum <= stay_days <= maximum
    ):

        raise ValueError(
            f"stay_days must be an integer "
            f"between {minimum} and {maximum}"
        )


    # ======================================
    # 5. CONVERT TO DATAFRAME
    # ======================================

    input_df = pd.DataFrame(
        [input_data],
        columns=artifact["features"]
    )


    # ======================================
    # 6. GENERATE PREDICTION
    # ======================================

    prediction = max(
        0.0,
        float(
            model.predict(input_df)[0]
        )
    )

    scale = max(
        prediction,
        1000
    )

    lower = max(
        0,
        prediction - q_hat * scale
    )

    upper = (
        prediction + q_hat * scale
    )


    # ======================================
    # 7. RETURN STRUCTURED RESPONSE
    # ======================================

    return {
        "city": input_data["city"],

        "hospital_category": (
            input_data["hospital_category"]
        ),

        "treatment": input_data["treatment"],

        "room_category": (
            input_data["room_category"]
        ),

        "stay_days": stay_days,

        "estimated_cost": round(prediction),

        "lower_estimate": math.floor(lower),

        "upper_estimate": math.ceil(upper),

        "target_interval_coverage": (
            1 - artifact["alpha"]
        ),

        "currency": "INR",

        "source_type": "synthetic",

        "disclaimer": (
            "Indicative estimate based on "
            "synthetic training data. "
            "Actual medical expenses may vary. "
            "Confirm prices with the hospital."
        )
    }


# ==========================================
# 8. TEST PREDICTION
# ==========================================

if __name__ == "__main__":

    import json

    result = predict_cost(
        city="Sagar",
        hospital_category="government",
        treatment="Gallbladder surgery",
        room_category="general",
        stay_days=2
    )

    print(
        json.dumps(
            result,
            indent=4
        )
    )
