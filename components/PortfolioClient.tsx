"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { Content, Project } from "@/lib/types";
import { ContactForm, SocialIcons } from "@/components/Interactive";

/* Nouveau design (zip developer-portfolio, 2026-12-28) intégré au Next.js
   existant : hero éditorial noir/rouge, projets, éducation hologramme,
   carrousel 3D de compétences, processus, citation, contact.
   Données réelles depuis data/content.json (admin), CV et formulaire conservés. */

const PROCESS = [
  ["01", "Découvrir", "Comprendre le projet, les objectifs et les besoins des utilisateurs."],
  ["02", "Planifier", "Planifier l'architecture, la structure et l'expérience utilisateur."],
  ["03", "Concevoir", "Créer une interface claire et intuitive."],
  ["04", "Développer", "Construire des applications rapides, responsives et fonctionnelles."],
  ["05", "Livrer", "Tester, optimiser et livrer le produit final."],
] as const;

const MODULES = [
  { label: "JavaScript", note: "fn(x) => state", className: "left-[4%] top-[16%]" },
  { label: "React.js", note: "<UI /> = f(data)", className: "right-[4%] top-[14%]" },
  { label: "HTML5 / CSS3", note: "DOM ⊗ Layout", className: "left-[3%] top-[48%]" },
  { label: "MySQL", note: "SELECT * FROM", className: "right-[3%] top-[48%]" },
  { label: "Git & GitHub", note: "commit → main", className: "left-1/2 top-[6%] -translate-x-1/2" },
] as const;

function SectionHead({ index, kicker, title }: { index: string; kicker: string; title: string }) {
  return (
    <div className="space-y-2 border-b border-[#1f1f1f] pb-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d71920]">
        {index} — {kicker}
      </p>
      <h2 className="font-display text-[clamp(2.6rem,6vw,5rem)] font-black uppercase leading-[0.9] text-white">
        {title}
      </h2>
    </div>
  );
}

function SkillsRing({ content }: { content: Content }) {
  const [paused, setPaused] = useState(false);
  const skills = content.skills;
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Reprendre la rotation des compétences" : "Mettre en pause la rotation des compétences"}
        className="skills-stage relative mx-auto block h-[340px] w-full max-w-[520px] cursor-pointer sm:h-[380px]"
      >
        <span aria-hidden className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d71920]/30" />
        <span aria-hidden className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/10" />
        <span
          className="skills-ring absolute left-1/2 top-1/2 h-0 w-0"
          style={{ animationPlayState: paused ? "paused" : "running" }}
        >
          {skills.map((s, i) => (
            <span
              key={s.id}
              className="absolute flex h-[104px] w-[92px] flex-col items-center justify-center gap-1 border border-[#2a2a2a] bg-[#0d0d0d] px-2 text-center"
              style={{
                transform: `translate(-50%,-50%) rotateY(${(360 / skills.length) * i}deg) translateZ(var(--ring-r))`,
              }}
            >
              <span className="font-display text-base uppercase leading-tight text-white">{s.name.replace("Microsoft ", "")}</span>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#d71920]">{s.category}</span>
            </span>
          ))}
        </span>
      </button>
      <p className="text-center font-mono text-[11px] text-[#6e6e6e]">
        Clique le carrousel pour {paused ? "reprendre" : "mettre en pause"} la rotation
      </p>
      <ul className="flex flex-wrap justify-center gap-2 pt-2">
        {skills.map((s) => (
          <li key={s.id} className="border border-[#262626] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-white/80">
            {s.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function PortfolioClient({ content }: { content: Content }) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [active, setActive] = useState("accueil");

  useEffect(() => {
    const ids = ["accueil", "projets", "formation", "competences", "processus", "contact"];
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSelected(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const stats = [
    { value: content.projects.length, label: "Projets" },
    { value: content.skills.length, label: "Compétences" },
    { value: content.languages.length, label: "Langues" },
  ];
  const marquee = ["Selected Works", "Développement Full Stack", "React & JavaScript", "PHP & MySQL", "Expériences web interactives"];

  return (
    <main className="overflow-x-clip bg-[#050505] text-[#f5f5f5]">
      <a href="#projets" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#d71920] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase">
        Aller aux projets
      </a>

      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#1f1f1f] bg-[#050505]/95">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-3 sm:px-8 lg:px-12">
          <a href="#accueil" className="font-display text-lg uppercase tracking-wider">
            Hamadin<span className="text-[#d71920]">.</span>
          </a>
          <nav className="hidden gap-7 font-mono text-xs font-semibold uppercase tracking-[0.14em] md:flex">
            {[["projets", "Projets"], ["formation", "Formation"], ["competences", "Compétences"], ["processus", "Processus"], ["contact", "Contact"]].map(([id, label]) => (
              <a key={id} href={`#${id}`} className={`nav-link-underline pb-1 transition hover:text-[#d71920] ${active === id ? "text-[#d71920]" : ""}`}>
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a href="/CV-Hamadin-El-Mostapha.pdf" download className="bg-[#d71920] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition hover:bg-[#ef232a]">
              Télécharger mon CV
            </a>
            <a href="/admin" className="text-sm font-semibold text-white/60 transition hover:text-white">Admin</a>
          </div>
        </div>
      </header>

      <section id="accueil" className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-black pt-20 lg:pt-24">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-[46%] h-[520px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 sm:h-[660px] sm:w-[860px] lg:w-[1040px]"
          style={{ background: "radial-gradient(ellipse at center, rgba(215,25,32,0.30) 0%, rgba(215,25,32,0.10) 42%, rgba(0,0,0,0) 72%)" }} />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[15%] z-10 flex items-center justify-center overflow-hidden px-2">
          <span className="animate-hero-scale whitespace-nowrap font-display text-[clamp(5.4rem,23vw,24.5rem)] font-black uppercase leading-[0.8] tracking-[-0.02em] text-[#d71920]">
            Portfolio
          </span>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-center overflow-hidden">
          <div className="animate-hero-scale relative flex h-[58svh] max-h-[860px] items-end justify-center sm:h-[72svh] lg:h-[86svh]">
            <Image src="/photo-detouree.webp" alt={content.name} width={720} height={900} priority className="h-full w-auto max-w-none object-contain object-bottom" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black via-black/70 to-transparent sm:h-36" />
          </div>
        </div>
        <div className="relative z-30 mx-auto w-full max-w-[1440px] px-5 pb-10 pt-64 sm:px-8 sm:pb-14 sm:pt-80 lg:px-12 lg:pb-16 lg:pt-20">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-6">
            <div className="animate-hero-rise space-y-4 bg-gradient-to-t from-black/95 via-black/80 to-transparent pt-6 lg:col-span-4 lg:bg-none lg:pt-0">
              <p className="font-script text-3xl text-white">Hello, I&apos;m</p>
              <h1 className="font-display text-[clamp(2.9rem,4.9vw,4.5rem)] font-black uppercase leading-[0.88] text-white">
                Hamadin<br />El Mostapha
              </h1>
              <div className="max-w-[38ch] space-y-2.5 border-t border-[#262626] pt-3.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#f0f0f0] sm:text-xs">{content.headline}</p>
                <p className="text-sm leading-relaxed text-[#b3b3b3]">{content.intro}</p>
              </div>
              <div className="flex flex-wrap gap-3.5 pt-2">
                <a href="#projets" className="bg-[#d71920] px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.09em] text-white transition hover:bg-[#ef232a]">Voir les projets ↘</a>
                <a href="#contact" className="border border-[#333] bg-black/50 px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.09em] transition hover:border-white">Me contacter ↗</a>
              </div>
            </div>
            <div className="hidden lg:col-span-4 lg:block" aria-hidden />
            <div className="animate-hero-rise flex items-end justify-between gap-6 lg:col-span-4 lg:flex-col lg:items-end">
              <div className="space-y-1 text-right">
                {stats.map((s) => (
                  <p key={s.label} className="border-b border-[#262626] pb-1">
                    <span className="font-display text-4xl text-[#d71920]">{s.value}</span>{" "}
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/80">{s.label}</span>
                  </p>
                ))}
              </div>
              <div className="max-w-[28ch] space-y-2 text-right">
                <p className="text-xs leading-relaxed text-[#9e9e9e] sm:text-sm">{content.slogan} — {content.location}</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6e6e6e]">{content.location}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="projets" className="relative border-b border-[#1f1f1f] bg-[#050505]">
        <div aria-hidden className="w-full overflow-hidden border-b border-[#1f1f1f] bg-[#0a0a0a] py-3.5">
          <div className="animate-marquee flex w-max whitespace-nowrap">
            {[0, 1].map((loop) => (
              <div key={loop} className="flex items-center gap-8 pr-8">
                {marquee.map((item) => (
                  <span key={`${loop}-${item}`} className="inline-flex items-center gap-8 font-mono text-[11px] uppercase tracking-[0.2em] text-[#8a8a8a]">
                    {item} <span className="text-[#d71920]">/</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
          <SectionHead index="01" kicker="Featured Work" title="Selected Projects" />
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {content.projects.map((p, i) => (
              <article key={p.id} className="group border border-[#1f1f1f] bg-[#0d0d0d]">
                <button type="button" onClick={() => setSelected(p)} className="block w-full text-left" aria-label={`Détails du projet ${p.title}`}>
                  <span className="relative block aspect-[4/3] overflow-hidden">
                    <Image src={p.image} alt={p.title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  </span>
                  <span className="block space-y-3 p-6">
                    <span className="flex items-baseline justify-between">
                      <span className="font-display text-3xl text-[#d71920]">{String(i + 1).padStart(2, "0")}</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6e6e6e]">{p.featured ? "Projet principal" : "Projet"}</span>
                    </span>
                    <span className="block font-display text-3xl uppercase leading-none text-white">{p.title}</span>
                    <span className="block text-sm leading-relaxed text-[#9e9e9e]">{p.description}</span>
                    <span className="flex flex-wrap gap-2 pt-1">
                      {p.technologies.map((t) => (
                        <span key={t} className="border border-[#2a2a2a] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white/75">{t}</span>
                      ))}
                    </span>
                  </span>
                </button>
                <div className="border-t border-[#1f1f1f] px-6 py-4">
                  <a href={p.link} target="_blank" rel="noreferrer" className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:text-[#d71920]">
                    Ouvrir le projet →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative border-b border-[#1f1f1f] bg-[#050505]">
        <div className="mx-auto grid max-w-[1440px] items-start gap-16 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:py-28">
          <div id="formation" className="space-y-8 lg:col-span-6">
            <SectionHead index="02" kicker="Academic Path" title="Education" />
            <div className="relative overflow-hidden border border-[#1f1f1f] bg-black">
              <Image src="/education-hologram.webp" alt="" width={1000} height={746} className="h-auto w-full opacity-80" />
              <div aria-hidden className="holo-scanlines pointer-events-none absolute inset-0" />
              {MODULES.map((m) => (
                <span key={m.label} className={`holo-float absolute ${m.className} border border-[#d71920]/60 bg-black/70 px-3 py-2 text-center`}>
                  <span className="holo-text-glow block font-mono text-xs font-bold uppercase tracking-wider text-white">{m.label}</span>
                  <span className="block font-mono text-[9px] text-[#ff6b63]">{m.note}</span>
                </span>
              ))}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/85 to-transparent p-6 pt-16 text-center">
                <p className="holo-program-glow font-display text-3xl uppercase text-white sm:text-4xl">Développement Digital</p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-white/75">CMC Béni Mellal · 2025–2027</p>
              </div>
            </div>
            <div className="space-y-2 border-l-2 border-[#d71920] pl-5">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#d71920]">2025 – 2027</p>
              <h3 className="font-display text-2xl uppercase text-white">Technicien Spécialisé en Développement Digital</h3>
              <p className="text-sm text-[#9e9e9e]">Cité des Métiers et des Compétences (CMC), Béni Mellal — {content.location}. Focus : JavaScript, React, HTML5/CSS3, PHP, MySQL, Git &amp; GitHub.</p>
              <p className="pt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70">
                Langues : {content.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}
              </p>
            </div>
          </div>
          <div id="competences" className="space-y-8 lg:col-span-6">
            <SectionHead index="03" kicker="Technical Capabilities" title="Skills & Competencies" />
            <SkillsRing content={content} />
          </div>
        </div>
      </section>

      <section id="processus" className="border-b border-[#1f1f1f] bg-[#050505]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
          <SectionHead index="04" kicker="Work Process" title="How I Work" />
          <ol className="mt-12 grid gap-px border border-[#1f1f1f] bg-[#1f1f1f] sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS.map(([num, title, desc]) => (
              <li key={num} className="space-y-3 bg-[#0d0d0d] p-6">
                <p className="font-display text-4xl text-[#d71920]">{num}</p>
                <h3 className="font-display text-2xl uppercase text-white">{title}</h3>
                <p className="text-sm leading-relaxed text-[#9e9e9e]">{desc}</p>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-14 max-w-3xl text-center text-base leading-relaxed text-[#b3b3b3]">{content.about}</p>
        </div>
      </section>

      <section aria-label="Citation" className="relative w-full overflow-hidden bg-[#d71920] text-white">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
          <div className="mx-auto max-w-5xl space-y-10 text-center">
            <p aria-hidden className="font-display text-6xl leading-none text-white/80">“</p>
            <blockquote className="font-display text-[clamp(2.2rem,5.4vw,4.9rem)] font-black uppercase leading-[0.95]">
              Good development is not just about writing code, it&apos;s about creating experiences that make a difference.
            </blockquote>
            <div className="flex flex-col items-center gap-2 pt-4">
              <span aria-hidden className="h-px w-16 bg-white/60" />
              <cite className="pt-3 font-mono text-xs not-italic uppercase tracking-[0.22em] sm:text-sm">{content.name}</cite>
              <span className="text-xs tracking-[0.08em] text-white/80">{content.headline}</span>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="bg-[#050505]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
          <SectionHead index="05" kicker="Contact" title="Let&apos;s Work Together" />
          <div className="mt-12 grid gap-12 lg:grid-cols-2">
            <div className="space-y-6">
              <p className="max-w-[52ch] text-base leading-relaxed text-[#b3b3b3]">
                Un projet en tête, une collaboration ou un poste de développeur à discuter ? Envoie un message et construisons quelque chose d&apos;utile.
              </p>
              <ul className="space-y-3 font-mono text-sm">
                <li><a className="text-white transition hover:text-[#d71920]" href="mailto:hamadinelmostapha@gmail.com">hamadinelmostapha@gmail.com</a></li>
                <li><a className="text-white transition hover:text-[#d71920]" href={content.links.github} target="_blank" rel="noreferrer">github.com/hamadin-el-mostapha</a></li>
                <li><a className="text-white transition hover:text-[#d71920]" href={content.links.linkedin} target="_blank" rel="noreferrer">LinkedIn — Hamadin El Mostapha</a></li>
                <li className="text-[#9e9e9e]">{content.location}</li>
              </ul>
              <SocialIcons content={content} />
            </div>
            <ContactForm />
          </div>
          <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-[#1f1f1f] pt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-[#6e6e6e]">
            <span>© 2026 {content.name} — {content.location}</span>
            <a href="/admin" className="transition hover:text-white">Admin</a>
          </footer>
        </div>
      </section>

      {selected ? (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={selected.title} onClick={() => setSelected(null)}>
          <div className="max-h-[90svh] w-full max-w-2xl overflow-y-auto border border-[#2a2a2a] bg-[#0d0d0d]" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[16/9]">
              <Image src={selected.image} alt={selected.title} fill sizes="(max-width:768px) 100vw, 672px" className="object-cover" />
              <button type="button" onClick={() => setSelected(null)} aria-label="Fermer" className="absolute right-3 top-3 bg-black/70 px-3 py-1.5 font-mono text-sm text-white transition hover:bg-[#d71920]">✕</button>
            </div>
            <div className="space-y-4 p-6 sm:p-8">
              <h3 className="font-display text-4xl uppercase text-white">{selected.title}</h3>
              <p className="leading-relaxed text-[#b3b3b3]">{selected.description}</p>
              <div className="flex flex-wrap gap-2">
                {selected.technologies.map((t) => (
                  <span key={t} className="border border-[#2a2a2a] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white/75">{t}</span>
                ))}
              </div>
              <a href={selected.link} target="_blank" rel="noreferrer" className="inline-block bg-[#d71920] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:bg-[#ef232a]">
                Ouvrir le projet →
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
