export function AboutPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
          About CodeLens
        </h1>
        <p className="mt-1 text-sm text-cyan-300 font-medium">
          Intelligent Multi-Language Code Analysis and DSA Visualization Platform
        </p>
      </div>

      <section className="p-6 rounded-xl border border-slate-800 bg-[#0f172a] space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-100">Project Purpose</h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          CodeLens is an educational developer platform designed to help programming students understand code, identify common programming issues, estimate algorithm complexity, and learn data structures and algorithms through interactive visualizations.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          Developed as an individual undergraduate portfolio project in Artificial Intelligence and Data Science, CodeLens focuses on transparent, browser-first static inspection and genuine algorithmic visualizations without requiring paid subscriptions or external API keys.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="p-6 rounded-xl border border-slate-800 bg-[#0f172a] space-y-2">
          <h2 className="font-display text-base font-semibold text-slate-100">Technology Stack</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            React, TypeScript, Vite, Tailwind CSS, CodeMirror 6, Chart.js, Lucide Icons, and browser-based analysis modules.
          </p>
        </section>

        <section className="p-6 rounded-xl border border-slate-800 bg-[#0f172a] space-y-2">
          <h2 className="font-display text-base font-semibold text-slate-100">Project Category</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Artificial Intelligence and Data Science / Software Development / Educational Technology
          </p>
        </section>
      </div>

      <section className="p-6 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-100">Privacy, Security &amp; Analysis Scope</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li>Source code entered in the editor stays in your browser and is never transmitted to a third-party server.</li>
          <li>History and study progress are persisted locally in browser LocalStorage and can be cleared anytime from the Dashboard.</li>
          <li>CodeLens never uses <code className="text-cyan-300">eval()</code> or server-side execution of untrusted snippets.</li>
          <li>Static analysis, complexity estimation, and code explanations are rule-based and pattern-driven; they complement rather than replace full native compilers.</li>
        </ul>
      </section>
    </div>
  );
}
