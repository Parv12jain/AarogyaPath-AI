from typing import TypedDict, Any


class HealthcareState(TypedDict, total=False):

    query: str

    intent: str

    requirements: dict[str, Any]

    emergency: bool

    emergency_reason: str | None

    hospitals: list[dict[str, Any]]

    predictions: list[dict[str, Any]]

    recommendations: list[dict[str, Any]]

    assumptions: list[str]

    response: str

    error: str | None

    status: str

    history: list[dict[str, str]]