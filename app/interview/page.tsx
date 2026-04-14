"use client";
import { useEffect, useRef, useState } from "react";
import type { TAnswerMode, TDifficulty, TGeneratedQuestion, TQuestionType, TFeedback, TChoice } from "@/lib/schemas";

const STORAGE_KEY = "prep.profileOverride";
const TYPES: { value: TQuestionType; label: string; sub: string }[] = [
  { value: "behavioral", label: "Behavioral", sub: "STAR method" },
  { value: "case", label: "Case", sub: "Open-ended" },
  { value: "situational", label: "Situational", sub: "Judgment" },
];
const DIFFS: TDifficulty[] = ["easy", "medium", "hard"];

export default function InterviewPage() {
  const [type, setType] = useState<TQuestionType>("behavioral");
  const [difficulty, setDifficulty] = useState<TDifficulty>("medium");
  const [answerMode, setAnswerMode] = useState<TAnswerMode>("freeform");
  const [jdInput, setJdInput] = useState("");
  const [jdResolved, setJdResolved] = useState<string>("");
  const [jdLoading, setJdLoading] = useState(false);
  const [jdError, setJdError] = useState<string | null>(null);

  const [question, setQuestion] = useState<TGeneratedQuestion | null>(null);
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const [freeText, setFreeText] = useState("");
  const [mcChoice, setMcChoice] = useState<"A" | "B" | "C" | "D" | null>(null);
  const [feedback, setFeedback] = useState<TFeedback | null>(null);
  const [fbLoading, setFbLoading] = useState(false);
  const [fbError, setFbError] = useState<string | null>(null);

  const feedbackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (feedback && feedbackRef.current) {
      feedbackRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [feedback]);

  const getProfileOverride = (): string | undefined => {
    if (typeof window === "undefined") return undefined;
    const v = localStorage.getItem(STORAGE_KEY);
    return v?.trim() ? v : undefined;
  };

  const looksLikeUrl = (s: string) => /^https?:\/\//i.test(s.trim());

  const resolveJd = async (): Promise<string | undefined> => {
    const input = jdInput.trim();
    if (!input) return undefined;
    if (!looksLikeUrl(input)) return input;
    setJdLoading(true);
    setJdError(null);
    try {
      const res = await fetch("/api/jd-fetch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: input }),
      });
      const data = await res.json();
      if (!res.ok) {
        setJdError(data.error || "Could not fetch URL");
        return undefined;
      }
      setJdResolved(data.text);
      return data.text as string;
    } catch (e) {
      setJdError(e instanceof Error ? e.message : "Fetch failed");
      return undefined;
    } finally {
      setJdLoading(false);
    }
  };

  const generate = async () => {
    setGenLoading(true);
    setGenError(null);
    setQuestion(null);
    setFeedback(null);
    setFreeText("");
    setMcChoice(null);

    const jobDescription = await resolveJd();

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type,
          difficulty,
          answerMode,
          jobDescription,
          profileOverride: getProfileOverride(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGenError(data.error || "Generation failed");
        return;
      }
      setQuestion(data);
    } catch (e) {
      setGenError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!question) return;
    if (answerMode === "freeform" && !freeText.trim()) return;
    if (answerMode === "multiple_choice" && !mcChoice) return;

    setFbLoading(true);
    setFbError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type,
          question: question.question,
          rubric: question.rubric,
          choices: question.choices,
          answer:
            answerMode === "freeform"
              ? { mode: "freeform", text: freeText }
              : { mode: "multiple_choice", choiceId: mcChoice },
          profileOverride: getProfileOverride(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFbError(data.error || "Feedback failed");
        return;
      }
      setFeedback(data);
    } catch (e) {
      setFbError(e instanceof Error ? e.message : "Feedback failed");
    } finally {
      setFbLoading(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-6 pt-10 pb-24 grid md:grid-cols-[320px_1fr] gap-8">
      {/* Controls */}
      <aside className="card p-6 h-fit md:sticky md:top-24">
        <h2 className="font-serif text-xl mb-5">Setup</h2>

        <Label>Question type</Label>
        <div className="grid grid-cols-1 gap-2 mb-5">
          {TYPES.map((t) => (
            <button
              key={t.value}
              aria-pressed={type === t.value}
              onClick={() => setType(t.value)}
              className="pill-toggle text-left flex justify-between items-center"
            >
              <span>{t.label}</span>
              <span className="text-xs opacity-60">{t.sub}</span>
            </button>
          ))}
        </div>

        <Label>Difficulty</Label>
        <div className="flex gap-2 mb-5">
          {DIFFS.map((d) => (
            <button
              key={d}
              aria-pressed={difficulty === d}
              onClick={() => setDifficulty(d)}
              className="pill-toggle flex-1 capitalize"
            >
              {d}
            </button>
          ))}
        </div>

        <Label>Answer mode</Label>
        <div className="flex gap-2 mb-5">
          <button
            aria-pressed={answerMode === "freeform"}
            onClick={() => setAnswerMode("freeform")}
            className="pill-toggle flex-1"
          >
            Write
          </button>
          <button
            aria-pressed={answerMode === "multiple_choice"}
            onClick={() => setAnswerMode("multiple_choice")}
            className="pill-toggle flex-1"
          >
            Multiple choice
          </button>
        </div>

        <Label>Job description (optional)</Label>
        <textarea
          className="textarea text-sm"
          rows={4}
          placeholder="Paste a job description or a URL…"
          value={jdInput}
          onChange={(e) => {
            setJdInput(e.target.value);
            setJdResolved("");
            setJdError(null);
          }}
        />
        {jdLoading && <div className="text-xs text-[var(--muted)] mt-2">Fetching URL…</div>}
        {jdError && <div className="text-xs text-[var(--warning)] mt-2">{jdError}</div>}
        {jdResolved && !jdError && (
          <div className="text-xs text-[var(--success)] mt-2">
            Fetched {jdResolved.length.toLocaleString()} chars.
          </div>
        )}

        <button onClick={generate} disabled={genLoading} className="btn-primary w-full mt-6">
          {genLoading ? "Generating…" : question ? "New question" : "Generate question"}
        </button>
      </aside>

      {/* Main */}
      <div className="space-y-6">
        {genError && (
          <div className="card p-4 border-[var(--warning)] text-sm text-[var(--warning)]">
            {genError}
          </div>
        )}

        {genLoading && <QuestionSkeleton />}

        {question && !genLoading && (
          <div className="card p-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="chip">{type}</span>
              <span className="chip" style={{ background: "rgba(251,191,36,0.1)", color: "#fbbf24", borderColor: "rgba(251,191,36,0.25)" }}>
                {difficulty}
              </span>
            </div>
            <h2 className="font-serif text-2xl leading-snug mb-6">{question.question}</h2>

            {question.rubric?.length ? (
              <details className="mb-6">
                <summary className="text-sm text-[var(--muted)] cursor-pointer hover:text-[var(--foreground)]">
                  What a strong answer covers
                </summary>
                <ul className="mt-3 space-y-1.5 text-sm prose-soft list-disc ml-5">
                  {question.rubric.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </details>
            ) : null}

            {answerMode === "freeform" ? (
              <div>
                <Label>Your answer</Label>
                <textarea
                  className="textarea"
                  rows={10}
                  placeholder="Take your time. Be specific — names, numbers, tradeoffs…"
                  value={freeText}
                  onChange={(e) => setFreeText(e.target.value)}
                />
                <div className="text-xs text-[var(--muted)] mt-2">
                  {freeText.trim().split(/\s+/).filter(Boolean).length} words
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Pick the strongest option</Label>
                {(question.choices || []).map((c) => (
                  <ChoiceRow
                    key={c.id}
                    choice={c}
                    selected={mcChoice === c.id}
                    onSelect={() => setMcChoice(c.id)}
                  />
                ))}
              </div>
            )}

            <button
              onClick={submitAnswer}
              disabled={fbLoading || (answerMode === "freeform" ? !freeText.trim() : !mcChoice)}
              className="btn-primary mt-6"
            >
              {fbLoading ? "Analyzing…" : "Submit for feedback"}
            </button>
          </div>
        )}

        {fbLoading && <FeedbackSkeleton />}
        {fbError && (
          <div className="card p-4 border-[var(--warning)] text-sm text-[var(--warning)]">{fbError}</div>
        )}
        {feedback && !fbLoading && (
          <div ref={feedbackRef}>
            <FeedbackView f={feedback} isBehavioral={type === "behavioral"} />
          </div>
        )}

        {!question && !genLoading && !genError && (
          <div className="card p-10 text-center">
            <div className="text-[var(--muted)] text-sm">
              Set your preferences on the left and generate your first question.
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
      {children}
    </div>
  );
}

function ChoiceRow({ choice, selected, onSelect }: { choice: TChoice; selected: boolean; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className={`w-full text-left p-4 rounded-xl border transition-all ${
        selected
          ? "border-[var(--accent)] bg-[rgba(124,140,255,0.08)]"
          : "border-[var(--border)] hover:border-[var(--muted)]"
      }`}
    >
      <div className="flex items-start gap-3">
        <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${
          selected ? "bg-[var(--accent)] text-[#0a0b10]" : "bg-[#0c0e15] text-[var(--muted)] border border-[var(--border)]"
        }`}>
          {choice.id}
        </span>
        <span className="text-sm leading-relaxed">{choice.text}</span>
      </div>
    </button>
  );
}

function FeedbackView({ f, isBehavioral }: { f: TFeedback; isBehavioral: boolean }) {
  return (
    <div className="space-y-5">
      <div className="card p-6 flex items-center justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-[var(--muted)] mb-1">Overall</div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-5xl">{f.overallScore.toFixed(1)}</span>
            <span className="text-[var(--muted)]">/ 10</span>
          </div>
        </div>
        <div className="w-48">
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${Math.min(100, f.overallScore * 10)}%` }} />
          </div>
        </div>
      </div>

      {isBehavioral && f.starScores && (
        <div className="card p-6">
          <h3 className="font-semibold mb-4">STAR breakdown</h3>
          <div className="space-y-3">
            {(["situation", "task", "action", "result"] as const).map((k) => (
              <div key={k}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="capitalize">{k}</span>
                  <span className="text-[var(--muted)]">{f.starScores![k].toFixed(1)} / 10</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${Math.min(100, f.starScores![k] * 10)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        <div className="card p-6">
          <h3 className="font-semibold mb-3 text-[var(--success)]">Strengths</h3>
          <ul className="space-y-2 prose-soft text-sm">
            {f.strengths.map((s, i) => (
              <li key={i} className="flex gap-2"><span className="text-[var(--success)]">✓</span><span>{s}</span></li>
            ))}
          </ul>
        </div>
        <div className="card p-6">
          <h3 className="font-semibold mb-3 text-[var(--warning)]">Areas to improve</h3>
          <ul className="space-y-2 prose-soft text-sm">
            {f.improvements.map((s, i) => (
              <li key={i} className="flex gap-2"><span className="text-[var(--warning)]">→</span><span>{s}</span></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold mb-3">Model answer</h3>
        <p className="prose-soft text-sm whitespace-pre-wrap">{f.modelAnswer}</p>
      </div>
    </div>
  );
}

function QuestionSkeleton() {
  return (
    <div className="card p-8">
      <div className="skeleton h-5 w-24 mb-4" />
      <div className="skeleton h-8 w-3/4 mb-3" />
      <div className="skeleton h-8 w-1/2 mb-8" />
      <div className="skeleton h-32 w-full" />
    </div>
  );
}

function FeedbackSkeleton() {
  return (
    <div className="space-y-4">
      <div className="card p-6"><div className="skeleton h-14 w-full" /></div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-6"><div className="skeleton h-24 w-full" /></div>
        <div className="card p-6"><div className="skeleton h-24 w-full" /></div>
      </div>
    </div>
  );
}
