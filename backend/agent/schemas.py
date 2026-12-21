from typing import Literal, Optional
from pydantic import BaseModel, Field, ConfigDict

class PatientRequirements(BaseModel):
    intent: Literal['healthcare_plan','hospital_search','cost_estimation','specialty_guidance','general_information','emergency','unsupported']
    city: Optional[str] = Field(default=None, max_length=100)
    treatment: Optional[str] = Field(default=None, max_length=150)
    specialty: Optional[str] = Field(default=None, max_length=100)
    budget: Optional[int] = Field(default=None, ge=0, le=100000000)
    hospital_category: Optional[Literal['government','private','trust']] = None
    room_category: Optional[Literal['general','semi_private','private']] = None
    stay_days: Optional[int] = Field(default=None, ge=0, le=365)
    language: Literal['english','hindi','hinglish'] = 'english'
    emergency: bool = False
    emergency_reason: Optional[str] = Field(default=None, max_length=300)

class ConversationMessage(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    role: Literal['user','assistant']
    content: str = Field(min_length=1, max_length=6000)

class ChatRequest(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    query: str = Field(min_length=2, max_length=3000)
    history: list[ConversationMessage] = Field(default_factory=list, max_length=10)
