from fastapi import FastAPI
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from typing import List


# ==========================================
# Create FastAPI application
# ==========================================

app = FastAPI(
    title="AI Resume Analyzer Service",
    version="2.0"
)


# ==========================================
# Load Hugging Face sentence transformer
# ==========================================

print("Loading AI model...")

model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)

print("AI model loaded successfully!")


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
# Helper: Find important keywords
# ==========================================

def find_keywords(text: str):

    text = text.lower()

    common_skills = [

        "java",
        "python",
        "c",
        "c++",
        "c#",
        "javascript",
        "typescript",

        "react",
        "next.js",
        "node.js",
        "express",

        "html",
        "css",
        "tailwind",

        "sql",
        "mysql",
        "postgresql",
        "mongodb",

        "firebase",

        "flutter",
        "dart",

        "spring boot",

        "rest api",
        "api",

        "git",
        "github",

        "docker",

        "aws",
        "azure",

        "kubernetes",

        "machine learning",
        "deep learning",
        "artificial intelligence",
        "nlp",

        "data structures",
        "algorithms",

        "communication",
        "leadership",

        "problem solving",

        "teamwork",

        "agile",
        "scrum"
    ]

    found = []

    for skill in common_skills:

        if skill.lower() in text:

            found.append(skill)

    return found


# ==========================================
# Generate strengths
# ==========================================

def generate_strengths(
    resume_skills,
    matched_skills,
    semantic_score
):

    strengths = []


    # Semantic strength

    if semantic_score >= 80:

        strengths.append(
            "Your resume has a strong semantic match with the job description."
        )

    elif semantic_score >= 60:

        strengths.append(
            "Your resume has a good overall relevance to the job description."
        )

    else:

        strengths.append(
            "Your resume has some relevant content, but it could be better aligned with the job."
        )


    # Skills

    if len(matched_skills) >= 5:

        strengths.append(
            "You have several technical skills that match the job requirements."
        )

    elif len(matched_skills) > 0:

        strengths.append(
            "You have some technical skills that directly match the job."
        )


    # Resume skills

    if len(resume_skills) >= 5:

        strengths.append(
            "Your resume demonstrates a broad technical skill set."
        )


    return strengths


# ==========================================
# Generate weaknesses
# ==========================================

def generate_weaknesses(
    missing_skills,
    semantic_score
):

    weaknesses = []


    if len(missing_skills) > 0:

        weaknesses.append(
            "Some important skills mentioned in the job description are missing from your resume."
        )


    if semantic_score < 60:

        weaknesses.append(
            "The overall semantic similarity between your resume and the job description is relatively low."
        )


    if semantic_score >= 60 and semantic_score < 80:

        weaknesses.append(
            "Your resume is relevant, but it could be tailored more closely to the specific job."
        )


    if len(weaknesses) == 0:

        weaknesses.append(
            "No major weaknesses were detected from the available analysis."
        )


    return weaknesses


# ==========================================
# Generate recommendations
# ==========================================

def generate_recommendations(
    missing_skills,
    semantic_score,
    matched_skills
):

    recommendations = []


    # Missing skills

    if len(missing_skills) > 0:

        skills_text = ", ".join(
            missing_skills[:8]
        )

        recommendations.append(
            f"Consider highlighting relevant experience with: {skills_text}, if you genuinely have that experience."
        )


    # Semantic score

    if semantic_score < 60:

        recommendations.append(
            "Tailor your resume more closely to the wording and responsibilities of the job description."
        )


    elif semantic_score < 80:

        recommendations.append(
            "Improve alignment by adding measurable achievements and job-specific terminology where appropriate."
        )


    else:

        recommendations.append(
            "Your resume is already strongly aligned with the job. Focus on improving clarity and measurable achievements."
        )


    # Skills

    if len(matched_skills) > 0:

        recommendations.append(
            "Move your most relevant matching technical skills toward the top of your skills section."
        )


    # General recommendation

    recommendations.append(
        "Use measurable results in project and experience descriptions, such as percentages, performance improvements, users served, or time saved."
    )


    return recommendations


# ==========================================
# Generate interview questions
# ==========================================

def generate_interview_questions(
    matched_skills,
    missing_skills
):

    questions = []


    # Questions from matching skills

    for skill in matched_skills[:4]:

        questions.append(
            f"Be prepared to explain your practical experience with {skill}."
        )


    # Questions from missing skills

    for skill in missing_skills[:2]:

        questions.append(
            f"If relevant to your background, be ready to discuss your understanding of {skill}."
        )


    # General questions

    questions.append(
        "Explain one project where you solved a difficult technical problem."
    )

    questions.append(
        "Explain how you would design and develop a scalable application."
    )


    return questions


# ==========================================
# Semantic similarity endpoint
# ==========================================

@app.post("/analyze")
def analyze(request: AnalysisRequest):


    # ======================================
    # Convert text into embeddings
    # ======================================

    resume_embedding = model.encode(
        request.resumeText
    )

    job_embedding = model.encode(
        request.jobDescription
    )


    # ======================================
    # Calculate cosine similarity
    # ======================================

    similarity = model.similarity(
        resume_embedding,
        job_embedding
    )


    # ======================================
    # Convert similarity to number
    # ======================================

    similarity_score = float(
        similarity.item()
    )


    # ======================================
    # Convert 0-1 to percentage
    # ======================================

    semantic_score = round(
        similarity_score * 100
    )


    # ======================================
    # Keep score between 0 and 100
    # ======================================

    semantic_score = max(
        0,
        min(
            100,
            semantic_score
        )
    )


    # ======================================
    # Extract skills
    # ======================================

    resume_skills = find_keywords(
        request.resumeText
    )

    job_skills = find_keywords(
        request.jobDescription
    )


    # ======================================
    # Find matched skills
    # ======================================

    matched_skills = [

        skill

        for skill in job_skills

        if skill in resume_skills

    ]


    # ======================================
    # Find missing skills
    # ======================================

    missing_skills = [

        skill

        for skill in job_skills

        if skill not in resume_skills

    ]


    # ======================================
    # Generate AI analysis
    # ======================================

    strengths = generate_strengths(

        resume_skills,

        matched_skills,

        semantic_score

    )


    weaknesses = generate_weaknesses(

        missing_skills,

        semantic_score

    )


    recommendations = generate_recommendations(

        missing_skills,

        semantic_score,

        matched_skills

    )


    interview_questions = generate_interview_questions(

        matched_skills,

        missing_skills

    )


    # ======================================
    # Return complete AI analysis
    # ======================================

    return {

        "success": True,

        "semanticScore":
            semantic_score,

        "aiAnalysis": {

            "strengths":
                strengths,

            "weaknesses":
                weaknesses,

            "recommendations":
                recommendations,

            "interviewQuestions":
                interview_questions

        }

    }