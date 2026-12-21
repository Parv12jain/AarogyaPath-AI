
from langgraph.graph import StateGraph, START, END

from backend.agent.state import HealthcareState

from backend.agent.nodes import (
    safety_check,
    extract_requirements,
    emergency_response,
    general_response,
    retrieve_hospitals,
    predict_costs,
    rank_options,
    generate_response
)

from backend.agent.routers import (
    safety_router,
    intent_router,
    retrieval_router
)


def build_graph():

    builder = StateGraph(HealthcareState)

    # Add nodes.

    builder.add_node(
        "safety_check",
        safety_check
    )

    builder.add_node(
        "extract_requirements",
        extract_requirements
    )

    builder.add_node(
        "emergency_response",
        emergency_response
    )

    builder.add_node(
        "general_response",
        general_response
    )

    builder.add_node(
        "retrieve_hospitals",
        retrieve_hospitals
    )

    builder.add_node(
        "predict_costs",
        predict_costs
    )

    builder.add_node(
        "rank_options",
        rank_options
    )

    builder.add_node(
        "generate_response",
        generate_response
    )

    # Starting edge.

    builder.add_edge(
        START,
        "safety_check"
    )

    # Safety routing.

    builder.add_conditional_edges(
        "safety_check",
        safety_router,
        {
            "emergency": "emergency_response",
            "extract": "extract_requirements"
        }
    )

    # Intent routing.

    builder.add_conditional_edges(
        "extract_requirements",
        intent_router,
        {
            "emergency": "emergency_response",
            "general": "general_response",
            "retrieve": "retrieve_hospitals"
        }
    )

    # Hospital retrieval routing.

    builder.add_conditional_edges(
        "retrieve_hospitals",
        retrieval_router,
        {
            "respond": "generate_response",
            "predict": "predict_costs",
            "rank": "rank_options"
        }
    )

    # Normal edges.

    builder.add_edge(
        "predict_costs",
        "rank_options"
    )

    builder.add_edge(
        "rank_options",
        "generate_response"
    )

    # Ending edges.

    builder.add_edge(
        "emergency_response",
        END
    )

    builder.add_edge(
        "general_response",
        END
    )

    builder.add_edge(
        "generate_response",
        END
    )

    return builder.compile()


healthcare_agent = build_graph()


def run_agent(
    query: str,
    history: list[dict[str, str]] | None = None
):
    return healthcare_agent.invoke({
        "query": query,
        "history": (history or [])[-10:],
        "emergency": False,
        "hospitals": [],
        "predictions": [],
        "recommendations": [],
        "assumptions": [],
        "error": None
    })

if __name__ == "__main__":

    import json

    query = input("Enter healthcare query: ")

    result = run_agent(query)

    print(
        json.dumps(
            result,
            indent=2,
            ensure_ascii=False,
            default=str
        )
    )
