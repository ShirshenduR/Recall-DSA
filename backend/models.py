from sqlalchemy import Column, Integer, String, Boolean, DateTime, Date, Float, ForeignKey, Table, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, date
try:
    from .database import Base
except ImportError:
    from database import Base

problem_patterns = Table(
    "problem_patterns",
    Base.metadata,
    Column("problem_id", Integer, ForeignKey("problems.id", ondelete="CASCADE"), primary_key=True),
    Column("pattern_id", Integer, ForeignKey("patterns.id", ondelete="CASCADE"), primary_key=True)
)

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, index=True) # Assuming UUID/String from Supabase
    email = Column(String, unique=True, index=True)
    
    attempts = relationship("Attempt", back_populates="user")
    review_schedules = relationship("ReviewSchedule", back_populates="user")
    phase_progress = relationship("UserPhaseProgress", back_populates="user")

class Problem(Base):
    __tablename__ = "problems"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    leetcode_slug = Column(String, unique=True, nullable=False)
    title = Column(String, nullable=False)
    difficulty = Column(String)
    url = Column(String)

    patterns = relationship("Pattern", secondary="problem_patterns", back_populates="problems")
    companies = relationship("CompanyTag", secondary="problem_companies", back_populates="problems")
    attempts = relationship("Attempt", back_populates="problem")

class Pattern(Base):
    __tablename__ = "patterns"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(String)

    problems = relationship("Problem", secondary="problem_patterns", back_populates="patterns")
    review_schedules = relationship("ReviewSchedule", back_populates="pattern")

class CompanyTag(Base):
    __tablename__ = "company_tags"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    company_name = Column(String, unique=True, nullable=False)

    problems = relationship("Problem", secondary="problem_companies", back_populates="companies")

class ProblemCompany(Base):
    __tablename__ = "problem_companies"

    problem_id = Column(Integer, ForeignKey("problems.id", ondelete="CASCADE"), primary_key=True)
    company_id = Column(Integer, ForeignKey("company_tags.id", ondelete="CASCADE"), primary_key=True)
    frequency_rank = Column(Integer)

class Attempt(Base):
    __tablename__ = "attempts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    problem_id = Column(Integer, ForeignKey("problems.id", ondelete="CASCADE"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    solved_bool = Column(Boolean, nullable=False)
    explanation_text = Column(String)
    explanation_score = Column(Integer)

    user = relationship("User", back_populates="attempts")
    problem = relationship("Problem", back_populates="attempts")

class ReviewSchedule(Base):
    __tablename__ = "review_schedule"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    pattern_id = Column(Integer, ForeignKey("patterns.id", ondelete="CASCADE"), nullable=False)
    next_review_date = Column(Date, nullable=False, default=date.today)
    interval_days = Column(Integer, nullable=False, default=1)
    ease_factor = Column(Float, nullable=False, default=2.5)

    user = relationship("User", back_populates="review_schedules")
    pattern = relationship("Pattern", back_populates="review_schedules")

class LearningPhase(Base):
    __tablename__ = "learning_phases"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)
    order = Column(Integer, nullable=False)
    required_patterns = Column(JSON, nullable=False) # JSON array of pattern names

    progress = relationship("UserPhaseProgress", back_populates="phase")

class UserPhaseProgress(Base):
    __tablename__ = "user_phase_progress"
    
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    phase_id = Column(Integer, ForeignKey("learning_phases.id", ondelete="CASCADE"), primary_key=True)
    percent_complete = Column(Integer, default=0)
    unlocked_bool = Column(Boolean, default=False)
    
    user = relationship("User", back_populates="phase_progress")
    phase = relationship("LearningPhase", back_populates="progress")
