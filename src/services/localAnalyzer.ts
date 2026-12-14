import { AnalysisResult, BulletRewrite, InterviewQuestion } from '../types';

const SKILL_CATALOG = [
  'JavaScript', 'TypeScript', 'React', 'Next.js', 'Vue', 'Angular', 'HTML', 'CSS',
  'Tailwind CSS', 'Redux', 'GraphQL', 'REST API', 'Webpack', 'Vite', 'Responsive Design',
  'Accessibility', 'WCAG', 'Figma',
  'Node.js', 'Express', 'Python', 'FastAPI', 'Django', 'Flask', 'Java', 'Spring Boot',
  'Go', 'C#', '.NET', 'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Docker',
  'Kubernetes', 'AWS', 'GCP', 'Azure', 'CI/CD', 'Git', 'GitHub Actions', 'Microservices',
  'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch', 'Power BI', 'Tableau',
  'Excel', 'Data Visualization', 'ETL', 'Machine Learning', 'NLP', 'LLM', 'Prompt Engineering',
  'RAG', 'Statistics', 'A/B Testing',
  'Agile', 'Scrum', 'Jira', 'Product Strategy', 'Stakeholder Management', 'Communication',
  'Problem Solving', 'Leadership', 'Project Management', 'Testing', 'Unit Testing', 'Jest',
  'Playwright', 'Cypress', 'CRM', 'Salesforce', 'HubSpot', 'Cold Outreach',
];

const WEAK_VERB_REPLACEMENTS: Record<string, string> = {
  'worked on': 'Engineered and delivered',
  'helped with': 'Collaborated to execute',
  'responsible for': 'Owned and streamlined',
  'made': 'Built and launched',
  'did': 'Executed',
  'used': 'Leveraged',
  'assisted': 'Supported and accelerated',
  'handled': 'Managed and resolved',
  'created': 'Designed and implemented',
  'built': 'Architected and built',
  'improved': 'Optimized',
};

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsSkill(text: string, skill: string): boolean {
  const escaped = escapeRegex(skill);
  const pattern = new RegExp(`(?<![a-z0-9+#.])${escaped}(?![a-z0-9+#])(?!\\.[a-z0-9])`, 'i');
  return pattern.test(text);
}

function extractDynamicKeywords(jdText: string, existingSkills: string[]): string[] {
  const stopWords = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'will', 'have', 'your',
    'you', 'are', 'our', 'work', 'team', 'experience', 'years', 'ability', 'strong',
    'skills', 'knowledge', 'using', 'build', 'building', 'role', 'looking', 'candidate',
    'preferred', 'required', 'plus', 'good', 'great', 'including', 'such', 'about',
    'into', 'across', 'must', 'should', 'within', 'related', 'degree', 'bachelor',
    'requirements', 'responsibilities', 'qualifications', 'summary', 'overview',
    'frontend', 'backend', 'fullstack', 'developer', 'engineer', 'analyst', 'intern',
    'internship', 'junior', 'senior', 'entry', 'level', 'familiarity', 'understanding',
    'solid', 'hands', 'what', 'look', 'collaborate', 'projects', 'company',
  ]);

  const counts = new Map<string, number>();
  const matches = jdText.match(/\b[A-Za-z][A-Za-z0-9.+#/-]{2,}\b/g) || [];
  for (const raw of matches) {
    const word = raw.replace(/[.,/]+$/, '');
    const lower = word.toLowerCase();
    if (stopWords.has(lower) || /^\d+$/.test(word)) continue;
    if (existingSkills.some((s) => s.toLowerCase().includes(lower))) continue;
    const isTechToken = /[.#+/]/.test(word) || /^[A-Z]{2,}$/.test(word);
    if (!isTechToken && !/^[A-Z][a-z]+[A-Z]/.test(word)) continue;
    counts.set(word, (counts.get(word) || 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([term]) => term);
}

function extractBullets(resumeText: string): string[] {
  const lines = resumeText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const bulletLines = lines
    .filter((line) => /^[-•*]|^\d+\./.test(line))
    .map((line) => line.replace(/^[-•*]\s*|^\d+\.\s*/, '').trim())
    .filter((line) => line.length >= 18);

  if (bulletLines.length >= 2) {
    return bulletLines.slice(0, 5);
  }

  return lines
    .filter((line) => line.length >= 25 && !/@|https?:|\d{3}[-.\s]\d{3}/i.test(line))
    .slice(0, 4);
}

function rewriteBullet(
  bullet: string,
  missingSkills: string[],
  matchedSkills: string[]
): BulletRewrite {
  const cleaned = bullet.replace(/\.$/, '').trim();
  const lower = cleaned.toLowerCase();
  const reason: string[] = [];

  const hasMetric = /\d+%|\$\d+|\d+x|\b\d{2,}\b/i.test(cleaned);
  if (!hasMetric) {
    reason.push('Added measurable impact placeholder');
  }

  let upgraded = cleaned;
  let replacedVerb = false;
  for (const [weak, strong] of Object.entries(WEAK_VERB_REPLACEMENTS)) {
    if (lower.startsWith(weak)) {
      upgraded = strong + upgraded.slice(weak.length);
      replacedVerb = true;
      reason.push(`Replaced passive opener "${weak}" with "${strong}"`);
      break;
    }
  }

  if (!replacedVerb && /^[a-z]/.test(upgraded)) {
    upgraded = upgraded[0].toUpperCase() + upgraded.slice(1);
  }

  if (
    !replacedVerb &&
    !/^(Built|Designed|Engineered|Developed|Created|Led|Managed|Automated|Analyzed|Optimized|Implemented|Launched)/i.test(
      upgraded
    )
  ) {
    upgraded = `Spearheaded ${upgraded[0].toLowerCase()}${upgraded.slice(1)}`;
    reason.push('Added strong action-verb opener');
  }

  const candidateSkill =
    missingSkills.find((s) => !containsSkill(upgraded, s)) ||
    matchedSkills.find((s) => !containsSkill(upgraded, s));

  if (candidateSkill && upgraded.length < 130) {
    const connector = /\busing\b/i.test(upgraded) ? 'and' : 'using';
    upgraded += ` ${connector} ${candidateSkill}`;
    reason.push(`Aligned wording with target skill "${candidateSkill}"`);
  }

  if (!hasMetric) {
    upgraded += ', improving efficiency by [X%] for [N+] users/tasks';
  }

  upgraded += '.';

  if (reason.length === 0) {
    reason.push('Tightened phrasing for ATS scanability and impact');
  }

  return {
    original: bullet,
    rewritten: upgraded,
    why: reason.join('; '),
  };
}

function buildInterviewQuestions(
  missingSkills: string[],
  matchedSkills: string[],
  jdText: string
): InterviewQuestion[] {
  const questions: InterviewQuestion[] = [];

  if (missingSkills.length > 0) {
    const gap1 = missingSkills[0];
    questions.push({
      question: `This role highlights ${gap1}, which isn't prominently listed on your resume. How would you ramp up on ${gap1}, or what transferable experience do you have?`,
      focus: `Gap Probe: ${gap1}`,
      tip: `Acknowledge what you know honestly, connect it to a similar tool you've used (${matchedSkills[0] || 'a recent project'}), and mention one concrete step you've taken to learn ${gap1}.`,
    });
  }

  const topMatched = matchedSkills[0] || 'your primary technical stack';
  questions.push({
    question: `Walk me through a project where you applied ${topMatched} end-to-end. What was the hardest trade-off or issue you solved?`,
    focus: `Depth Check: ${topMatched}`,
    tip: 'Use the STAR structure (Situation, Task, Action, Result) and highlight one specific metric or architectural choice you owned.',
  });

  const isDataOrOps = /data|sql|analytics|excel|dashboard|report/i.test(jdText);
  questions.push({
    question: isDataOrOps
      ? "Suppose a key stakeholder says your numbers or report don't match their expectations. How do you validate and communicate the findings?"
      : 'If you were given an ambiguous requirement with a tight deadline in this role, how would you break it down and verify your solution?',
    focus: 'Execution & Communication',
    tip: 'Show structured thinking: clarifying requirements early, validating edge cases, and communicating risks proactively.',
  });

  return questions.slice(0, 3);
}

export function runLocalAnalysis(resumeText: string, jdText: string): AnalysisResult {
  const catalogJdSkills = SKILL_CATALOG.filter((skill) => containsSkill(jdText, skill));
  const dynamicSkills = extractDynamicKeywords(jdText, catalogJdSkills).filter(
    (term) => !catalogJdSkills.some((s) => s.toLowerCase() === term.toLowerCase())
  );

  const targetSkills = [...catalogJdSkills, ...dynamicSkills].slice(0, 18);
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const skill of targetSkills) {
    if (containsSkill(resumeText, skill)) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const total = targetSkills.length || 1;
  const skillCoverage = matchedSkills.length / total;
  const hasMetrics = /\d+%|\$\d+|\d+x/i.test(resumeText);
  const bullets = extractBullets(resumeText);
  const structureBonus = (hasMetrics ? 8 : 0) + (bullets.length >= 3 ? 7 : 3);
  const matchScore = Math.min(98, Math.max(18, Math.round(skillCoverage * 85 + structureBonus)));

  const rewrittenBullets = bullets
    .slice(0, 4)
    .map((b) => rewriteBullet(b, missingSkills, matchedSkills));
  const interviewQuestions = buildInterviewQuestions(missingSkills, matchedSkills, jdText);

  const summary =
    matchScore >= 75
      ? `Strong alignment (${matchScore}%). Your resume already covers ${matchedSkills.length} of ${targetSkills.length} key role requirements. Tightening metrics and addressing ${missingSkills.slice(0, 2).join(', ') || 'edge skills'} will make your application stand out.`
      : matchScore >= 50
        ? `Moderate alignment (${matchScore}%). You match ${matchedSkills.length} core requirements, but ${missingSkills.length} target keywords are missing. Tailor your bullets and highlight transferable projects.`
        : `Low alignment (${matchScore}%). Key job requirements (${missingSkills.slice(0, 3).join(', ')}) aren't visible yet. Add relevant coursework/projects and align wording with the job description.`;

  return {
    mode: 'local',
    modelUsed: 'Smart Local NLP Engine',
    matchScore,
    summary,
    matchedSkills,
    missingSkills,
    rewrittenBullets,
    interviewQuestions,
    actionChecklist: [
      missingSkills.length > 0
        ? `Add authentic experience or projects covering: ${missingSkills.slice(0, 4).join(', ')}`
        : 'All core JD keywords are present — focus on measurable impact numbers.',
      hasMetrics
        ? 'Good use of metrics — ensure every top bullet shows scale, speed, or time/cost saved.'
        : 'Replace generic descriptions with measurable outcomes (e.g., "% faster", "hours saved", "users served").',
      'Mirror exact terminology from the job posting in your Skills and Experience sections for ATS compatibility.',
    ],
  };
}
