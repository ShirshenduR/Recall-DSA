from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from .. import schemas, crud, models
from ..database import get_db
from ..services.leetcode import sync_leetcode_submissions
from ..services.llm import grade_explanation
from .auth import get_current_user

router = APIRouter()

@router.get("/learning-path", response_model=List[schemas.LearningPhaseResponse])
def get_learning_path(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return crud.get_learning_path(db, current_user.id)

@router.get("/problems", response_model=List[schemas.ProblemResponse])
def get_problems(
    pattern: Optional[str] = None, 
    company: Optional[str] = None, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Depending on requirements, we might want to attach is_solved based on user attempts here, 
    # but for now we just scope access and return problems
    problems = crud.get_problems(db, pattern=pattern, company=company)
    return problems

@router.post("/attempts", response_model=schemas.AttemptResponse)
def log_attempt(
    attempt: schemas.AttemptCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Verify problem exists
    prob = db.query(models.Problem).filter(models.Problem.id == attempt.problem_id).first()
    if not prob:
        raise HTTPException(status_code=404, detail="Problem not found")
        
    created = crud.create_attempt(db, attempt, current_user.id)
    
    # If the attempt has a score, and the problem belongs to patterns, update schedule
    if attempt.explanation_score is not None:
        for pattern in prob.patterns:
            crud.update_review_schedule(db, current_user.id, pattern.id, attempt.explanation_score)
            
    return created

@router.post("/sync-leetcode")
def sync_leetcode(
    req: schemas.SyncRequest, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Assuming sync_leetcode_submissions scopes its data or we pass user_id down
    count = sync_leetcode_submissions(db, req.username)
    return {"message": f"Successfully synced {count} submissions for {req.username} to user {current_user.id}"}

@router.get("/review-queue", response_model=List[schemas.ReviewQueueItem])
def get_review_queue(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return crud.get_review_queue(db, current_user.id)

@router.post("/grade-explanation", response_model=schemas.GradeResponse)
def grade_explanation_endpoint(
    req: schemas.GradeRequest, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    prob = db.query(models.Problem).filter(models.Problem.id == req.problem_id).first()
    if not prob:
        raise HTTPException(status_code=404, detail="Problem not found")
        
    result = grade_explanation(prob.title, req.explanation_text)
    
    # Automatically log the graded attempt
    attempt = schemas.AttemptCreate(
        problem_id=req.problem_id,
        solved_bool=True if result.score >= 3 else False,
        explanation_text=req.explanation_text,
        explanation_score=result.score
    )
    # Log directly rather than calling the endpoint function to avoid duplicate dependencies issue
    log_attempt(attempt, db, current_user)
    
    return schemas.GradeResponse(score=result.score, feedback=result.feedback)
