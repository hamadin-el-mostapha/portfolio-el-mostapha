"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { LazyMotion, domAnimation, useReducedMotion } from "motion/react";
import type { Content } from "@/lib/types";
import {
  Constellation, ContactForm, CustomCursor, DraggableProjects, Journey,
  KineticWord, Magnetic, Preloader, Scramble, SignalBackground,
  SkillsTree, SocialIcons, TechCubes, Terminal, Typewriter,
} from "@/components/Interactive";


function BigTitle({ line1, line2 }: { line1: string; line2: string }) {
  return (
    <h2 className="font-display text-6xl leading-[0.95] uppercase sm:text-8xl">
      <Scramble text={line1} />
      <br />
      <span className="text-blood"><Scramble text={line2} /></span>
    </h2>
  );
}

export default function PortfolioClient({ content }: { content: Content }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState("accueil");
  useEffect(() => {
    const ids = ["accueil", "projets", "competences", "parcours", "contact"];
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce) return;
    // Smooth scroll only on desktop with a precise pointer: on touch it
    // fights native scrolling and makes the page feel blocked.
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches) return;
    let raf = 0;
    let lenis: { raf: (t: number) => void; destroy: () => void } | undefined;
    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.0 });
      const loop = (time: number) => {
        lenis?.raf(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  }, [reduce]);

  const categories = [...new Set(content.skills.map((s) => s.category))];
  const stats = [
    { value: content.projects.length, label: "Projets" },
    { value: content.skills.length, label: "Compétences" },
    { value: content.languages.length, label: "Langues" },
  ];
  const marquee = content.skills.map((s) => s.name);

  return (
    <>
    <Preloader />
    <CustomCursor />
    <LazyMotion features={domAnimation} strict>
    <main className="bg-ink text-white overflow-x-clip">
      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8">
          <a href="#accueil" className="font-display text-lg tracking-wider uppercase">
            Hamadin<span className="text-blood">.</span>
          </a>
          <nav className="hidden gap-7 text-sm font-semibold tracking-wide uppercase md:flex">
            {[
              ["projets", "Projets"],
              ["competences", "Compétences"],
              ["parcours", "Parcours"],
              ["contact", "Contact"],
            ].map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className={`relative pb-1 transition hover:text-blood ${active === id ? "text-blood" : ""}`}
              >
                {label}
                <span
                  aria-hidden
                  className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left bg-blood transition-transform duration-300"
                  style={{ transform: active === id ? "scaleX(1)" : "scaleX(0)" }}
                />
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a
              href="/CV-Hamadin-El-Mostapha.pdf"
              download
              className="rounded-full bg-blood px-4 py-2 text-sm font-bold transition hover:-translate-y-0.5 hover:bg-blood-dark"
            >
              Télécharger mon CV
            </a>
            <a href="/admin" className="text-sm font-semibold text-white/60 transition hover:text-white">
              Admin
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        id="accueil"
        className="relative min-h-screen overflow-hidden pt-24"
      >
        <div aria-hidden className="pointer-events-none absolute top-0 left-1/2 h-[42rem] w-[42rem] -translate-x-1/2" style={{ background: "radial-gradient(circle, rgba(225,6,0,0.22) 0%, transparent 65%)" }} />
        <h1
          aria-hidden
          className="font-display absolute inset-x-0 top-20 text-center text-[19vw] leading-none tracking-tight text-blood select-none lg:text-[15.5rem]"
        >
          <KineticWord word="PORTFOLIO" />
        </h1>

        <div className="relative mx-auto grid max-w-7xl items-end gap-10 px-5 pt-[34vw] pb-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:pt-72">
          <div className="relative z-20">
            <p className="font-script text-5xl text-white/90">
              Hello, I&apos;m
            </p>
            <p
              className="font-display mt-1 text-6xl leading-[0.95] uppercase sm:text-7xl xl:text-8xl"
            >
              <Scramble text="Hamadin" />
              <br />
              <Scramble text="El Mostapha" />
            </p>
            <p className="mt-4 text-xl font-extrabold tracking-wide text-blood uppercase">
              <Typewriter
                lines={[
                  content.headline,
                  "Full Stack Developer",
                  "Web Developer",
                  "Creative Developer",
                ]}
              />
            </p>
            <p className="mt-4 max-w-xl text-white/70">
              {content.intro}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Magnetic>
                <a href="#projets" className="inline-block rounded-full bg-blood px-6 py-3 font-bold transition hover:bg-blood-dark">
                  Voir mes projets
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#contact" className="inline-block rounded-full border border-white/30 px-6 py-3 font-bold transition hover:border-blood hover:text-blood">
                  Me contacter
                </a>
              </Magnetic>
            </div>
            <dl className="mt-10 flex gap-10">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display text-4xl text-blood">{s.value}</dd>
                  <dd className="text-xs font-bold tracking-widest text-white/60 uppercase">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative z-10 mx-auto w-full max-w-md lg:max-w-none">
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-4/5" style={{ background: "radial-gradient(ellipse at 50% 80%, rgba(225,6,0,0.32) 0%, transparent 65%)" }} />
            <div className="relative">
              <Image
                src="/photo-detouree.webp"
                alt="Hamadin El Mostapha"
                width={800}
                height={725}
                priority
                sizes="(max-width: 1024px) 90vw, 560px"
                className="w-full object-contain"
              />
              <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent" />
            </div>
            <p className="relative mt-2 text-center text-sm font-semibold text-white/60">
              {content.slogan} — {content.location}
            </p>
          </div>
        </div>
      </section>

      {/* Bandeau compétences défilant */}
      <div aria-hidden className="marquee border-y border-white/10 bg-coal py-3">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <span key={copy} className="marquee-copy">
              {marquee.map((name) => (
                <span key={`${copy}-${name}`} className="mx-5 font-display text-lg tracking-wider uppercase">
                  {name} <span className="text-blood">•</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Projets déplaçables */}
      <section
        id="projets"
        className="relative border-t border-white/10 bg-coal"
      >
        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <BigTitle line1="Work that" line2="ships." />
          <DraggableProjects projects={content.projects} />
        </div>
      </section>

      {/* Compétences : arbre, cubes, constellation */}
      <section
        id="competences"
        className="relative border-t border-white/10"
      >
        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <BigTitle line1="Built fast." line2="Shipped real." />
          <p className="font-display mt-4 text-7xl text-blood">
            {content.skills.length}
            <span className="ml-3 align-middle font-sans text-sm font-bold tracking-widest text-white/60 uppercase">
              compétences
            </span>
          </p>
          <div className="mt-12 grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <div className="border-l-2 border-blood pl-5">
                <h3 className="font-display text-2xl tracking-wide uppercase">Formation</h3>
                <p className="mt-3 text-lg font-bold">{content.formation}</p>
                <p className="mt-2 text-white/65">{content.location}</p>
              </div>
              <div className="mt-10">
                <h3 className="font-display text-2xl tracking-wide uppercase">Langues</h3>
                <ul className="mt-4 space-y-2 text-white/75">
                  {content.languages.map((l) => (
                    <li key={l.id} className="flex justify-between border-b border-white/10 pb-2">
                      <span className="font-semibold text-white">{l.name}</span>
                      <span>{l.level}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="space-y-7">
              {categories.map((cat) => (
                <div key={cat}>
                  <h3 className="text-sm font-extrabold tracking-widest text-blood uppercase">{cat}</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {content.skills
                      .filter((s) => s.category === cat)
                      .map((s) => (
                        <li
                          key={s.id}
                          title={s.level}
                          className="rounded-lg border border-white/15 bg-smoke px-4 py-2 text-sm font-semibold transition hover:border-blood hover:text-red-200"
                        >
                          {s.name}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <SkillsTree skills={content.skills} />
          <TechCubes skills={content.skills} />
          <Constellation skills={content.skills} />
        </div>
      </section>

      {/* À propos + parcours + terminal */}
      <section
        id="parcours"
        className="relative border-t border-white/10 bg-coal"
      >
        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <BigTitle line1="Not just code." line2="Code that ships." />
          <p
            className="mt-8 max-w-3xl text-lg leading-relaxed text-white/75"
          >
            {content.about}
          </p>
          <p className="mt-6 font-display text-2xl tracking-wide uppercase">
            {content.slogan}
            <span className="text-blood">.</span>
          </p>
          <Journey content={content} />
          <Terminal content={content} />
        </div>
      </section>

      {/* Contact signal */}
      <section
        id="contact"
        className="relative overflow-hidden border-t border-white/10"
      >
        <SignalBackground />
        <div className="relative mx-auto max-w-7xl px-5 py-20 pb-28 sm:px-8">
          <h2
            className="font-display text-6xl leading-[0.95] uppercase sm:text-8xl"
          >
            Let&apos;s work
            <br />
            <span className="text-blood"><KineticWord word="together." /></span>
          </h2>
          <div className="mt-10">
            <SocialIcons content={content} />
          </div>
          <ContactForm />
          <p className="mt-12 text-sm text-white/45">
            © {new Date().getFullYear()} {content.name} — {content.location}
          </p>
        </div>
      </section>
    </main>
    </LazyMotion>
    </>
  );
}
