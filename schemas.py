from typing import Literal

from pydantic import BaseModel, Field, field_validator


class TripInterests(BaseModel):
    cultural: bool = False
    natural: bool = False
    halal_friendly: bool = False
    spiritual: bool = False


class TripRequest(BaseModel):
    origin: str | None = None
    preferred_regions: list[str] = Field(default_factory=list)
    # Kept for clients built against the Phase 1 schema.
    destination_region: str | None = None
    duration_days: int = Field(default=5, ge=1, le=30)
    travelers_count: int = Field(default=1, ge=1, le=30)
    budget_level: Literal["economic", "moderate", "premium"] = "moderate"
    interests: TripInterests = Field(default_factory=TripInterests)
    halal_priority: bool = False
    spiritual_focus: bool = False
    language: Literal["fr", "ar", "en"] = "fr"
    custom_notes: str = Field(default="", max_length=1200)

    @field_validator("preferred_regions")
    @classmethod
    def clean_regions(cls, regions: list[str]) -> list[str]:
        return [region.strip() for region in regions if region.strip()]


class GeoparkProjectInfo(BaseModel):
    name: str
    status: str
    scope: list[str] = Field(default_factory=list)
    contemplative_experience: str = ""
    reference_url: str | None = None


class ResearchInsight(BaseModel):
    source_title: str
    evidence_status: str
    planning_note: str
    limitation: str


class HeritageQuiz(BaseModel):
    question: str
    options: list[str] = Field(default_factory=list)
    correct_answer_index: int = Field(ge=0)
    explanation: str


class HeritageChallenge(BaseModel):
    id: str
    title: str
    status_note: str
    introduction: str
    missions: list[str] = Field(default_factory=list)
    quiz: HeritageQuiz
    completion_message: str


class DestinationRecommendation(BaseModel):
    name: str
    region: str
    lat: float | None = None
    lng: float | None = None
    highlights: list[str] = Field(default_factory=list)
    heritage_tags: list[str] = Field(default_factory=list)
    halal_notes: str = ""
    spiritual_notes: str = ""
    best_season: str = ""
    geopark_project: GeoparkProjectInfo | None = None
    research_insights: list[ResearchInsight] = Field(default_factory=list)
    heritage_challenge: HeritageChallenge | None = None


class BudgetBreakdown(BaseModel):
    accommodation: float = 0
    transport: float = 0
    food: float = 0
    activities: float = 0


class BudgetEstimate(BaseModel):
    currency: Literal["MAD"] = "MAD"
    total_estimated_mad: float = Field(ge=0)
    daily_average_mad: float = Field(ge=0)
    breakdown: BudgetBreakdown
    assumptions: list[str] = Field(default_factory=list)


class ItineraryDay(BaseModel):
    day_number: int = Field(ge=1)
    city_or_area: str
    lat: float | None = None
    lng: float | None = None
    title: str
    morning: list[str] = Field(default_factory=list)
    afternoon: list[str] = Field(default_factory=list)
    evening: list[str] = Field(default_factory=list)
    logistics_note: str = ""


class TravelBotResponse(BaseModel):
    summary: str
    destinations: list[DestinationRecommendation] = Field(default_factory=list)
    budget: BudgetEstimate | None = None
    itinerary: list[ItineraryDay] = Field(default_factory=list)
    next_steps: list[str] = Field(default_factory=list)


class ChatRequest(BaseModel):
    question_id: str
