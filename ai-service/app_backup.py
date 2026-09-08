from fastapi import FastAPI
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import re


# ==========================================
# Create FastAPI application
# ==========================================

app = FastAPI(
    title="AI Resume Analyzer Service",
    version="2.0"
)


# ==========================================
# Load AI model
# ==========================================

print("========================================")
print("Loading AI model...")
print("========================================")

model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)

print("AI model loaded successfully!")
print("========================================")


# ==========================================
# Request structure
# ==========================================

class AnalysisRequest(BaseModel):

    resumeText: str

    jobDescription: str


# ==========================================
# Health check
# ==========================================

@app.get("/")
def home():

    return {
        "success": True,
        "message": "AI Resume Analyzer service is running!"
    }


# ==========================================
# Split text into sentences
# ==========================================

def split_into_sentences(text):

    text = re.sub(r"\s+", " ", text)

    sentences = re.split(
        r"(?<=[.!?])\s+",
        text
    )

    sentences = [
        sentence.strip()
        for sentence in sentences
        if len(sentence.strip()) > 20
    ]

    return sentences


# ==========================================
# Extract job requirements
# ==========================================

def extract_requirements(job_description):

    lines = job_description.split("\n")

    requirements = []

    for line in lines:

        line = line.strip()

        # Remove bullet points and numbering
        line = re.sub(
            r"^[\-\•\*\d\.\)\s]+",
            "",
            line
        ).strip()

        if len(line) >= 20:
            requirements.append(line)

    # If the job description does not contain
    # separate lines, use sentences instead

    if len(requirements) < 2:

        requirements = split_into_sentences(
            job_description
        )

    # Remove duplicates

    unique_requirements = []

    for requirement in requirements:

        if requirement not in unique_requirements:

            unique_requirements.append(
                requirement
            )

    return unique_requirements


# ==========================================
# Find semantic matches
# ==========================================

def semantic_requirement_analysis(
    resume_text,
    job_description
):

    resume_sentences = split_into_sentences(
        resume_text
    )

    requirements = extract_requirements(
        job_description
    )

    # Safety check

    if not resume_sentences:

        return {
            "semanticScore": 0,
            "matchedRequirements": [],
            "partialMatches": [],
            "improvementAreas": [],
            "recommendations": []
        }

    if not requirements:

        return {
            "semanticScore": 0,
            "matchedRequirements": [],
            "partialMatches": [],
            "improvementAreas": [],
            "recommendations": []
        }


    # ======================================
    # Create embeddings
    # ======================================

    resume_embeddings = model.encode(
        resume_sentences
    )

    requirement_embeddings = model.encode(
        requirements
    )


    matched_requirements = []

    partial_matches = []

    improvement_areas = []

    similarity_scores = []


    # ======================================
    # Compare every job requirement
    # against resume sentences
    # ======================================

    for index, requirement in enumerate(
        requirements
    ):

        requirement_embedding = (
            requirement_embeddings[index]
        )

        similarities = cosine_similarity(
            [requirement_embedding],
            resume_embeddings
        )[0]

        best_index = similarities.argmax()

        best_score = float(
            similarities[best_index]
        )

        similarity_scores.append(
            best_score
        )

        # ==================================
        # Strong match
        # ==================================

        if best_score >= 0.65:

            matched_requirements.append({

                "requirement": requirement,

                "resumeEvidence":
                    resume_sentences[best_index],

                "similarity":
                    round(best_score * 100)

            })


        # ==================================
        # Partial match
        # ==================================

        elif best_score >= 0.45:

            partial_matches.append({

                "requirement": requirement,

                "resumeEvidence":
                    resume_sentences[best_index],

                "similarity":
                    round(best_score * 100)

            })


        # ==================================
        # Weak / missing
        # ==================================

        else:

            improvement_areas.append(
                requirement
            )


    # ======================================
    # Calculate semantic score
    # ======================================

    if similarity_scores:

        semantic_score = round(
            (
                sum(similarity_scores)
                /
                len(similarity_scores)
            ) * 100
        )

    else:

        semantic_score = 0


    # Keep score between 0 and 100

    semantic_score = max(
        0,
        min(100, semantic_score)
    )


    # ======================================
    # Generate recommendations
    # ======================================

    recommendations = []


    if improvement_areas:

        recommendations.append(
            "Consider addressing the following "
            "job requirements in your resume if "
            "you have relevant experience: "
            + ", ".join(improvement_areas[:5])
        )


    if partial_matches:

        recommendations.append(
            "Some requirements are only partially "
            "represented in your resume. Consider "
            "adding more specific project or "
            "experience details where applicable."
        )


    if semantic_score < 60:

        recommendations.append(
            "Your resume has limited semantic "
            "alignment with this job description. "
            "Consider tailoring your project and "
            "experience descriptions to better "
            "reflect the responsibilities of the role."
        )


    elif semantic_score < 80:

        recommendations.append(
            "Your resume shows reasonable semantic "
            "alignment. Adding more specific "
            "evidence of relevant experience could "
            "improve the match."
        )


    else:

        recommendations.append(
            "Your resume demonstrates strong "
            "semantic alignment with the job "
            "description."
        )


    # ======================================
    # Return NLP analysis
    # ======================================

    return {

        "semanticScore":
            semantic_score,

        "matchedRequirements":
            matched_requirements,

        "partialMatches":
            partial_matches,

        "improvementAreas":
            improvement_areas,

        "recommendations":
            recommendations

    }


# ==========================================
# Analyze endpoint
# ==========================================

@app.post("/analyze")
def analyze(request: AnalysisRequest):

    print("")
    print("========================================")
    print("NEW NLP ANALYSIS REQUEST")
    print("========================================")


    # ======================================
    # Run semantic analysis
    # ======================================

    result = semantic_requirement_analysis(

        request.resumeText,

        request.jobDescription

    )


    # ======================================
    # Console output
    # ======================================

    print("")
    print("----------------------------------------")
    print("SEMANTIC SCORE")
    print("----------------------------------------")

    print(
        result["semanticScore"],
        "%"
    )


    print("")
    print("----------------------------------------")
    print("MATCHED REQUIREMENTS")
    print("----------------------------------------")

    for item in result[
        "matchedRequirements"
    ]:

        print(
            "✓",
            item["requirement"]
        )

        print(
            "  Evidence:",
            item["resumeEvidence"]
        )

        print(
            "  Similarity:",
            item["similarity"],
            "%"
        )


    print("")
    print("----------------------------------------")
    print("PARTIAL MATCHES")
    print("----------------------------------------")

    for item in result[
        "partialMatches"
    ]:

        print(
            "~",
            item["requirement"]
        )

        print(
            "  Evidence:",
            item["resumeEvidence"]
        )

        print(
            "  Similarity:",
            item["similarity"],
            "%"
        )


    print("")
    print("----------------------------------------")
    print("IMPROVEMENT AREAS")
    print("----------------------------------------")

    for item in result[
        "improvementAreas"
    ]:

        print(
            "⚠",
            item
        )


    print("")
    print("----------------------------------------")
    print("RECOMMENDATIONS")
    print("----------------------------------------")

    for item in result[
        "recommendations"
    ]:

        print(
            "•",
            item
        )


    print("")
    print("========================================")


    # ======================================
    # Return response
    # ======================================

    return {

        "success": True,

        "semanticScore":
            result["semanticScore"],

        "matchedRequirements":
            result["matchedRequirements"],

        "partialMatches":
            result["partialMatches"],

        "improvementAreas":
            result["improvementAreas"],

        "recommendations":
            result["recommendations"]

    }