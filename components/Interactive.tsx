"use client";

/**
 * Expériences interactives du portfolio (Master Prompt).
 * Léger par conception : transform/opacity + canvas, aucun filtre blur,
 * effets curseur/3D désactivés sur tactile, prefers-reduced-motion respecté.
 */
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as RPointerEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import type { Content, Project, Skill } from "@/lib/types";

/* ---------- hooks ---------- */

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return reduced;
}

function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    setFine(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);
  return fine;
}

/* ---------- 1. Preloader cinématique (une fois par session) ---------- */

export function Preloader() {
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      sessionStorage.getItem("portfolio-preloaded")
    ) {
      setGone(true);
      return;
    }
    document.documentElement.style.overflow = "hidden";
    const t0 = performance.now();
    const D = 1500;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / D);
      setPct(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        sessionStorage.setItem("portfolio-preloaded", "1");
        setLeaving(true);
        document.documentElement.style.overflow = "";
        setTimeout(() => setGone(true), 550);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (gone) return null;
  const blocks = ["Navbar", "Hero", "Photo", "Projets", "Compétences", "Contact"];
  return (
    <div
      aria-hidden
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-ink transition-opacity duration-500"
      style={{ opacity: leaving ? 0 : 1, pointerEvents: leaving ? "none" : "auto" }}
    >
      <p className="font-display text-5xl tracking-wide uppercase sm:text-7xl">
        Port<span className="text-blood">folio</span>
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-2 px-5">
        {blocks.map((b, i) => (
          <span
            key={b}
            className="rounded-md border px-3 py-1 text-xs font-bold tracking-widest uppercase transition-all duration-300"
            style={{
              opacity: pct >= (i + 1) * 15 ? 1 : 0.15,
              transform: pct >= (i + 1) * 15 ? "none" : "translateY(10px) scale(0.95)",
              borderColor: pct >= (i + 1) * 15 ? "#e10600" : "rgba(255,255,255,.2)",
              color: pct >= (i + 1) * 15 ? "#fff" : "rgba(255,255,255,.5)",
            }}
          >
            {b}
          </span>
        ))}
      </div>
      <div className="mt-8 h-1 w-64 overflow-hidden rounded-full bg-white/10">
        <div className="h-full bg-blood transition-[width] duration-100" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-3 font-display text-2xl text-blood">{pct}%</p>
    </div>
  );
}

/* ---------- 8. Curseur lumineux + traînée de particules (desktop) ---------- */

export function CustomCursor() {
  const ref = useRef<HTMLCanvasElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!fine || reduced || !ref.current) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = (canvas.width = innerWidth);
    let h = (canvas.height = innerHeight);
    const onResize = () => {
      w = canvas.width = innerWidth;
      h = canvas.height = innerHeight;
    };
    addEventListener("resize", onResize);
    const mouse = { x: -100, y: -100 };
    const glow = { x: -100, y: -100 };
    type P = { x: number; y: number; vx: number; vy: number; life: number; hue: number };
    const parts: P[] = [];
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (parts.length < 70)
        parts.push({
          x: e.clientX, y: e.clientY,
          vx: (Math.random() - 0.5) * 0.7, vy: (Math.random() - 0.5) * 0.7,
          life: 1, hue: Math.random() > 0.5 ? 200 : 185,
        });
    };
    addEventListener("pointermove", onMove, { passive: true });
    let raf = 0;
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      glow.x += (mouse.x - glow.x) * 0.18;
      glow.y += (mouse.y - glow.y) * 0.18;
      const g = ctx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, 42);
      g.addColorStop(0, "rgba(56,189,248,0.20)");
      g.addColorStop(1, "rgba(56,189,248,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(glow.x, glow.y, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(125,211,252,0.8)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(glow.x, glow.y, 13, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy; p.life -= 0.025;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.fillStyle = `hsla(${p.hue},95%,65%,${p.life * 0.8})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2 * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", onResize);
      removeEventListener("pointermove", onMove);
    };
  }, [fine, reduced]);

  if (!fine || reduced) return null;
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[80]" />;
}

/* ---------- 12. Magnétique + scramble + reveal ---------- */

export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  return (
    <span
      ref={ref}
      className="inline-block transition-transform duration-200 ease-out"
      onPointerMove={(e) => {
        if (!fine || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        ref.current.style.transform = `translate(${x}px,${y}px)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = "";
      }}
    >
      {children}
    </span>
  );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/@";
export function Scramble({ text, className }: { text: string; className?: string }) {
  const [out, setOut] = useState(text);
  const reduced = useReducedMotion();
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const run = () => {
    if (reduced) return;
    let frame = 0;
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      frame++;
      setOut(
        text.split("").map((c, i) =>
          c === " " || i < frame / 2 ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        ).join(""),
      );
      if (frame / 2 >= text.length) {
        if (timer.current) clearInterval(timer.current);
        setOut(text);
      }
    }, 35);
  };
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  return (
    <span className={className} onPointerEnter={run}>
      {out}
    </span>
  );
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: on ? 1 : 0,
        transform: on ? "none" : "translateY(26px)",
        transition: `opacity .6s ease ${delay}ms, transform .6s cubic-bezier(.22,1,.36,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ---------- 2. Typographie cinétique ---------- */

export function KineticWord({ word, className }: { word: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  return (
    <span
      ref={ref}
      aria-hidden
      className={className}
      onPointerMove={(e) => {
        if (!fine || !ref.current) return;
        const letters = ref.current.querySelectorAll<HTMLElement>("[data-letter]");
        letters.forEach((el) => {
          const r = el.getBoundingClientRect();
          const dist = Math.abs(e.clientX - (r.left + r.width / 2));
          const lift = Math.max(0, 26 - dist / 9);
          el.style.transform = `translateY(${-lift}px)`;
        });
      }}
      onPointerLeave={() => {
        ref.current?.querySelectorAll<HTMLElement>("[data-letter]").forEach((el) => {
          el.style.transform = "";
        });
      }}
    >
      {word.split("").map((c, i) => (
        <span
          key={i}
          data-letter
          className="kinetic-letter inline-block transition-transform duration-200"
          style={{ animationDelay: `${i * 70}ms` }}
        >
          {c}
        </span>
      ))}
    </span>
  );
}

export function Typewriter({ lines, className }: { lines: string[]; className?: string }) {
  const [text, setText] = useState(lines[0] ?? "");
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || lines.length < 2) { setText(lines[0] ?? ""); return; }
    let li = 0, ci = lines[0].length, deleting = true, wait = 14;
    const id = setInterval(() => {
      if (wait > 0) { wait--; return; }
      const line = lines[li];
      if (deleting) {
        ci--;
        if (ci <= 0) { deleting = false; li = (li + 1) % lines.length; ci = 0; }
      } else {
        ci++;
        if (ci >= lines[li].length) { deleting = true; wait = 22; }
      }
      setText(lines[li].slice(0, ci));
    }, 65);
    return () => clearInterval(id);
  }, [lines, reduced]);
  return (
    <span className={className}>
      {text}
      <span aria-hidden className="type-caret-blink ml-1 inline-block h-[0.9em] w-[3px] translate-y-[0.12em] bg-blood" />
    </span>
  );
}

/* ---------- données techno (authentiques) ---------- */

const TECH_INFO: Record<string, { short: string; desc: string; color: string }> = {
  JavaScript: { short: "JS", desc: "Langage principal de mes interfaces et de mes applications web interactives.", color: "#f7df1e" },
  React: { short: "Re", desc: "Interfaces modernes et composants réutilisables, utilisés dans LettMotes et Memoria Duel.", color: "#61dafb" },
  PHP: { short: "PHP", desc: "Backend et logique serveur pour des applications web dynamiques.", color: "#8892bf" },
  MySQL: { short: "SQL", desc: "Bases de données relationnelles : conception, requêtes et gestion des données.", color: "#4479a1" },
  Python: { short: "Py", desc: "Scripts, logique et résolution de problèmes en Python.", color: "#3776ab" },
  HTML5: { short: "H5", desc: "Structure sémantique et accessible des pages web.", color: "#e34f26" },
  CSS3: { short: "C3", desc: "Mise en page responsive, animations et interfaces soignées.", color: "#1572b6" },
  "Node.js": { short: "No", desc: "API et services backend en JavaScript, utilisés dans LettMotes.", color: "#68a063" },
  Git: { short: "Git", desc: "Gestion de versions et historique propre de chaque projet.", color: "#f05032" },
  GitHub: { short: "GH", desc: "Hébergement du code, collaboration et déploiement de mes projets.", color: "#ffffff" },
  "Microsoft Word": { short: "W", desc: "Documents professionnels et mise en forme avancée.", color: "#2b579a" },
  "Microsoft Excel": { short: "X", desc: "Tableaux, formules et organisation de données.", color: "#217346" },
  "Microsoft PowerPoint": { short: "P", desc: "Présentations claires et professionnelles.", color: "#d24726" },
};
const info = (name: string) =>
  TECH_INFO[name] ?? { short: name.slice(0, 2), desc: "Compétence utilisée dans mes projets.", color: "#e10600" };

function TechBadge({ name, size = 40 }: { name: string; size?: number }) {
  const t = info(name);
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-lg font-display"
      style={{
        width: size, height: size, fontSize: size * 0.36,
        color: t.color, border: `1.5px solid ${t.color}66`, background: `${t.color}14`,
      }}
    >
      {t.short}
    </span>
  );
}

function TechDetail({ skill, onClose }: { skill: Skill; onClose: () => void }) {
  return (
    <div className="tech-detail rounded-2xl border border-blood/50 bg-smoke p-5" role="status">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <TechBadge name={skill.name} size={48} />
          <div>
            <p className="font-display text-2xl tracking-wide uppercase">{skill.name}</p>
            <p className="text-xs font-bold tracking-widest text-blood uppercase">
              {skill.category} · {skill.level}
            </p>
          </div>
        </div>
        <button onClick={onClose} aria-label="Fermer" className="text-white/50 transition hover:text-white">✕</button>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-white/75">{info(skill.name).desc}</p>
    </div>
  );
}

/* ---------- 3 + 7. Cartes projets déplaçables + mini-navigateur ---------- */

export function DraggableProjects({ projects }: { projects: Project[] }) {
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const [tilt, setTilt] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<Project | null>(null);
  const drag = useRef<{ id: string; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const reduced = useReducedMotion();

  const down = (e: RPointerEvent, p: Project) => {
    const o = offsets[p.id] ?? { x: 0, y: 0 };
    drag.current = { id: p.id, sx: e.clientX, sy: e.clientY, ox: o.x, oy: o.y, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: RPointerEvent, p: Project) => {
    const dr = drag.current;
    if (dr && dr.id === p.id) {
      const dx = e.clientX - dr.sx, dy = e.clientY - dr.sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) dr.moved = true;
      if (dr.moved)
        setOffsets((s) => ({ ...s, [p.id]: { x: dr.ox + dx, y: dr.oy + dy } }));
      return;
    }
    if (reduced || e.pointerType !== "mouse") return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -8;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
    setTilt((s) => ({ ...s, [p.id]: `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.03)` }));
  };
  const up = (p: Project) => {
    if (drag.current && !drag.current.moved) setOpen(p);
    drag.current = null;
  };

  return (
    <>
      <p className="mt-4 text-sm text-white/50">
        Glisse les cartes pour les déplacer, clique pour ouvrir le projet.
        <button
          onClick={() => setOffsets({})}
          className="ml-3 font-bold text-blood transition hover:text-white"
        >
          Réinitialiser
        </button>
      </p>
      <div className="mt-8 grid gap-8 md:grid-cols-3">
        {projects.map((p, i) => {
          const o = offsets[p.id] ?? { x: 0, y: 0 };
          return (
            <article
              key={p.id}
              role="button"
              tabIndex={0}
              aria-label={`Ouvrir ${p.title}`}
              onPointerDown={(e) => down(e, p)}
              onPointerMove={(e) => move(e, p)}
              onPointerUp={() => up(p)}
              onPointerLeave={() => setTilt((s) => ({ ...s, [p.id]: "" }))}
              onKeyDown={(e) => { if (e.key === "Enter") setOpen(p); }}
              className="group cursor-grab touch-pan-y overflow-hidden rounded-2xl border border-white/10 bg-ink select-none transition-shadow duration-300 hover:border-blood/60 hover:shadow-[0_18px_50px_rgba(225,6,0,0.25)] active:cursor-grabbing"
              style={{
                transform: `translate(${o.x}px,${o.y}px) ${tilt[p.id] ?? ""}`,
                zIndex: o.x || o.y ? 5 : 1,
                position: "relative",
              }}
            >
              {p.image ? (
                <div className="overflow-hidden">
                  <Image
                    src={p.image} alt={p.title} width={960} height={600} loading="lazy"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    unoptimized={p.image.endsWith(".svg")}
                    draggable={false}
                    className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
              ) : null}
              <div className="p-6">
                <p className="font-display text-3xl text-blood">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="font-display mt-2 text-2xl tracking-wide uppercase">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/70">{p.description}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {p.technologies.map((t) => (
                    <li key={t} className="rounded-full border border-blood/50 px-3 py-1 text-xs font-bold text-red-200">{t}</li>
                  ))}
                </ul>
                <span className="mt-5 inline-block font-bold text-blood">Ouvrir le projet →</span>
              </div>
            </article>
          );
        })}
      </div>
      {open ? <BrowserPreview project={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

function BrowserPreview({ project, onClose }: { project: Project; onClose: () => void }) {
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    addEventListener("keydown", fn);
    document.documentElement.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", fn);
      document.documentElement.style.overflow = "";
    };
  }, [onClose]);
  const isGithub = project.link.includes("github.com");
  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
      role="dialog" aria-modal="true" aria-label={project.title}
    >
      <div
        className="browser-window w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-coal shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 bg-smoke px-4 py-3">
          <span className="flex gap-1.5" aria-hidden>
            <i className="h-3 w-3 rounded-full bg-blood" />
            <i className="h-3 w-3 rounded-full bg-yellow-500" />
            <i className="h-3 w-3 rounded-full bg-green-500" />
          </span>
          <span className="min-w-0 flex-1 truncate rounded-md bg-ink px-3 py-1 text-xs text-white/60">
            🔒 {project.link.replace("https://", "")}
          </span>
          <button onClick={onClose} aria-label="Fermer" className="text-white/60 transition hover:text-white">✕</button>
        </div>
        {project.image ? (
          <Image
            src={project.image} alt={project.title} width={1200} height={700}
            sizes="(max-width: 768px) 100vw, 768px"
            unoptimized={project.image.endsWith(".svg")}
            className="aspect-[16/9] w-full object-cover"
          />
        ) : null}
        <div className="p-6">
          <h3 className="font-display text-3xl tracking-wide uppercase">{project.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/75">{project.description}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.technologies.map((t) => (
              <li key={t} className="rounded-full border border-blood/50 px-3 py-1 text-xs font-bold text-red-200">{t}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={project.link} target="_blank" rel="noreferrer"
               className="rounded-full bg-blood px-6 py-3 font-bold transition hover:bg-blood-dark">
              {isGithub ? "Voir sur GitHub" : "Live Demo →"}
            </a>
            {!isGithub ? (
              <a href="https://github.com/hamadin-el-mostapha" target="_blank" rel="noreferrer"
                 className="rounded-full border border-white/25 px-6 py-3 font-bold transition hover:border-blood hover:text-blood">
                GitHub
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 4. Arbre de compétences ---------- */

const BRANCHES: { name: string; icon: string; skills: string[] }[] = [
  { name: "Frontend Development", icon: "◈", skills: ["HTML5", "CSS3", "JavaScript", "React"] },
  { name: "Backend Development", icon: "⬢", skills: ["PHP", "Node.js", "Python"] },
  { name: "Database", icon: "◉", skills: ["MySQL"] },
  { name: "Tools & Technologies", icon: "⚙", skills: ["Git", "GitHub"] },
  { name: "Bureautique", icon: "▦", skills: ["Microsoft Word", "Microsoft Excel", "Microsoft PowerPoint"] },
];

export function SkillsTree({ skills }: { skills: Skill[] }) {
  const [openBranch, setOpenBranch] = useState<string | null>("Frontend Development");
  const [selected, setSelected] = useState<Skill | null>(null);
  const byName = new Map(skills.map((s) => [s.name, s]));
  return (
    <div className="mt-14">
      <h3 className="font-display text-3xl tracking-wide uppercase">
        Arbre des <span className="text-blood">compétences</span>
      </h3>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="relative pl-6">
          <span aria-hidden className="absolute top-2 bottom-2 left-[7px] w-0.5 bg-gradient-to-b from-blood via-white/20 to-transparent" />
          {BRANCHES.map((b) => {
            const open = openBranch === b.name;
            const items = b.skills.map((n) => byName.get(n)).filter(Boolean) as Skill[];
            if (!items.length) return null;
            return (
              <div key={b.name} className="relative mb-5">
                <span aria-hidden className="absolute top-3 -left-6 h-4 w-4 rounded-full border-2 border-blood bg-ink" />
                <button
                  onClick={() => setOpenBranch(open ? null : b.name)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between rounded-xl border border-white/12 bg-smoke px-5 py-3 text-left font-bold transition hover:border-blood/60"
                >
                  <span><span className="mr-2 text-blood" aria-hidden>{b.icon}</span>{b.name}</span>
                  <span aria-hidden className="text-blood transition-transform duration-300" style={{ transform: open ? "rotate(90deg)" : "none" }}>▸</span>
                </button>
                <div
                  className="grid transition-all duration-500 ease-out"
                  style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }}
                >
                  <div className="overflow-hidden">
                    <ul className="relative mt-3 ml-4 space-y-2 border-l border-dashed border-white/20 pl-6">
                      {items.map((s, i) => (
                        <li
                          key={s.id}
                          className="relative transition-all duration-400"
                          style={{
                            opacity: open ? 1 : 0,
                            transform: open ? "none" : "translateX(-14px)",
                            transitionDelay: `${i * 80}ms`,
                          }}
                        >
                          <span aria-hidden className="absolute top-1/2 -left-6 h-px w-5 bg-blood/60" />
                          <button
                            onClick={() => setSelected(s)}
                            className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm font-semibold transition hover:border-blood hover:text-red-200 ${
                              selected?.id === s.id ? "border-blood bg-blood/10" : "border-white/12 bg-coal"
                            }`}
                          >
                            <TechBadge name={s.name} size={30} />
                            {s.name}
                            <span className="text-xs text-white/45">{s.level}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div>
          {selected ? (
            <TechDetail skill={selected} onClose={() => setSelected(null)} />
          ) : (
            <p className="rounded-2xl border border-dashed border-white/15 p-5 text-sm text-white/55">
              Clique sur une branche pour l&apos;ouvrir, puis sur une technologie pour voir son détail.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- 5. Cubes 3D flottants ---------- */

export function TechCubes({ skills }: { skills: Skill[] }) {
  const [selected, setSelected] = useState<Skill | null>(null);
  const [rot, setRot] = useState(0);
  const drag = useRef<{ x: number; rot: number } | null>(null);
  const main = skills.filter((s) =>
    ["React", "JavaScript", "PHP", "MySQL", "Python", "GitHub"].includes(s.name),
  );
  const faces = ["front", "back", "right", "left", "top", "bottom"] as const;
  const faceTransform: Record<string, string> = {
    front: "rotateY(0deg) translateZ(44px)",
    back: "rotateY(180deg) translateZ(44px)",
    right: "rotateY(90deg) translateZ(44px)",
    left: "rotateY(-90deg) translateZ(44px)",
    top: "rotateX(90deg) translateZ(44px)",
    bottom: "rotateX(-90deg) translateZ(44px)",
  };
  return (
    <div className="mt-16">
      <h3 className="font-display text-3xl tracking-wide uppercase">
        Cubes <span className="text-blood">technologiques</span>
      </h3>
      <p className="mt-2 text-sm text-white/50">Glisse pour faire tourner la collection, clique un cube pour son détail.</p>
      <div
        className="mt-6 flex cursor-grab touch-pan-y flex-wrap justify-center gap-10 py-8 active:cursor-grabbing"
        style={{ perspective: "900px" }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, rot }; }}
        onPointerMove={(e) => {
          if (drag.current) setRot(drag.current.rot + (e.clientX - drag.current.x) * 0.5);
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerLeave={() => { drag.current = null; }}
      >
        {main.map((s, i) => {
          const t = info(s.name);
          return (
            <button
              key={s.id}
              onClick={() => setSelected(s)}
              aria-label={s.name}
              className="cube-float relative h-[88px] w-[88px]"
              style={{ animationDelay: `${i * 0.45}s` }}
            >
              <span
                className="cube-spin absolute inset-0"
                style={{ transformStyle: "preserve-3d", animationDelay: `${i * 0.7}s` }}
              >
                <span
                  className="absolute inset-0"
                  style={{ transformStyle: "preserve-3d", transform: `rotateY(${rot}deg)` }}
                >
                  {faces.map((f) => (
                    <span
                      key={f}
                      aria-hidden
                      className="absolute inset-0 flex items-center justify-center rounded-xl font-display text-xl"
                      style={{
                        transform: faceTransform[f],
                        color: t.color,
                        border: `1.5px solid ${t.color}88`,
                        background: "rgba(13,13,13,0.92)",
                        backfaceVisibility: "hidden",
                      }}
                    >
                      {t.short}
                    </span>
                  ))}
                </span>
              </span>
              <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-xs font-bold whitespace-nowrap text-white/70">
                {s.name}
              </span>
            </button>
          );
        })}
      </div>
      {selected ? (
        <div className="mx-auto mt-6 max-w-xl">
          <TechDetail skill={selected} onClose={() => setSelected(null)} />
        </div>
      ) : null}
    </div>
  );
}

/* ---------- 9. Constellation technologique ---------- */

export function Constellation({ skills }: { skills: Skill[] }) {
  const [selected, setSelected] = useState<Skill | null>(null);
  const nodes = skills.slice(0, 13).map((s, i) => {
    const angle = (i / Math.max(1, skills.length)) * Math.PI * 2;
    const radius = i % 2 === 0 ? 34 : 44;
    return { s, x: 50 + Math.cos(angle) * radius * 1.15, y: 50 + Math.sin(angle) * radius * 0.82 };
  });
  const links: [number, number][] = [];
  nodes.forEach((n, i) => {
    const j = nodes.findIndex((m, k) => k !== i && m.s.category === n.s.category);
    if (j > i) links.push([i, j]);
    if (i > 0) links.push([i - 1, i]);
  });
  return (
    <div className="mt-16">
      <h3 className="font-display text-3xl tracking-wide uppercase">
        Constellation <span className="text-blood">techno</span>
      </h3>
      <div className="relative mt-6 overflow-hidden rounded-3xl border border-white/10 bg-[#070b16]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          {links.map(([a, b], i) => (
            <line
              key={i}
              x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y}
              stroke={selected && (nodes[a].s.id === selected.id || nodes[b].s.id === selected.id)
                ? "rgba(56,189,248,.9)" : "rgba(125,211,252,.25)"}
              strokeWidth="0.25"
              className="constellation-line"
            />
          ))}
        </svg>
        <div className="relative h-[380px] sm:h-[440px]">
          <span aria-hidden className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-blood/60 bg-blood/15 px-4 py-2 font-display text-sm tracking-widest uppercase">
            Full Stack
          </span>
          {nodes.map(({ s, x, y }, i) => (
            <button
              key={s.id}
              onClick={() => setSelected(s)}
              aria-label={s.name}
              className="constellation-node group absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.35}s` }}
            >
              <span
                className="block rounded-full transition-transform duration-300 group-hover:scale-150"
                style={{
                  width: selected?.id === s.id ? 16 : 11,
                  height: selected?.id === s.id ? 16 : 11,
                  background: info(s.name).color,
                  boxShadow: `0 0 14px ${info(s.name).color}`,
                }}
              />
              <span className="mt-1 block text-[10px] font-bold whitespace-nowrap text-white/75 sm:text-xs">
                {s.name.replace("Microsoft ", "")}
              </span>
            </button>
          ))}
        </div>
      </div>
      {selected ? (
        <div className="mx-auto mt-6 max-w-xl">
          <TechDetail skill={selected} onClose={() => setSelected(null)} />
          <p className="mt-2 text-center text-xs text-white/50">
            Reliée à : {skills.filter((s) => s.category === selected.category && s.id !== selected.id)
              .map((s) => s.name).join(", ") || "—"}
          </p>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- 6. Parcours (timeline) ---------- */

export function Journey({ content }: { content: Content }) {
  const steps = [
    {
      tag: "Formation",
      title: content.formation,
      text: `Parcours en développement digital à ${content.location} : interfaces, backend, bases de données et produits réels.`,
    },
    ...content.projects.map((p) => ({
      tag: "Projet",
      title: p.title,
      text: p.description,
    })),
    {
      tag: "Aujourd'hui",
      title: content.headline,
      text: `${content.slogan} — applications web modernes, sécurisées et déployées en production.`,
    },
  ];
  return (
    <div className="mt-14">
      <h3 className="font-display text-3xl tracking-wide uppercase">
        Mon <span className="text-blood">parcours</span>
      </h3>
      <div className="relative mt-10 ml-3 border-l-2 border-white/12 pl-8 sm:ml-6">
        <span aria-hidden className="journey-line absolute top-0 -left-[2px] w-[2px] bg-blood" />
        {steps.map((s, i) => (
          <Reveal key={`${s.title}-${i}`} delay={i * 60} className="relative mb-10">
            <span aria-hidden className="absolute top-1 -left-[41px] h-4 w-4 rounded-full border-2 border-blood bg-ink sm:-left-[41px]" />
            <p className="text-xs font-extrabold tracking-widest text-blood uppercase">{s.tag}</p>
            <h4 className="font-display mt-1 text-2xl tracking-wide uppercase">{s.title}</h4>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">{s.text}</p>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

/* ---------- 10. Terminal interactif ---------- */

export function Terminal({ content }: { content: Content }) {
  const [lines, setLines] = useState<string[]>([
    "Bienvenue dans le terminal de Hamadin.",
    "Tape 'help' pour voir les commandes.",
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState(-1);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    const out: string[] = [`$ ${raw}`];
    switch (cmd) {
      case "help":
        out.push("Commandes : about · projects · skills · contact · clear");
        break;
      case "about":
        out.push(`${content.name} — ${content.headline}, ${content.location}.`, content.slogan + ".");
        break;
      case "projects":
        content.projects.forEach((p, i) => out.push(`${i + 1}. ${p.title} — ${p.technologies.join(", ")} → ${p.link}`));
        break;
      case "skills":
        out.push(content.skills.map((s) => s.name).join(" · "));
        break;
      case "contact":
        out.push(`GitHub : ${content.links.github}`, `LinkedIn : ${content.links.linkedin}`, "CV : bouton « Télécharger mon CV ».");
        break;
      case "clear":
        setLines([]);
        return;
      case "":
        break;
      default:
        out.push(`Commande inconnue : « ${cmd} ». Tape 'help'.`);
    }
    setLines((l) => [...l, ...out]);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim()) setHistory((h) => [input, ...h]);
    setHIndex(-1);
    run(input);
    setInput("");
  };

  return (
    <div className="mt-14">
      <h3 className="font-display text-3xl tracking-wide uppercase">
        Terminal <span className="text-blood">interactif</span>
      </h3>
      <div
        className="mt-6 overflow-hidden rounded-2xl border border-white/12 bg-[#0a0f0a] font-mono text-sm"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="flex items-center gap-2 border-b border-white/10 bg-smoke px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <i className="h-3 w-3 rounded-full bg-blood" />
            <i className="h-3 w-3 rounded-full bg-yellow-500" />
            <i className="h-3 w-3 rounded-full bg-green-500" />
          </span>
          <span className="text-xs text-white/55">hamadin@portfolio: ~</span>
        </div>
        <div ref={bodyRef} className="h-64 overflow-y-auto p-4 leading-relaxed text-green-300">
          {lines.map((l, i) => (
            <p key={i} className="break-words whitespace-pre-wrap">{l}</p>
          ))}
          <form onSubmit={submit} className="flex items-center gap-2">
            <span aria-hidden className="text-blood">$</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  const n = Math.min(history.length - 1, hIndex + 1);
                  if (history[n]) { setHIndex(n); setInput(history[n]); }
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const n = hIndex - 1;
                  setHIndex(n);
                  setInput(n >= 0 ? history[n] : "");
                }
              }}
              aria-label="Commande du terminal"
              placeholder="help"
              autoComplete="off"
              className="w-full bg-transparent text-green-200 caret-green-300 outline-none placeholder:text-green-800"
            />
            <span aria-hidden className="type-caret-blink h-4 w-2 bg-green-300" />
          </form>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {["about", "projects", "skills", "contact", "help"].map((c) => (
          <button
            key={c}
            onClick={() => run(c)}
            className="rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs font-bold transition hover:border-blood hover:text-blood"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- 11 + 12. Contact signal + particules de fond ---------- */

export function SignalBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !ref.current) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    let w = 0, h = 0, raf = 0, visible = true;
    const resize = () => {
      w = canvas.width = parent.clientWidth;
      h = canvas.height = parent.clientHeight;
    };
    resize();
    addEventListener("resize", resize);
    const N = innerWidth < 768 ? 26 : 48;
    const pts = Array.from({ length: N }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0006, vy: (Math.random() - 0.5) * 0.0006,
    }));
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      pts.forEach((p) => {
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y + p.vy + 1) % 1;
      });
      for (let i = 0; i < N; i++)
        for (let j = i + 1; j < N; j++) {
          const dx = (pts[i].x - pts[j].x) * w, dy = (pts[i].y - pts[j].y) * h;
          const d2 = dx * dx + dy * dy;
          if (d2 < 130 * 130) {
            ctx.strokeStyle = `rgba(225,6,0,${0.16 * (1 - d2 / (130 * 130))})`;
            ctx.beginPath();
            ctx.moveTo(pts[i].x * w, pts[i].y * h);
            ctx.lineTo(pts[j].x * w, pts[j].y * h);
            ctx.stroke();
          }
        }
      ctx.fillStyle = "rgba(255,90,80,0.7)";
      pts.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      io.disconnect();
    };
  }, [reduced]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-70" />;
}

export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "");
    const message = String(fd.get("message") ?? "");
    setState("sending");
    setTimeout(() => {
      setState("sent");
      const subject = encodeURIComponent(`Contact portfolio — ${name}`);
      const body = encodeURIComponent(message);
      window.location.href = `mailto:hamadinelmostapha@gmail.com?subject=${subject}&body=${body}`;
    }, 700);
  };
  const field =
    "w-full rounded-xl border border-white/15 bg-smoke px-4 py-3 text-white outline-none transition placeholder:text-white/35 focus:border-blood";
  return (
    <form onSubmit={submit} className="mt-10 grid max-w-xl gap-4">
      <input name="name" required placeholder="Ton nom" aria-label="Ton nom" className={field} />
      <input name="email" type="email" required placeholder="Ton email" aria-label="Ton email" className={field} />
      <textarea name="message" required rows={4} placeholder="Ton message…" aria-label="Ton message" className={field} />
      <Magnetic>
        <button
          type="submit"
          disabled={state !== "idle"}
          className="rounded-full bg-blood px-8 py-3 font-bold transition hover:bg-blood-dark disabled:opacity-70"
        >
          {state === "idle" ? "Envoyer le message →" : state === "sending" ? "Envoi du signal…" : "Signal envoyé ✓"}
        </button>
      </Magnetic>
      {state === "sent" ? (
        <p className="text-sm text-white/60">Ton application email s&apos;ouvre avec le message prêt à partir.</p>
      ) : null}
    </form>
  );
}

export function SocialIcons({ content }: { content: Content }) {
  const items = [
    {
      label: "GitHub", href: content.links.github,
      path: "M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 1.28.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z",
    },
    {
      label: "LinkedIn", href: content.links.linkedin,
      path: "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0z",
    },
  ];
  return (
    <div className="flex flex-wrap items-center gap-3">
      {items.map((it) => (
        <Magnetic key={it.label}>
          <a
            href={it.href} target="_blank" rel="noreferrer" aria-label={it.label}
            className="flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 font-bold transition hover:border-blood hover:text-blood"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
              <path d={it.path} />
            </svg>
            {it.label}
          </a>
        </Magnetic>
      ))}
      <Magnetic>
        <a
          href="/CV-Hamadin-El-Mostapha.pdf" download
          className="inline-block rounded-full bg-blood px-6 py-3 font-bold transition hover:bg-blood-dark"
        >
          Télécharger mon CV
        </a>
      </Magnetic>
    </div>
  );
}
