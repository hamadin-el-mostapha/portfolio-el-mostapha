"use client";

import { useEffect } from "react";
import Image from "next/image";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import type { Content } from "@/lib/types";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

function SectionTitle({ children }: { children: string }) {
  return (
    <m.h2
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      className="font-display text-4xl tracking-wide uppercase sm:text-5xl"
    >
      {children}
      <span className="text-blood">.</span>
    </m.h2>
  );
}

export default function PortfolioClient({ content }: { content: Content }) {
  const reduce = useReducedMotion();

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

  return (
    <LazyMotion features={domAnimation} strict>
    <main className="bg-ink text-white overflow-x-clip">
      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8">
          <a href="#accueil" className="font-display text-lg tracking-wider uppercase">
            Hamadin<span className="text-blood">.</span>
          </a>
          <nav className="hidden gap-7 text-sm font-semibold tracking-wide uppercase md:flex">
            <a className="transition hover:text-blood" href="#projets">Projets</a>
            <a className="transition hover:text-blood" href="#competences">Compétences</a>
            <a className="transition hover:text-blood" href="#contact">Contact</a>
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
      <section id="accueil" className="relative min-h-screen overflow-hidden pt-24">
        <div aria-hidden className="pointer-events-none absolute top-0 left-1/2 h-[42rem] w-[42rem] -translate-x-1/2" style={{ background: "radial-gradient(circle, rgba(225,6,0,0.22) 0%, transparent 65%)" }} />
        <m.h1
          aria-hidden
          className="font-display pointer-events-none absolute inset-x-0 top-20 text-center text-[19vw] leading-none tracking-tight text-blood select-none lg:text-[15.5rem]"
        >
          {"PORTFOLIO".split("").map((letter, i) => (
            <m.span
              key={i}
              initial={reduce ? false : { opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.03 * i, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block"
            >
              {letter}
            </m.span>
          ))}
        </m.h1>

        <div className="relative mx-auto grid max-w-7xl items-end gap-10 px-5 pt-[34vw] pb-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:pt-72">
          <div className="relative z-20">
            <m.p variants={fadeUp} initial="hidden" animate="show" custom={2} className="font-script text-5xl text-white/90">
              Hello, I&apos;m
            </m.p>
            <m.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={3}
              className="font-display mt-1 text-6xl leading-[0.95] uppercase sm:text-7xl xl:text-8xl"
            >
              Hamadin
              <br />
              El Mostapha
            </m.p>
            <m.p variants={fadeUp} initial="hidden" animate="show" custom={4} className="mt-4 text-xl font-extrabold tracking-wide text-blood uppercase">
              {content.headline}
            </m.p>
            <m.p variants={fadeUp} initial="hidden" animate="show" custom={5} className="mt-4 max-w-xl text-white/70">
              {content.intro}
            </m.p>
            <m.div variants={fadeUp} initial="hidden" animate="show" custom={6} className="mt-7 flex flex-wrap gap-3">
              <a href="#projets" className="rounded-full bg-blood px-6 py-3 font-bold transition hover:-translate-y-0.5 hover:bg-blood-dark">
                Voir mes projets
              </a>
              <a href="#contact" className="rounded-full border border-white/30 px-6 py-3 font-bold transition hover:border-blood hover:text-blood">
                Me contacter
              </a>
            </m.div>
            <m.dl variants={fadeUp} initial="hidden" animate="show" custom={7} className="mt-10 flex gap-10">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display text-4xl text-blood">{s.value}</dd>
                  <dd className="text-xs font-bold tracking-widest text-white/60 uppercase">{s.label}</dd>
                </div>
              ))}
            </m.dl>
          </div>

          <div className="relative z-10 mx-auto w-full max-w-md lg:max-w-none">
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-4/5" style={{ background: "radial-gradient(ellipse at 50% 80%, rgba(225,6,0,0.32) 0%, transparent 65%)" }} />
            <m.div
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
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
            </m.div>
            <p className="relative mt-2 text-center text-sm font-semibold text-white/60">
              {content.slogan} — {content.location}
            </p>
          </div>
        </div>
      </section>

      {/* À propos */}
      <section className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <SectionTitle>À propos</SectionTitle>
          <m.p
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="mt-6 max-w-3xl text-lg leading-relaxed text-white/75"
          >
            {content.about}
          </m.p>
        </div>
      </section>

      {/* Projets */}
      <section id="projets" className="border-t border-white/10 bg-coal">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <SectionTitle>Projets sélectionnés</SectionTitle>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {content.projects.map((p, i) => (
              <m.article
                key={p.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                custom={i}
                whileHover={reduce ? undefined : { y: -8 }}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-ink"
              >
                {p.image ? (
                  <div className="overflow-hidden">
                    <Image
                      src={p.image}
                      alt={p.title}
                      width={960}
                      height={600}
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      unoptimized={p.image.endsWith(".svg")}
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
                      <li key={t} className="rounded-full border border-blood/50 px-3 py-1 text-xs font-bold text-red-200">
                        {t}
                      </li>
                    ))}
                  </ul>
                  {p.link ? (
                    <a href={p.link} target="_blank" rel="noreferrer" className="mt-5 inline-block font-bold text-blood transition hover:text-white">
                      Voir le projet →
                    </a>
                  ) : null}
                </div>
              </m.article>
            ))}
          </div>
        </div>
      </section>

      {/* Formation + Compétences */}
      <section id="competences" className="border-t border-white/10">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionTitle>Formation</SectionTitle>
            <m.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="mt-8 border-l-2 border-blood pl-5">
              <p className="text-lg font-bold">{content.formation}</p>
              <p className="mt-2 text-white/65">{content.location}</p>
            </m.div>
            <m.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} custom={1} className="mt-10">
              <h3 className="font-display text-2xl tracking-wide uppercase">Langues</h3>
              <ul className="mt-4 space-y-2 text-white/75">
                {content.languages.map((l) => (
                  <li key={l.id} className="flex justify-between border-b border-white/10 pb-2">
                    <span className="font-semibold text-white">{l.name}</span>
                    <span>{l.level}</span>
                  </li>
                ))}
              </ul>
            </m.div>
          </div>
          <div>
            <SectionTitle>Compétences</SectionTitle>
            <div className="mt-8 space-y-7">
              {categories.map((cat, ci) => (
                <m.div key={cat} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} custom={ci}>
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
                </m.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="border-t border-white/10 bg-coal">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <m.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="font-display text-5xl leading-none uppercase sm:text-7xl"
          >
            Let&apos;s work
            <br />
            <span className="text-blood">together</span>
          </m.h2>
          <m.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} custom={1} className="mt-10 flex flex-wrap gap-3">
            <a href={content.links.github} target="_blank" rel="noreferrer" className="rounded-full border border-white/25 px-6 py-3 font-bold transition hover:border-blood hover:text-blood">
              GitHub
            </a>
            <a href={content.links.linkedin} target="_blank" rel="noreferrer" className="rounded-full border border-white/25 px-6 py-3 font-bold transition hover:border-blood hover:text-blood">
              LinkedIn
            </a>
            <a href="/CV-Hamadin-El-Mostapha.pdf" download className="rounded-full bg-blood px-6 py-3 font-bold transition hover:-translate-y-0.5 hover:bg-blood-dark">
              Télécharger mon CV
            </a>
          </m.div>
          <p className="mt-12 text-sm text-white/45">
            © {new Date().getFullYear()} {content.name} — {content.location}
          </p>
        </div>
      </section>
    </main>
    </LazyMotion>
  );
}
