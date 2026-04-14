import { z } from "zod";

export const QuestionType = z.enum(["behavioral", "case", "situational"]);
export const Difficulty = z.enum(["easy", "medium", "hard"]);
export const AnswerMode = z.enum(["freeform", "multiple_choice"]);

export const Choice = z.object({
  id: z.enum(["A", "B", "C", "D"]),
  text: z.string().min(1),
  isBest: z.boolean(),
  rationale: z.string().min(1),
});

export const GeneratedQuestion = z.object({
  question: z.string().min(1),
  rubric: z.array(z.string().min(1)).min(2).max(8),
  choices: z.array(Choice).length(4).optional(),
});

export const GenerateRequest = z.object({
  type: QuestionType,
  difficulty: Difficulty,
  answerMode: AnswerMode,
  jobDescription: z.string().max(20000).optional(),
  profileOverride: z.string().max(20000).optional(),
});

export const FeedbackRequest = z.object({
  type: QuestionType,
  question: z.string().min(1),
  rubric: z.array(z.string()).default([]),
  answer: z.discriminatedUnion("mode", [
    z.object({ mode: z.literal("freeform"), text: z.string().min(1) }),
    z.object({ mode: z.literal("multiple_choice"), choiceId: z.enum(["A", "B", "C", "D"]) }),
  ]),
  choices: z.array(Choice).length(4).optional(),
  profileOverride: z.string().max(20000).optional(),
});

export const StarScores = z.object({
  situation: z.number().min(0).max(10),
  task: z.number().min(0).max(10),
  action: z.number().min(0).max(10),
  result: z.number().min(0).max(10),
});

export const Feedback = z.object({
  overallScore: z.number().min(0).max(10),
  strengths: z.array(z.string().min(1)).min(1).max(6),
  improvements: z.array(z.string().min(1)).min(1).max(6),
  starScores: StarScores.optional(),
  modelAnswer: z.string().min(1),
});

export const JdFetchRequest = z.object({ url: z.string().url() });

export type TQuestionType = z.infer<typeof QuestionType>;
export type TDifficulty = z.infer<typeof Difficulty>;
export type TAnswerMode = z.infer<typeof AnswerMode>;
export type TChoice = z.infer<typeof Choice>;
export type TGeneratedQuestion = z.infer<typeof GeneratedQuestion>;
export type TFeedback = z.infer<typeof Feedback>;
