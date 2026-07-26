from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date
from typing import Optional, List
from . import models, schemas

def get_problems(db: Session, pattern: Optional[str] = None, company: Optional[str] = None):
    query = db.query(models.Problem)
    if pattern:
        query = query.join(models.Problem.patterns).filter(models.Pattern.name == pattern)
    if company:
        query = query.join(models.Problem.companies).filter(models.CompanyTag.company_name == company)
    return query.all()

def create_attempt(db: Session, attempt: schemas.AttemptCreate, user_id: str):
    db_attempt = models.Attempt(
        user_id=user_id,
        problem_id=attempt.problem_id,
        solved_bool=attempt.solved_bool,
        explanation_text=attempt.explanation_text,
        explanation_score=attempt.explanation_score
    )
    db.add(db_attempt)
    db.commit()
    db.refresh(db_attempt)
    return db_attempt

def get_review_queue(db: Session, user_id: str):
    # Returns patterns due today or earlier for a specific user
    today = date.today()
    schedules = db.query(models.ReviewSchedule).filter(
        models.ReviewSchedule.user_id == user_id,
        models.ReviewSchedule.next_review_date <= today
    ).all()
    
    queue = []
    for sched in schedules:
        pattern = sched.pattern
        problems = db.query(models.Problem).join(models.Problem.patterns).filter(
            models.Pattern.id == pattern.id
        ).all()
        
        queue.append(schemas.ReviewQueueItem(
            pattern_id=pattern.id,
            pattern_name=pattern.name,
            next_review_date=sched.next_review_date,
            interval_days=sched.interval_days,
            ease_factor=sched.ease_factor,
            problems_to_review=[
                schemas.ProblemResponse.model_validate(p) for p in problems
            ]
        ))
    return queue

def update_review_schedule(db: Session, user_id: str, pattern_id: int, score: int):
    # SM-2 inspired spacing logic scoped to user
    sched = db.query(models.ReviewSchedule).filter(
        models.ReviewSchedule.user_id == user_id, 
        models.ReviewSchedule.pattern_id == pattern_id
    ).first()
    
    if not sched:
        # Create a new schedule if it doesn't exist
        sched = models.ReviewSchedule(user_id=user_id, pattern_id=pattern_id)
        db.add(sched)
        db.commit()
        db.refresh(sched)

    if score < 3:
        # Reset interval on poor score
        sched.interval_days = 1
        sched.ease_factor = max(1.3, sched.ease_factor - 0.2)
    else:
        # Increase interval based on ease factor
        sched.interval_days = max(1, int(sched.interval_days * sched.ease_factor))
        if score == 5:
            sched.ease_factor += 0.1
        elif score == 3:
            sched.ease_factor -= 0.14
            
    import datetime
    sched.next_review_date = date.today() + datetime.timedelta(days=sched.interval_days)
    
    db.commit()
    db.refresh(sched)
    return sched

def get_learning_path(db: Session, user_id: str):
    phases = db.query(models.LearningPhase).order_by(models.LearningPhase.order).all()
    progress_records = db.query(models.UserPhaseProgress).filter(
        models.UserPhaseProgress.user_id == user_id
    ).all()
    progress_map = {p.phase_id: p for p in progress_records}
    
    result = []
    for phase in phases:
        prog = progress_map.get(phase.id)
        result.append(schemas.LearningPhaseResponse(
            id=phase.id,
            name=phase.name,
            order=phase.order,
            required_patterns=phase.required_patterns,
            percent_complete=prog.percent_complete if prog else 0,
            unlocked_bool=prog.unlocked_bool if prog else (phase.order == 1) # First phase unlocked by default
        ))
    return result
