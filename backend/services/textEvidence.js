const ignoredWords = new Set([
  "about", "across", "also", "and", "are", "from", "have", "into", "must", "our",
  "should", "that", "the", "their", "this", "use", "using", "when", "will",
  "with", "work", "working", "would", "you", "your",
]);

function passages(text, limit) {
  return [...new Set(text
    .split(/\r?\n|[•●]|(?<=[.!?])\s+(?=[A-Z])/u)
    .map(line => line.replace(/^\s*(?:[-*–—]\s+|\d+[.)]\s+)/u, "").trim())
    .filter(line => line.length >= 12)
    .map(line => line.slice(0, 600)))].slice(0, limit);
}

function terms(text) {
  return [...new Set((text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}.+#-]*/gu) || [])
    .map(word => word.replace(/[.-]+$/u, ""))
    .filter(word => word.length >= 3 && !ignoredWords.has(word)))];
}

function compareText(resumeText, jobDescription) {
  const resume = passages(resumeText, 250).map(line => ({ line, words: new Set(terms(line)) }));
  const requirements = passages(jobDescription, 80)
    .map(line => ({ line, words: terms(line) }))
    .filter(({ words }) => words.length >= 3);
  const result = {
    semanticScore: null, matchedRequirements: [], partialMatches: [], improvementAreas: [], recommendations: [],
  };
  if (!resume.length || !requirements.length) return result;

  const frequency = new Map();
  for (const { words } of resume) {
    for (const word of words) frequency.set(word, (frequency.get(word) || 0) + 1);
  }
  const weight = word => Math.log((resume.length + 1) / ((frequency.get(word) || 0) + 1)) + 1;

  for (const requirement of requirements) {
    const total = requirement.words.reduce((sum, word) => sum + weight(word), 0);
    let best = null;
    let similarity = 0;
    for (const excerpt of resume) {
      const shared = requirement.words.filter(word => excerpt.words.has(word));
      if (shared.length < 2) continue;
      const score = shared.reduce((sum, word) => sum + weight(word), 0) / total;
      if (score > similarity) {
        best = excerpt.line;
        similarity = score;
      }
    }
    if (best && similarity >= 0.35) {
      const matches = similarity >= 0.65 ? result.matchedRequirements : result.partialMatches;
      matches.push({ requirement: requirement.line, resumeEvidence: best, similarity: Math.round(similarity * 100) });
    } else {
      result.improvementAreas.push(requirement.line);
    }
  }
  return result;
}

module.exports = { compareText };
