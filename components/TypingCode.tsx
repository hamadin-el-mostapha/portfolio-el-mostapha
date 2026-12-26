"use client";

import { useEffect, useState } from "react";

const LINES = [
  "const developpeur = {",
  '  nom: "Hamadin El Mostapha",',
  '  stack: ["JavaScript", "React", "PHP", "MySQL"],',
  '  devise: "Turning ideas into real websites",',
  "};",
];

/** Petit extrait de code qui se tape tout seul, comme dans un éditeur. */
export default function TypingCode() {
  const full = LINES.join("\n");
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(full.length);
      return;
    }
    let i = 0;
    const timer = setInterval(() => {
      i += 2;
      setCount(i);
      if (i >= full.length) clearInterval(timer);
    }, 28);
    return () => clearInterval(timer);
  }, [full]);

  return (
    <div className="overflow-hidden rounded-2xl border border-blue-400/20 bg-navy-900/80 shadow-2xl shadow-blue-950/60 backdrop-blur">
      <div className="flex items-center gap-2 border-b border-blue-400/10 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-red-400/80" />
        <span className="h-3 w-3 rounded-full bg-amber-400/80" />
        <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
        <span className="ml-2 font-mono text-xs text-blue-200/60">portfolio.ts</span>
      </div>
      <pre className="min-h-36 overflow-x-auto p-5 font-mono text-sm leading-6 text-sky-100">
        {full.slice(0, count)}
        <span className="caret text-sky-400">▍</span>
      </pre>
    </div>
  );
}
