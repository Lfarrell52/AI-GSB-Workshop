import Link from "next/link";

export default function Landing() {
  return (
    <section className="max-w-6xl mx-auto px-6 pt-20 pb-32">
      <div className="max-w-3xl">
        <div className="chip mb-6">AI-powered interview prep</div>
        <h1 className="font-serif text-6xl md:text-7xl leading-[1.05] tracking-tight mb-6">
          Rehearse the interview
          <br />
          <span className="text-[var(--accent)]">before it happens.</span>
        </h1>
        <p className="text-lg text-[var(--muted)] max-w-2xl mb-10 leading-relaxed">
          Behavioral, case, and situational questions — tailored to your background and the role
          you&apos;re chasing. Get sharp, specific feedback on every answer, scored against the STAR
          framework.
        </p>
        <div className="flex items-center gap-3">
          <Link href="/interview" className="btn-primary">
            Start practicing →
          </Link>
          <Link href="/profile" className="btn-ghost">
            Set up profile
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mt-24">
        {[
          {
            title: "Three question modes",
            body: "Behavioral (STAR), open-ended cases, and situational judgment. Pick your difficulty.",
          },
          {
            title: "Job-aware",
            body: "Paste a JD or its URL and we'll tune questions to that specific role's competencies.",
          },
          {
            title: "Honest feedback",
            body: "Strengths, gaps, and a model answer in first person. Quoted evidence, not vibes.",
          },
        ].map((f) => (
          <div key={f.title} className="card p-6">
            <h3 className="font-semibold mb-2">{f.title}</h3>
            <p className="text-sm text-[var(--muted)] leading-relaxed">{f.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
