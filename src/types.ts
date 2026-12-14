export type TabKey = 'workspace' | 'report' | 'interview' | 'history';

export interface BulletRewrite {
  original: string;
  rewritten: string;
  why: string;
}

export interface InterviewQuestion {
  question: string;
  focus: string;
  tip: string;
}

export interface AnalysisResult {
  mode: 'gemini' | 'local';
  modelUsed: string;
  matchScore: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
  rewrittenBullets: BulletRewrite[];
  interviewQuestions: InterviewQuestion[];
  actionChecklist: string[];
  notice?: string;
}

export interface SavedAnalysis {
  id: string;
  roleTitle: string;
  createdAt: string;
  resumeText: string;
  jdText: string;
  result: AnalysisResult;
}

export interface PresetCase {
  id: string;
  label: string;
  roleTitle: string;
  resume: string;
  jd: string;
}
