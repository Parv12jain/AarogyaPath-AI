from backend.agent.state import HealthcareState

def safety_router(state: HealthcareState):
    return 'emergency' if state.get('emergency') or state.get('intent') == 'emergency' else 'extract'

def intent_router(state: HealthcareState):
    if state.get('emergency') or state.get('intent') == 'emergency':
        return 'emergency'
    if state.get('error'):
        return 'general'
    intent = state.get('intent')
    req = state.get('requirements', {})
    if intent not in ('healthcare_plan','hospital_search','cost_estimation') or not req.get('city'):
        return 'general'
    if intent in ('healthcare_plan','cost_estimation') and not req.get('treatment'):
        return 'general'
    return 'retrieve'

def retrieval_router(state: HealthcareState):
    if state.get('error') or not state.get('hospitals'):
        return 'respond'
    return 'predict' if state.get('requirements', {}).get('treatment') else 'rank'
