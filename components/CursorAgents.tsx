"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Curseurs collaboratifs permanents (style Figma/agents) :
 * 12 curseurs colorés avec étiquettes, en 4 groupes de 3, présents sur
 * toute la page pendant le scroll. Quand une section entre dans le
 * viewport, son groupe se déplace sur ses éléments et la "construit"
 * (contour pointillé du div, puis remplissage élément par élément),
 * puis les curseurs continuent de circuler dans la section.
 *
 * Le TEXTE se tape mot par mot : chaque [data-type] est découpé en
 * mots (espace réservé, aucun saut de mise en page), révélés un par
 * un avec un caret clignotant, le curseur du groupe suivant le point
 * d'insertion comme s'il écrivait le site en direct.
 *
 * Léger : transform/opacity uniquement, un seul rAF, pause quand
 * l'onglet est caché, 8 curseurs sur petit écran, rien du tout si
 * prefers-reduced-motion. Sans JS, le contenu reste visible :
 * l'état caché n'existe que sous html.agents-on, ajoutée ici.
 */

type AgentDef = { tag: string; color: string; group: number };

const AGENTS: AgentDef[] = [
  // Groupe 0 — hero
  { tag: "Dev", color: "#e10600", group: 0 },
  { tag: "Design", color: "#ff7a00", group: 0 },
  { tag: "Code", color: "#ff2e88", group: 0 },
  // Groupe 1 — projets
  { tag: "Front", color: "#2f7bff", group: 1 },
  { tag: "Back", color: "#00b8d9", group: 1 },
  { tag: "API", color: "#8b5cf6", group: 1 },
  // Groupe 2 — compétences
  { tag: "React", color: "#38bdf8", group: 2 },
  { tag: "PHP", color: "#6366f1", group: 2 },
  { tag: "MySQL", color: "#14b8a6", group: 2 },
  // Groupe 3 — à propos / contact
  { tag: "UI", color: "#22c55e", group: 3 },
  { tag: "UX", color: "#a3e635", group: 3 },
  { tag: "Art", color: "#eab308", group: 3 },
];

type CursorState = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  waypoints: { x: number; y: number }[];
  dwellUntil: number;
  nextRoam: number;
  speed: number;
  typingUntil: number;
};

type TypeJob = {
  host: HTMLElement;
  words: HTMLElement[];
  caret: HTMLElement;
  start: number;
  interval: number;
  idx: number;
  cursor: number;
  doneAt: number;
};

/** Découpe les nœuds texte en spans .type-word (mots, ou lettres si
 *  data-type="letters"), en préservant les espaces et le HTML interne
 *  (couleurs, <br>). Les mots cachés gardent leur place : zéro shift. */
function splitWords(host: HTMLElement): HTMLElement[] {
  const letters = host.dataset.type === "letters";
  const words: HTMLElement[] = [];
  const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);
  for (const node of textNodes) {
    const parts = node.textContent!.split(/(\s+)/);
    const frag = document.createDocumentFragment();
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        frag.appendChild(document.createTextNode(part));
      } else if (letters) {
        for (const ch of part) {
          const span = document.createElement("span");
          span.className = "type-word";
          span.textContent = ch;
          frag.appendChild(span);
          words.push(span);
        }
      } else {
        const span = document.createElement("span");
        span.className = "type-word";
        span.textContent = part;
        frag.appendChild(span);
        words.push(span);
      }
    }
    node.replaceWith(frag);
  }
  return words;
}

export default function CursorAgents() {
  const [count, setCount] = useState(0);
  const els = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const total = window.innerWidth < 640 ? 8 : AGENTS.length;
    setCount(total);
    document.documentElement.classList.add("agents-on");

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-build-section]")
    );
    const built = new WeakSet<HTMLElement>();

    // Horloge active : le temps ne s'écoule pas onglet caché (pause).
    let activeNow = 0;
    let lastTick = performance.now();

    // Prépare la frappe mot par mot dans toutes les sections.
    const typeJobs: TypeJob[] = [];
    const jobsBySection = new Map<HTMLElement, TypeJob[]>();
    sections.forEach((section) => {
      const group = Number(section.dataset.group ?? 0);
      const caretColor =
        AGENTS.find((a) => a.group === group)?.color ?? "#e10600";
      const jobs: TypeJob[] = [];
      section.querySelectorAll<HTMLElement>("[data-type]").forEach((host) => {
        const words = splitWords(host);
        if (!words.length) return;
        host.classList.add("type-host");
        const caret = document.createElement("span");
        caret.className = "type-caret";
        caret.style.background = caretColor;
        host.appendChild(caret);
        const job: TypeJob = {
          host,
          words,
          caret,
          start: Infinity,
          interval:
            words.length <= 4
              ? 150
              : words.length <= 8
                ? 95
                : Math.max(38, Math.min(65, 1400 / words.length)),
          idx: 0,
          cursor: 0,
          doneAt: 0,
        };
        jobs.push(job);
        typeJobs.push(job);
      });
      jobsBySection.set(section, jobs);
    });

    const states: CursorState[] = AGENTS.slice(0, total).map((_, i) => {
      const x = (0.12 + 0.07 * i) * window.innerWidth;
      const y = (0.2 + 0.05 * (i % 5)) * window.innerHeight;
      return {
        x,
        y,
        tx: x,
        ty: y,
        waypoints: [],
        dwellUntil: 0,
        nextRoam: 400 + i * 160,
        speed: 0.055 + (i % 3) * 0.012,
        typingUntil: 0,
      };
    });

    const clampToViewport = (x: number, y: number) => ({
      x: Math.min(Math.max(x, 8), window.innerWidth - 70),
      y: Math.min(Math.max(y, 64), window.innerHeight - 56),
    });

    // Le groupe assigné construit la section : chaque curseur visite
    // ses éléments un par un, dans l'ordre du remplissage.
    const buildSection = (section: HTMLElement) => {
      if (built.has(section)) return;
      built.add(section);
      section.classList.add("built");
      const group = Number(section.dataset.group ?? 0);
      const items = Array.from(
        section.querySelectorAll<HTMLElement>("[data-build-item]")
      );
      const members = AGENTS.slice(0, total)
        .map((a, i) => ({ a, i }))
        .filter(({ a }) => a.group === group);
      members.forEach(({ i }, memberIdx) => {
        const mine = items.filter((_, itemIdx) => itemIdx % members.length === memberIdx);
        states[i].waypoints = mine.map((el) => {
          const r = el.getBoundingClientRect();
          return clampToViewport(r.left + Math.min(46, r.width * 0.25), r.top + 14);
        });
        states[i].dwellUntil = 0;
      });
      // Frappe mot par mot : démarrages décalés, chaque texte assigné
      // à un curseur du groupe qui suit le point d'insertion.
      (jobsBySection.get(section) ?? []).forEach((job, order) => {
        job.start = activeNow + 280 + order * 200;
        job.cursor = members.length
          ? members[order % members.length].i
          : 0;
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) buildSection(e.target as HTMLElement);
        }
      },
      { threshold: 0.05, rootMargin: "-4% 0px -4% 0px" }
    );
    sections.forEach((s) => io.observe(s));

    const roamTarget = (group: number) => {
      // Circuler surtout dans sa section si elle est visible,
      // sinon n'importe où dans le viewport (curseurs toujours présents).
      const mine = sections.filter((s) => Number(s.dataset.group ?? 0) === group);
      const visible = mine
        .map((s) => s.getBoundingClientRect())
        .filter((r) => r.bottom > 80 && r.top < window.innerHeight - 40);
      if (visible.length) {
        const r = visible[Math.floor(Math.random() * visible.length)];
        const top = Math.max(r.top, 76);
        const bottom = Math.min(r.bottom, window.innerHeight - 60);
        return clampToViewport(
          r.left + 24 + Math.random() * Math.max(40, r.width - 140),
          top + Math.random() * Math.max(30, bottom - top)
        );
      }
      return clampToViewport(
        24 + Math.random() * (window.innerWidth - 140),
        90 + Math.random() * (window.innerHeight - 190)
      );
    };

    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const delta = now - lastTick;
      lastTick = now;
      if (document.hidden) return;
      activeNow += delta;
      const t = activeNow;

      // Révélation mot par mot + caret + curseur sur l'insertion.
      for (const job of typeJobs) {
        if (job.doneAt) {
          if (t > job.doneAt + 700) job.caret.style.opacity = "0";
          continue;
        }
        if (t < job.start) continue;
        const due = Math.min(
          job.words.length,
          1 + Math.floor((t - job.start) / job.interval)
        );
        while (job.idx < due) {
          const word = job.words[job.idx];
          word.classList.add("on");
          const wr = word.getBoundingClientRect();
          const hr = job.host.getBoundingClientRect();
          job.caret.style.opacity = "1";
          job.caret.style.transform = `translate3d(${(wr.right - hr.left + 3).toFixed(1)}px, ${(wr.top - hr.top + wr.height * 0.08).toFixed(1)}px, 0)`;
          job.caret.style.height = `${Math.max(12, wr.height * 0.84).toFixed(1)}px`;
          const st = states[job.cursor];
          if (st) {
            const target = clampToViewport(wr.right + 6, wr.top + wr.height * 0.3);
            st.tx = target.x;
            st.ty = target.y;
            st.typingUntil = t + job.interval + 120;
          }
          job.idx++;
        }
        if (job.idx >= job.words.length) job.doneAt = t;
      }
      states.forEach((st, i) => {
        const el = els.current[i];
        if (!el) return;
        const dx = st.tx - st.x;
        const dy = st.ty - st.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 7 && t >= st.typingUntil) {
          if (st.waypoints.length && t >= st.dwellUntil) {
            // Élément posé : petit clic, puis élément suivant.
            el.classList.remove("agent-click");
            void el.offsetWidth;
            el.classList.add("agent-click");
            const next = st.waypoints.shift()!;
            st.tx = next.x;
            st.ty = next.y;
            st.dwellUntil = t + 260;
          } else if (!st.waypoints.length && t >= st.nextRoam) {
            const target = roamTarget(AGENTS[i].group);
            st.tx = target.x;
            st.ty = target.y;
            st.nextRoam = t + 1300 + Math.random() * 1500;
          }
        }
        st.x += dx * st.speed;
        st.y += dy * st.speed;
        el.style.transform = `translate3d(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px, 0)`;
      });
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.documentElement.classList.remove("agents-on");
    };
  }, []);

  if (!count) return null;

  return (
    <>
      <div aria-hidden className="agents-layer">
        {AGENTS.slice(0, count).map((a, i) => (
          <div
            key={a.tag}
            ref={(el) => {
              els.current[i] = el;
            }}
            className="agent-cursor"
            style={{ ["--agent" as string]: a.color }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill={a.color} stroke="#050505" strokeWidth="1.6">
              <path d="M4 2 L20 12 L12.5 13.5 L16 21 L13 22.5 L9.5 15 L4 19 Z" />
            </svg>
            <span className="agent-tag" style={{ background: a.color }}>
              {a.tag}
            </span>
          </div>
        ))}
      </div>
      <div aria-hidden className="agents-pill">
        <span className="agents-dot" />
        {count} agents en ligne
      </div>
    </>
  );
}
