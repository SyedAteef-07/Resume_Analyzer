const SKILLS = [
  "Java",
  "Python",
  "C",
  "C++",
  "C#",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Express",
  "HTML",
  "CSS",
  "Tailwind CSS",
  "SQL",
  "MySQL",
  "PostgreSQL",
  "MongoDB",
  "Firebase",
  "Dart",
  "Flutter",
  "Spring Boot",
  "REST API",
  "Git",
  "GitHub",
  "Docker",
  "AWS",
  "Azure",
  "Kubernetes",
  "Machine Learning",
  "Deep Learning",
  "NLP",
  "Artificial Intelligence",
  "Data Structures",
  "Algorithms"
];

// =====================================
// Extract skills
// =====================================

function extractSkills(text) {

  const foundSkills = [];

  const lowerText = text.toLowerCase();

  for (const skill of SKILLS) {

    if (lowerText.includes(skill.toLowerCase())) {
      foundSkills.push(skill);
    }

  }

  return foundSkills;
}


// =====================================
// Extract important keywords
// =====================================

function extractKeywords(text) {

  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter(word => word.length >= 4);

  const stopWords = new Set([
    "this",
    "that",
    "with",
    "from",
    "your",
    "have",
    "will",
    "into",
    "about",
    "they",
    "their",
    "there",
    "which",
    "using",
    "looking",
    "knowledge",
    "experience",
    "years",
    "work",
    "working",
    "developer",
    "development"
  ]);

  return [
    ...new Set(
      words.filter(word => !stopWords.has(word))
    )
  ];

}


// =====================================
// Keyword Match
// =====================================

function calculateKeywordScore(
  resumeText,
  jobDescription
) {

  const resumeKeywords =
    extractKeywords(resumeText);

  const jobKeywords =
    extractKeywords(jobDescription);

  if (jobKeywords.length === 0) {
    return 0;
  }

  const matchedKeywords =
    jobKeywords.filter(keyword =>
      resumeKeywords.includes(keyword)
    );

  return Math.round(
    (matchedKeywords.length /
      jobKeywords.length) * 100
  );

}


// =====================================
// Education Match
// =====================================

function calculateEducationScore(
  resumeText,
  jobDescription
) {

  const resume =
    resumeText.toLowerCase();

  const job =
    jobDescription.toLowerCase();

  const educationKeywords = [
    "bachelor",
    "b.e",
    "be",
    "b.tech",
    "btech",
    "master",
    "m.e",
    "m.tech",
    "degree",
    "computer science",
    "engineering"
  ];

  const requiredEducation =
    educationKeywords.filter(keyword =>
      job.includes(keyword)
    );

  if (requiredEducation.length === 0) {
    return 100;
  }

  const matchedEducation =
    requiredEducation.filter(keyword =>
      resume.includes(keyword)
    );

  return Math.round(
    (matchedEducation.length /
      requiredEducation.length) * 100
  );

}


// =====================================
// Experience Match
// =====================================

function calculateExperienceScore(
  resumeText,
  jobDescription
) {

  const resume =
    resumeText.toLowerCase();

  const job =
    jobDescription.toLowerCase();

  const experienceKeywords = [
    "internship",
    "intern",
    "experience",
    "project",
    "developer",
    "software",
    "application",
    "web development",
    "mobile development"
  ];

  const requiredExperience =
    experienceKeywords.filter(keyword =>
      job.includes(keyword)
    );

  if (requiredExperience.length === 0) {
    return 100;
  }

  const matchedExperience =
    requiredExperience.filter(keyword =>
      resume.includes(keyword)
    );

  return Math.round(
    (matchedExperience.length /
      requiredExperience.length) * 100
  );

}


// =====================================
// Generate Recommendations
// =====================================

function generateRecommendations(
  resumeText,
  jobDescription,
  analysis
) {

  const recommendations = [];

  // -----------------------------------
  // Missing skills
  // -----------------------------------

  if (analysis.missingSkills.length > 0) {

    const missing =
      analysis.missingSkills.slice(0, 5);

    recommendations.push(
      `Consider adding relevant experience with ${missing.join(", ")} if you have actually worked with these technologies.`
    );

  } else {

    recommendations.push(
      "Your resume contains the major technical skills identified in the job description."
    );

  }


  // -----------------------------------
  // Skill score
  // -----------------------------------

  if (analysis.skillScore < 50) {

    recommendations.push(
      "Your technical skill match is relatively low. Highlight relevant programming languages, frameworks, databases, and tools that you genuinely know."
    );

  } else if (analysis.skillScore < 80) {

    recommendations.push(
      "Your technical skill match is good, but adding more relevant skills from the job description could improve your ATS score."
    );

  } else {

    recommendations.push(
      "Your technical skills align strongly with the requirements of this position."
    );

  }


  // -----------------------------------
  // Keyword score
  // -----------------------------------

  if (analysis.keywordScore < 50) {

    recommendations.push(
      "Your keyword match is low. Tailor your resume wording to the job description and naturally include relevant terminology that accurately describes your experience."
    );

  } else if (analysis.keywordScore < 80) {

    recommendations.push(
      "Your resume has a reasonable keyword match. Review the job description and include additional relevant terminology where appropriate."
    );

  } else {

    recommendations.push(
      "Your resume contains a strong number of relevant keywords for this position."
    );

  }


  // -----------------------------------
  // Education score
  // -----------------------------------

  if (analysis.educationScore < 70) {

    recommendations.push(
      "Make sure your relevant degree, specialization, and educational qualifications are clearly visible in your resume."
    );

  }


  // -----------------------------------
  // Experience score
  // -----------------------------------

  if (analysis.experienceScore < 70) {

    recommendations.push(
      "Highlight relevant internships, academic projects, personal projects, and practical development experience."
    );

  }


  // -----------------------------------
  // Resume length/content
  // -----------------------------------

  const resumeLength =
    resumeText.trim().length;

  if (resumeLength < 500) {

    recommendations.push(
      "Your extracted resume content appears short. Make sure important projects, technical skills, education, and experience are included."
    );

  }


  // -----------------------------------
  // Final score
  // -----------------------------------

  if (analysis.finalScore < 50) {

    recommendations.push(
      "Your overall ATS score is low. Consider tailoring your resume specifically for this position rather than using a generic resume."
    );

  } else if (analysis.finalScore < 75) {

    recommendations.push(
      "Your resume is a reasonable match. Tailoring the content to the specific job description could improve your chances of passing ATS screening."
    );

  } else {

    recommendations.push(
      "Your resume is strongly aligned with this position. Keep the content focused and make sure your strongest achievements are easy to find."
    );

  }


  return recommendations;

}


// =====================================
// Main ATS Analyzer
// =====================================

function analyzeResume(
  resumeText,
  jobDescription
) {

  // -------------------------------
  // Skills
  // -------------------------------

  const resumeSkills =
    extractSkills(resumeText);

  const jobSkills =
    extractSkills(jobDescription);

  const matchedSkills =
    jobSkills.filter(skill =>
      resumeSkills.includes(skill)
    );

  const missingSkills =
    jobSkills.filter(skill =>
      !resumeSkills.includes(skill)
    );


  let skillScore = 0;

  if (jobSkills.length > 0) {

    skillScore = Math.round(
      (matchedSkills.length /
        jobSkills.length) * 100
    );

  }


  // -------------------------------
  // Keywords
  // -------------------------------

  const keywordScore =
    calculateKeywordScore(
      resumeText,
      jobDescription
    );


  // -------------------------------
  // Education
  // -------------------------------

  const educationScore =
    calculateEducationScore(
      resumeText,
      jobDescription
    );


  // -------------------------------
  // Experience
  // -------------------------------

  const experienceScore =
    calculateExperienceScore(
      resumeText,
      jobDescription
    );


  // -------------------------------
  // Final ATS Score
  // -------------------------------

  const finalScore =
    Math.round(

      skillScore * 0.50 +

      keywordScore * 0.20 +

      educationScore * 0.15 +

      experienceScore * 0.15

    );


  // -------------------------------
  // Create initial analysis
  // -------------------------------

  const analysis = {

    resumeSkills,

    jobSkills,

    matchedSkills,

    missingSkills,

    skillScore,

    keywordScore,

    educationScore,

    experienceScore,

    finalScore

  };


  // -------------------------------
  // Generate recommendations
  // -------------------------------

  const recommendations =
    generateRecommendations(
      resumeText,
      jobDescription,
      analysis
    );


  analysis.recommendations =
    recommendations;


  return analysis;

}


module.exports = {

  extractSkills,

  analyzeResume

};