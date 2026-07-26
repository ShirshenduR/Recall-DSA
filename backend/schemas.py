from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, date

class UserBase(BaseModel):
    id: str
    email: str

class UserResponse(UserBase):
    pass

    class Config:
        from_attributes = True

class AttemptCreate(BaseModel):
    problem_id: int
    solved_bool: bool
    explanation_text: Optional[str] = None
    explanation_score: Optional[int] = None

class AttemptResponse(AttemptCreate):
    id: int
    user_id: str
    timestamp: datetime

    class Config:
        from_attributes = True

class GradeRequest(BaseModel):
    problem_id: int
    explanation_text: str

class GradeResponse(BaseModel):
    score: int
    feedback: str

class ProblemResponse(BaseModel):
    id: int
    leetcode_slug: str
    title: str
    difficulty: Optional[str] = None
    url: Optional[str] = None

    class Config:
        from_attributes = True

class ReviewQueueItem(BaseModel):
    pattern_id: int
    pattern_name: str
    next_review_date: date
    interval_days: int
    ease_factor: float
    problems_to_review: List[ProblemResponse]

class SyncRequest(BaseModel):
    username: str

class LearningPhaseResponse(BaseModel):
    id: int
    name: str
    order: int
    required_patterns: List[str]
    percent_complete: int
    unlocked_bool: bool

    class Config:
        from_attributes = True
