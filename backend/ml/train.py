
import json
import math
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

from xgboost import XGBRegressor


# ==========================================
# 1. FILE PATHS
# ==========================================

BASE_DIR = Path(__file__).resolve().parent

DATA_PATH = (
    BASE_DIR.parent / "data" / "training_data.csv"
)

MODEL_PATH = BASE_DIR / "model.joblib"
METRICS_PATH = BASE_DIR / "metrics.json"


# ==========================================
# 2. LOAD DATASET
# ==========================================

df = pd.read_csv(DATA_PATH)

print("\nDataset shape:", df.shape)
print("\nFirst five records:")
print(df.head())

print("\nMissing values:")
print(df.isnull().sum())


# ==========================================
# 3. DEFINE FEATURES AND TARGET
# ==========================================

categorical_features = [
    "city",
    "hospital_category",
    "treatment",
    "room_category"
]

numerical_features = [
    "stay_days"
]

features = (
    categorical_features + numerical_features
)

target = "total_cost"

df = df.dropna(subset=[target])

X = df[features].copy()
y = df[target].copy()


# ==========================================
# 4. SPLIT DATASET
# ==========================================

# 70% training
# 15% calibration
# 15% testing

X_train, X_temp, y_train, y_temp = (
    train_test_split(
        X,
        y,
        test_size=0.30,
        random_state=42
    )
)

X_cal, X_test, y_cal, y_test = (
    train_test_split(
        X_temp,
        y_temp,
        test_size=0.50,
        random_state=42
    )
)

print("\nDataset split:")
print("Training:", len(X_train))
print("Calibration:", len(X_cal))
print("Testing:", len(X_test))


# ==========================================
# 5. PREPROCESSING PIPELINE
# ==========================================

def create_preprocessor():

    categorical_pipeline = Pipeline([
        (
            "imputer",
            SimpleImputer(strategy="most_frequent")
        ),
        (
            "encoder",
            OneHotEncoder(
                handle_unknown="ignore"
            )
        )
    ])

    numerical_pipeline = Pipeline([
        (
            "imputer",
            SimpleImputer(strategy="median")
        )
    ])

    return ColumnTransformer([
        (
            "categorical",
            categorical_pipeline,
            categorical_features
        ),
        (
            "numerical",
            numerical_pipeline,
            numerical_features
        )
    ])


# ==========================================
# 6. BASELINE MODEL
# ==========================================

baseline = Pipeline([
    (
        "preprocessor",
        create_preprocessor()
    ),
    (
        "model",
        LinearRegression()
    )
])

baseline.fit(X_train, y_train)

baseline_predictions = np.maximum(
    baseline.predict(X_test),
    0
)


# ==========================================
# 7. XGBOOST MODEL
# ==========================================

model = Pipeline([
    (
        "preprocessor",
        create_preprocessor()
    ),
    (
        "model",
        XGBRegressor(
            objective="reg:squarederror",
            n_estimators=300,
            max_depth=5,
            learning_rate=0.05,
            subsample=0.85,
            colsample_bytree=0.85,
            reg_lambda=1.0,
            random_state=42,
            n_jobs=-1
        )
    )
])

print("\nTraining XGBoost...")

model.fit(X_train, y_train)

predictions = np.maximum(
    model.predict(X_test),
    0
)


# ==========================================
# 8. MODEL EVALUATION
# ==========================================

def evaluate(y_true, y_pred):

    return {
        "MAE": float(
            mean_absolute_error(y_true, y_pred)
        ),

        "RMSE": float(
            np.sqrt(
                mean_squared_error(
                    y_true,
                    y_pred
                )
            )
        ),

        "R2": float(
            r2_score(y_true, y_pred)
        )
    }


baseline_metrics = evaluate(
    y_test,
    baseline_predictions
)

xgboost_metrics = evaluate(
    y_test,
    predictions
)

print("\nBASELINE RESULTS")

for key, value in baseline_metrics.items():
    print(f"{key}: {value:.4f}")


print("\nXGBOOST RESULTS")

for key, value in xgboost_metrics.items():
    print(f"{key}: {value:.4f}")


# ==========================================
# 9. CONFORMAL PREDICTION INTERVAL
# ==========================================

# Target marginal coverage: 90%

alpha = 0.10

cal_predictions = np.maximum(
    model.predict(X_cal),
    0
)

# Relative residuals allow intervals to
# scale with the predicted treatment cost.

cal_scale = np.maximum(
    cal_predictions,
    1000
)

residuals = (
    np.abs(
        y_cal.to_numpy() - cal_predictions
    ) / cal_scale
)

n = len(residuals)

rank = math.ceil(
    (n + 1) * (1 - alpha)
)

rank = min(rank, n)

q_hat = float(
    np.sort(residuals)[rank - 1]
)


# ==========================================
# 10. TEST INTERVAL COVERAGE
# ==========================================

test_scale = np.maximum(
    predictions,
    1000
)

lower = np.maximum(
    0,
    predictions - q_hat * test_scale
)

upper = (
    predictions + q_hat * test_scale
)

actual = y_test.to_numpy()

coverage = float(
    np.mean(
        (actual >= lower) &
        (actual <= upper)
    )
)

average_width = float(
    np.mean(upper - lower)
)

print("\nPREDICTION INTERVAL RESULTS")

print("Target coverage: 90%")

print(
    f"Actual test coverage: "
    f"{coverage * 100:.2f}%"
)

print(
    f"Average interval width: "
    f"Rs. {average_width:.2f}"
)


# ==========================================
# 11. SAVE MODEL AND METADATA
# ==========================================

allowed_values = {
    col: sorted(
        X_train[col].dropna().unique().tolist()
    )
    for col in categorical_features
}

model_artifact = {
    "model": model,
    "features": features,
    "allowed_values": allowed_values,
    "stay_days_min": int(
        X_train["stay_days"].min()
    ),
    "stay_days_max": int(
        X_train["stay_days"].max()
    ),
    "q_hat": q_hat,
    "alpha": alpha,
    "source_type": "synthetic"
}

joblib.dump(
    model_artifact,
    MODEL_PATH
)


# ==========================================
# 12. SAVE EVALUATION METRICS
# ==========================================

metrics = {
    "baseline": baseline_metrics,
    "xgboost": xgboost_metrics,

    "prediction_interval": {
        "target_coverage": 1 - alpha,
        "test_coverage": coverage,
        "average_width": average_width,
        "q_hat": q_hat
    },

    "dataset": {
        "total_records": len(df),
        "training_records": len(X_train),
        "calibration_records": len(X_cal),
        "testing_records": len(X_test),
        "source_type": "synthetic"
    }
}

with open(
    METRICS_PATH,
    "w",
    encoding="utf-8"
) as file:

    json.dump(
        metrics,
        file,
        indent=4
    )


print("\nModel saved:", MODEL_PATH)
print("Metrics saved:", METRICS_PATH)

print("\nTRAINING COMPLETED SUCCESSFULLY")
