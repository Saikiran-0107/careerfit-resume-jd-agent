export async function callGeminiAPI({ resumeText, jdText, apiKey, modelName }) {
  const prompt = `You are an expert ATS Resume Coach and Technical Recruiter Agent.
Analyze the candidate's RESUME against the JOB DESCRIPTION below.

Return ONLY valid JSON matching this exact schema (no markdown fences, no commentary):
{
  "matchScore": <integer 0-100>,
  "summary": "<2-3 concise sentences evaluating fit and top priority fix>",
  "matchedSkills": ["<skill1>", "<skill2>"],
  "missingSkills": ["<missing1>", "<missing2>"],
  "rewrittenBullets": [
    {
      "original": "<exact bullet from resume>",
      "rewritten": "<stronger action+impact rewrite; use [X%] placeholder if candidate did not provide a number, never invent fake metrics>",
      "why": "<short explanation of improvement>"
    }
  ],
  "interviewQuestions": [
    {
      "question": "<targeted interview question>",
      "focus": "<2-4 word topic tag>",
      "tip": "<practical 1-2 sentence answer strategy>"
    }
  ],
  "actionChecklist": ["<step 1>", "<step 2>", "<step 3>"]
}

Rules:
- Pick up to 4 bullets from the resume to rewrite.
- Provide exactly 3 interview questions (including probing missing skills).
- Keep matchedSkills and missingSkills concise (max 12 each).

RESUME:
${resumeText.slice(0, 8000)}

JOB DESCRIPTION:
${jdText.slice(0, 6000)}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    modelName
  )}:generateContent`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API ${response.status}: ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Empty response from Gemini API');
  }

  const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(cleanedJson);

  return {
    mode: 'gemini',
    modelUsed: modelName,
    matchScore: Math.min(100, Math.max(0, Number(parsed.matchScore) || 50)),
    summary: String(parsed.summary || ''),
    matchedSkills: Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : [],
    missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
    rewrittenBullets: Array.isArray(parsed.rewrittenBullets) ? parsed.rewrittenBullets : [],
    interviewQuestions: Array.isArray(parsed.interviewQuestions) ? parsed.interviewQuestions : [],
    actionChecklist: Array.isArray(parsed.actionChecklist) ? parsed.actionChecklist : [],
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { resumeText, jdText, apiKey } = req.body || {};
    if (!resumeText || resumeText.trim().length < 30) {
      return res.status(400).json({ error: 'Resume must be at least 30 characters.' });
    }
    if (!jdText || jdText.trim().length < 30) {
      return res.status(400).json({ error: 'Job description must be at least 30 characters.' });
    }

    const effectiveKey = (apiKey || process.env.GEMINI_API_KEY || '').trim();
    const modelName = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();

    if (!effectiveKey) {
      return res.status(200).json({ fallbackRecommended: true, reason: 'No Gemini API key configured' });
    }

    const result = await callGeminiAPI({ resumeText, jdText, apiKey: effectiveKey, modelName });
    return res.status(200).json(result);
  } catch (err) {
    return res.status(200).json({
      fallbackRecommended: true,
      reason: err instanceof Error ? err.message : 'Gemini request failed',
    });
  }
}
