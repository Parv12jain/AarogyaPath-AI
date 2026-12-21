
from typing import Literal
from pydantic import BaseModel, Field


class OptimizationRequest(BaseModel):

    city: str

    treatment: str

    budget: int = Field(gt=0)

    hospital_category: Literal[
        "all",
        "government",
        "private",
        "trust"
    ] = "all"

    room_category: Literal[
        "all",
        "general",
        "semi_private",
        "private"
    ] = "all"

    stay_days: int | None = Field(
        default=None,
        ge=0
    )

    include_other_cities: bool = False

    travel_budget_per_other_city: int = Field(
        default=0,
        ge=0
    )

    max_results: int = Field(
        default=10,
        ge=1,
        le=50
    )
