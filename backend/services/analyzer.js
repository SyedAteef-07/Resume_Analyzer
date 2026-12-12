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

const educationTerms = [
  "bachelor", "b.e", "b.tech", "btech", "master", "m.e", "m.tech", "degree",
  "computer science", "engineering",
];
const experienceTerms = [
  "internship", "intern", "experience", "project", "developer", "software",
  "application", "web development", "mobile development",
];
const stopWords = new Set([
  "this", "that", "with", "from", "your", "have", "will", "into", "about", "they",
  "their", "there", "which", "using", "looking", "knowledge", "experience",
  "years", "work", "working", "developer", "development",
]);

function termPatterns(terms) {
  return terms.map(term => {
    const literal = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return [term, new RegExp(`(?:^|[^\\p{L}\\p{N}_+#])${literal}(?=$|[^\\p{L}\\p{N}_+#])`, "iu")];
  });
}

const skills = termPatterns(SKILLS);
const education = termPatterns(educationTerms);
const experience = termPatterns(experienceTerms);

function matchingTerms(text, patterns) {
  return patterns.filter(([, pattern]) => pattern.test(text)).map(([term]) => term);
}

function extractSkills(text) {
  return matchingTerms(text, skills);
}

function extractKeywords(text) {
  return [...new Set((text.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) || [])
    .filter(word => !stopWords.has(word)))];
}

function coverage(found, total) {
  return total ? Math.round(100 * found / total) : null;
}

function termScore(resume, job, patterns) {
  const required = patterns.filter(([, pattern]) => pattern.test(job));
  return coverage(matchingTerms(resume, required).length, required.length);
}

function analyzeResume(resumeText, jobDescription) {
  const resumeSkills = extractSkills(resumeText);
  const jobSkills = extractSkills(jobDescription);
  const matchedSkills = jobSkills.filter(skill => resumeSkills.includes(skill));
  const missingSkills = jobSkills.filter(skill => !resumeSkills.includes(skill));
  const resumeKeywords = new Set(extractKeywords(resumeText));
  const jobKeywords = extractKeywords(jobDescription);

  const skillScore = coverage(matchedSkills.length, jobSkills.length);
  const keywordScore = coverage(jobKeywords.filter(word => resumeKeywords.has(word)).length, jobKeywords.length);
  const educationScore = termScore(resumeText, jobDescription, education);
  const experienceScore = termScore(resumeText, jobDescription, experience);
  const metrics = [[skillScore, 50], [keywordScore, 20], [educationScore, 15], [experienceScore, 15]]
    .filter(([score]) => score !== null);
  const totalWeight = metrics.reduce((sum, [, weight]) => sum + weight, 0);
  const finalScore = totalWeight
    ? Math.round(metrics.reduce((sum, [score, weight]) => sum + score * weight, 0) / totalWeight)
    : 0;

  const recommendations = [];
  if (missingSkills.length) {
    recommendations.push(`If you have used ${missingSkills.slice(0, 5).join(", ")}, show where and how you used them.`);
  }
  if (keywordScore !== null && keywordScore < 60) {
    recommendations.push("Review the job posting for terminology that accurately describes your experience and use it where it fits.");
  }
  if (educationScore !== null && educationScore < 70) {
    recommendations.push("Make relevant degrees or qualifications easy to find if you hold them.");
  }
  if (experienceScore !== null && experienceScore < 70) {
    recommendations.push("Include examples from work, internships, or projects that address the responsibilities in the posting.");
  }

  return {
    resumeSkills, jobSkills, matchedSkills, missingSkills, skillScore, keywordScore,
    educationScore, experienceScore, finalScore, recommendations,
  };
}

module.exports = { extractSkills, analyzeResume };
