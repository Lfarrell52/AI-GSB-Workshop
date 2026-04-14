import Link from "next/link";

const QUESTION_CARDS = [
  { label: "01", kind: "BEHAVIORAL", tag: "STAR" },
  { label: "02", kind: "CASE STUDY", tag: "STRUCTURED" },
  { label: "03", kind: "SITUATIONAL", tag: "JUDGMENT" },
  { label: "04", kind: "BEHAVIORAL", tag: "LEADERSHIP" },
  { label: "05", kind: "CASE STUDY", tag: "MARKET" },
  { label: "06", kind: "SITUATIONAL", tag: "CONFLICT" },
  { label: "07", kind: "BEHAVIORAL", tag: "FAILURE" },
  { label: "08", kind: "CASE STUDY", tag: "PRODUCT" },
  { label: "09", kind: "SITUATIONAL", tag: "ETHICS" },
];

export default function Landing() {
  return (
    <section className="min-h-screen flex flex-col">
      {/* Issue label (top-right marker sits in layout header, here we add its pair) */}
      <div className="fixed top-8 right-8 z-40 font-mono text-[11px] tracking-[0.2em] uppercase text-right leading-relaxed pointer-events-none">
        <div className="opacity-0">spacer</div>
        <div className="opacity-60">ISSUE 01</div>
        <div className="opacity-60">CURATED INTERVIEWS</div>
      </div>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 pt-32 pb-8">
        <div className="perspective-row w-full max-w-6xl">
          {QUESTION_CARDS.map((c) => (
            <div key={c.label} className="perspective-card">
              <div className="text-[10px] tracking-[0.2em] opacity-50">{c.label}</div>
              <div>
                <div className="text-[10px] tracking-[0.2em] opacity-60 mb-1">{c.tag}</div>
                <div className="text-[11px] tracking-[0.18em]">{c.kind}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom editorial block */}
      <div className="flex flex-col items-center text-center px-8 pb-20">
        <div className="label-mono mb-4">BEGIN</div>
        <h1 className="serif-italic text-4xl md:text-5xl leading-tight max-w-2xl mb-8">
          Rehearse the interview<br />before it happens.
        </h1>

        <div className="w-full max-w-md border-b border-foreground pb-2 mb-6 flex items-center justify-between">
          <Link href="/interview" className="font-mono text-[11px] tracking-[0.2em] uppercase hover:opacity-60 transition">
            Start practicing
          </Link>
          <Link href="/interview" className="font-mono text-[11px] tracking-[0.2em] uppercase">
            →
          </Link>
        </div>

        <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--muted)]">
          <Link href="/profile" className="hover:text-[var(--foreground)] transition">Set up profile</Link>
          <span className="mx-3">·</span>
          <span>Behavioral · Case · Situational</span>
        </div>
      </div>
    </section>
  );
}
