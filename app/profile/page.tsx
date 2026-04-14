"use client";
import { useEffect, useState } from "react";

const STORAGE_KEY = "prep.profileOverride";

const TEMPLATE = `## Industry
<!-- e.g., SaaS / FinTech / Consulting -->

## Experience Level
<!-- e.g., Senior (6-10 yrs) -->

## Current Role

## Target Role

## Career Goals

## Skills & Strengths

## Weaknesses / Growth Areas

## Notable Accomplishments
`;

export default function ProfilePage() {
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    setValue(stored || TEMPLATE);
  }, []);

  const save = () => {
    localStorage.setItem(STORAGE_KEY, value);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const reset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setValue(TEMPLATE);
  };

  return (
    <section className="max-w-4xl mx-auto px-6 pt-28 pb-20">
      <h1 className="font-serif text-4xl mb-3">Profile</h1>
      <p className="text-[var(--muted)] mb-8 max-w-2xl">
        Personalize questions and feedback. This stacks on top of your project&apos;s{" "}
        <code className="text-xs bg-[#0c0e15] px-1.5 py-0.5 rounded">CLAUDE.md</code> file and is
        stored only in your browser.
      </p>

      <textarea
        className="textarea font-mono text-sm"
        rows={22}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />

      <div className="flex items-center gap-3 mt-4">
        <button onClick={save} className="btn-primary">
          Save profile
        </button>
        <button onClick={reset} className="btn-ghost">
          Reset to template
        </button>
        {saved && <span className="text-sm text-[var(--success)]">Saved</span>}
      </div>
    </section>
  );
}
