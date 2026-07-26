import requests
import time
from sqlalchemy.orm import Session
from .. import models, schemas
from ..crud import create_attempt

def fetch_recent_submissions(username, max_retries=3):
    url = "https://leetcode.com/graphql"
    query = """
    query recentAcSubmissions($username: String!, $limit: Int!) {
      recentAcSubmissionList(username: $username, limit: $limit) {
        id
        title
        titleSlug
        timestamp
      }
    }
    """
    variables = {"username": username, "limit": 15}
    payload = {"query": query, "variables": variables}
    headers = {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0"
    }

    retries = 0
    backoff_time = 2

    while retries <= max_retries:
        try:
            response = requests.post(url, json=payload, headers=headers)
            if response.status_code == 429:
                time.sleep(backoff_time)
                retries += 1
                backoff_time *= 2
                continue
            response.raise_for_status()
            data = response.json()
            if "errors" in data:
                return []
            submissions = data.get("data", {}).get("recentAcSubmissionList", [])
            if not submissions:
                return []
            return submissions
        except Exception:
            break
    return []

def sync_leetcode_submissions(db: Session, username: str):
    submissions = fetch_recent_submissions(username)
    synced_count = 0
    for sub in submissions:
        slug = sub.get("titleSlug")
        if not slug:
            continue
            
        problem = db.query(models.Problem).filter(models.Problem.leetcode_slug == slug).first()
        if problem:
            # Create attempt if it doesn't already exist for this timestamp
            # We don't have exactly timestamp matching, just creating a new attempt for now
            # In a real app we'd convert the JS timestamp to datetime and avoid duplicates
            
            attempt = schemas.AttemptCreate(
                problem_id=problem.id,
                solved_bool=True,
                explanation_text="Synced from LeetCode",
                explanation_score=None
            )
            create_attempt(db, attempt)
            synced_count += 1
            
    return synced_count
