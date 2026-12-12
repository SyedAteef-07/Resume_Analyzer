import re
from threading import BoundedSemaphore

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from sentence_transformers import SentenceTransformer

app = FastAPI(title="Resume Semantic Comparison")
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
inference_slot = BoundedSemaphore(1)


class AnalysisRequest(BaseModel):
    resumeText: str = Field(min_length=20, max_length=60000)
    jobDescription: str = Field(min_length=30, max_length=12000)


def passages(text, limit):
    chunks = []
    for line in re.split(r"[\r\n•]+", text):
        line = re.sub(r"^\s*(?:[-*–—]\s*|\d+[.)]\s+)", "", line)
        for sentence in re.split(r"(?<=[.!?])\s+(?=[A-Z])", line):
            words = sentence.split()
            for start in range(0, len(words), 64):
                passage = " ".join(words[start:start + 64])
                if len(passage) >= 12 and len(passage.split()) >= 2:
                    chunks.append(passage)
    return list(dict.fromkeys(chunks))[:limit]


@app.get("/")
def health():
    return {"success": True}


@app.post("/analyze")
def analyze(request: AnalysisRequest):
    resume = passages(request.resumeText, 250)
    requirements = passages(request.jobDescription, 100)
    if not resume or not requirements:
        raise HTTPException(status_code=422, detail="Insufficient text for semantic comparison.")
    if not inference_slot.acquire(blocking=False):
        raise HTTPException(status_code=503, detail="Semantic comparison is busy.")

    try:
        embeddings = model.encode(resume + requirements, normalize_embeddings=True)
    finally:
        inference_slot.release()

    similarities = embeddings[len(resume):] @ embeddings[:len(resume)].T
    strong, partial, gaps, scores = [], [], [], []

    for requirement, row in zip(requirements, similarities):
        index = row.argmax()
        score = float(row[index])
        scores.append(max(0, min(1, score)))
        evidence = {
            "requirement": requirement,
            "resumeEvidence": resume[index],
            "similarity": round(score * 100),
        }
        if score >= 0.65:
            strong.append(evidence)
        elif score >= 0.45:
            partial.append(evidence)
        else:
            gaps.append(requirement)

    recommendations = []
    if gaps:
        recommendations.append("Review the job text with limited evidence. Add specific examples where you have relevant experience.")
    if partial:
        recommendations.append("Strengthen partial matches by describing what you did, the tools you used, and the outcome.")

    return {
        "success": True,
        "semanticScore": round(100 * sum(scores) / len(scores)),
        "matchedRequirements": strong,
        "partialMatches": partial,
        "improvementAreas": gaps,
        "recommendations": recommendations,
    }
