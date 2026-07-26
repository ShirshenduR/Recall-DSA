import os
from groq import Groq
from pydantic import BaseModel

class GradeResult(BaseModel):
    score: int
    feedback: str

def grade_explanation(problem_title: str, user_explanation: str) -> GradeResult:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return GradeResult(score=3, feedback="GROQ_API_KEY not found. Default score applied.")

    client = Groq(api_key=api_key)
    
    system_prompt = """
    You are an expert software engineer grading a student's explanation for a data structures and algorithms problem.
    Given the problem title and the student's explanation, grade their understanding from 1 to 5.
    1 = Completely incorrect or irrelevant
    2 = Major flaws in logic or missing core concepts
    3 = Partially correct but lacking optimization or clear explanation
    4 = Mostly correct, good understanding, minor details missing
    5 = Perfect understanding, clear logic, optimal approach mentioned
    
    Respond in the exact following format:
    Score: <1-5>
    Feedback: <1-2 sentences of concise feedback>
    """
    
    prompt = f"Problem: {problem_title}\nStudent Explanation: {user_explanation}"
    
    try:
        response = client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            model="llama3-8b-8192",
            max_tokens=150,
            temperature=0.2
        )
        
        content = response.choices[0].message.content.strip()
        
        # Parse the output
        lines = content.split('\n')
        score = 3
        feedback = "Could not parse LLM response."
        
        for line in lines:
            if line.startswith("Score:"):
                try:
                    score = int(line.split(":")[1].strip())
                except ValueError:
                    pass
            elif line.startswith("Feedback:"):
                feedback = line.split(":", 1)[1].strip()
                
        return GradeResult(score=score, feedback=feedback)
    except Exception as e:
        return GradeResult(score=3, feedback=f"Error calling Groq API: {str(e)}")
