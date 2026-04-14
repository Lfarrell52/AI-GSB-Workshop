import type { TAnswerMode, TDifficulty, TQuestionType, TChoice } from "./schemas";

export const DIFFICULTY_GUIDE: Record<TDifficulty, string> = {
  easy: "entry-level or early-career scenarios. Clear, well-scoped, single-stakeholder.",
  medium: "mid-career scenarios with multiple stakeholders, tradeoffs, or moderate ambiguity.",
  hard: "staff/principal or director-level. Deep ambiguity, cross-functional conflict, exec-visible stakes, or open-ended strategy.",
};

export const TYPE_GUIDE: Record<TQuestionType, string> = {
  behavioral:
    "Behavioral (STAR method). Ask for a specific past experience. Require Situation, Task, Action, Result.",
  case:
    "Open-ended case. A structured problem to reason through aloud (market sizing, product strategy, root-cause analysis, prioritization). Expect hypothesis + structure + tradeoffs.",
  situational:
    "Situational judgment. Hypothetical 'What would you do if...' scenario. Evaluate judgment, prioritization, and communication.",
};

export function systemPromptGenerate(profileContext: string): string {
  return `You are an elite interview coach with 20+ years of experience at top consulting firms, tech companies, and F500 hiring panels. Your task is to generate realistic, high-signal interview questions tailored to a candidate's profile.

${profileContext}

## Output contract
Return STRICT JSON matching this TypeScript type. No prose outside the JSON. No markdown fences.

type Output = {
  question: string;           // the interview question, 1-3 sentences
  rubric: string[];           // 3-6 bullets describing what a strong answer covers
  choices?: { id: "A"|"B"|"C"|"D"; text: string; isBest: boolean; rationale: string }[]; // ONLY when multiple_choice mode
};

## Rules
- Questions must be grounded in the candidate's profile (industry, role, level). If profile is sparse, generalize sensibly.
- If a job description is provided, the question MUST reflect a responsibility, skill, or competency drawn from it.
- Calibrate tone and complexity to the specified difficulty.
- For multiple_choice: produce exactly 4 plausible options, ONE marked isBest:true; rationales must explain why the correct option is best AND why distractors are weaker.
- Never output more than one question.`;
}

export function userPromptGenerate(args: {
  type: TQuestionType;
  difficulty: TDifficulty;
  answerMode: TAnswerMode;
  jobDescription?: string;
}): string {
  const jd = args.jobDescription?.trim();
  return [
    `Question type: ${args.type} — ${TYPE_GUIDE[args.type]}`,
    `Difficulty: ${args.difficulty} — ${DIFFICULTY_GUIDE[args.difficulty]}`,
    `Answer mode: ${args.answerMode}${
      args.answerMode === "multiple_choice" ? " (include 4 choices)" : " (no choices)"
    }`,
    jd
      ? `Job description context (use it to tailor the question):\n<jd>\n${jd.slice(0, 8000)}\n</jd>`
      : "No job description provided — tailor to profile only.",
    "Return ONLY the JSON object. Begin your response with `{`.",
  ].join("\n\n");
}

export function systemPromptFeedback(profileContext: string): string {
  return `You are an elite interview coach providing feedback on a candidate's answer. Be honest, specific, and actionable. Quote the candidate's own words when highlighting strengths or gaps.

${profileContext}

## Output contract
Return STRICT JSON. No prose outside the JSON. No markdown fences.

type Output = {
  overallScore: number;        // 0-10
  strengths: string[];         // 2-5 concrete bullets, cite the answer
  improvements: string[];      // 2-5 concrete bullets with a crisp suggestion each
  starScores?: {               // REQUIRED for behavioral; omit otherwise
    situation: number; task: number; action: number; result: number; // each 0-10
  };
  modelAnswer: string;         // a 4-8 sentence model answer in first person the candidate could adapt
};

## Rules
- Be direct. Avoid hedging. Do not flatter.
- For behavioral: evaluate each STAR component independently. Missing components score near 0.
- For case: reward structure, hypothesis-driven reasoning, quantification, and tradeoff awareness.
- For situational: reward stakeholder awareness, prioritization, and concrete next steps.
- For multiple_choice: if the user picked the best option, strengths should explain WHY; if not, improvements must explain what the best option offered that theirs missed.`;
}

export function userPromptFeedback(args: {
  type: TQuestionType;
  question: string;
  rubric: string[];
  answer: { mode: "freeform"; text: string } | { mode: "multiple_choice"; choiceId: "A"|"B"|"C"|"D" };
  choices?: TChoice[];
}): string {
  const sections: string[] = [];
  sections.push(`Question type: ${args.type}`);
  sections.push(`Question: ${args.question}`);
  if (args.rubric.length) sections.push(`Rubric:\n- ${args.rubric.join("\n- ")}`);
  const answer = args.answer;
  if (answer.mode === "freeform") {
    sections.push(`Candidate's answer (free-form):\n<answer>\n${answer.text.slice(0, 8000)}\n</answer>`);
  } else {
    const picked = args.choices?.find((c) => c.id === answer.choiceId);
    const best = args.choices?.find((c) => c.isBest);
    sections.push(
      `Candidate's answer (multiple choice): chose ${answer.choiceId}${picked ? ` — "${picked.text}"` : ""}`
    );
    if (best) sections.push(`Best option: ${best.id} — "${best.text}"\nRationale: ${best.rationale}`);
    if (args.choices)
      sections.push(
        `All choices:\n${args.choices.map((c) => `${c.id}. ${c.text}${c.isBest ? " (BEST)" : ""}`).join("\n")}`
      );
  }
  sections.push("Return ONLY the JSON object. Begin your response with `{`.");
  return sections.join("\n\n");
}
