import Image from "next/image";
import { readContent } from "@/lib/content";
import Reveal from "@/components/Reveal";
import TypingCode from "@/components/TypingCode";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const c = await readContent();
  const categories = [...new Set(c.skills.map((s) => s.category))];

  return (
    <main className="relative min-h-screen overflow-x-clip">
      {/* Halos d'arrière-plan */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="halo absolute -top-40 left-1/2 h-130 w-200 -translate-x-1/2 rounded-full bg-royal-600/25 blur-3xl" />
        <div className="halo absolute top-1/3 -left-40 h-96 w-96 rounded-full bg-sky-brand/15 blur-3xl" />
        <div className="halo absolute right-0 bottom-0 h-96 w-96 rounded-full bg-royal-500/15 blur-3xl" />
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-blue-400/10 bg-navy-950/80 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <a href="#accueil" className="flex items-center gap-3">
            <Image
              src="/photo-profil.jpg"
              alt={c.name}
              width={38}
              height={38}
              className="rounded-full border border-blue-400/40 object-cover"
            />
            <span className="font-semibold tracking-wide">{c.name}</span>
          </a>
          <div className="hidden items-center gap-6 text-sm text-blue-100/80 sm:flex">
            <a className="transition hover:text-white" href="#a-propos">À propos</a>
            <a className="transition hover:text-white" href="#competences">Compétences</a>
            <a className="transition hover:text-white" href="#projets">Projets</a>
            <a className="transition hover:text-white" href="#formation">Formation</a>
            <a
              href="#contact"
              className="rounded-full bg-linear-to-r from-royal-600 to-sky-brand px-4 py-2 font-medium text-white shadow-lg shadow-blue-900/50 transition hover:-translate-y-0.5"
            >
              Contact
            </a>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section id="accueil" className="relative mx-auto max-w-6xl px-5 pt-16 pb-20 sm:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="rise rise-1 shrink-0">
              <Image
                src="/photo-profil.jpg"
                alt={`Photo de ${c.name}`}
                width={220}
                height={220}
                priority
                className="rounded-3xl border border-blue-400/30 object-cover shadow-2xl shadow-blue-950/70"
              />
            </div>
            <div>
              <p className="rise rise-2 font-mono text-sm tracking-widest text-sky-300 uppercase">
                {c.location}
              </p>
              <h1 className="rise rise-2 mt-2 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
                {c.name}
              </h1>
              <p className="rise rise-3 mt-3 bg-linear-to-r from-blue-300 via-sky-300 to-cyan-200 bg-clip-text text-2xl font-bold text-transparent">
                {c.headline}
              </p>
              <p className="rise rise-4 mt-4 max-w-xl leading-relaxed text-blue-100/85">{c.intro}</p>
              <p className="rise rise-4 mt-3 font-mono text-sm text-sky-200/80">« {c.slogan} »</p>
              <div className="rise rise-5 mt-7 flex flex-wrap gap-3">
                <a
                  href="#projets"
                  className="rounded-full bg-linear-to-r from-royal-600 to-sky-brand px-6 py-3 font-semibold text-white shadow-xl shadow-blue-900/60 transition hover:-translate-y-0.5 hover:shadow-blue-800/60"
                >
                  Découvrir mes projets
                </a>
                <a
                  href={c.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-blue-400/40 px-6 py-3 font-semibold text-blue-100 transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-400/10"
                >
                  GitHub
                </a>
                <a
                  href={c.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-blue-400/40 px-6 py-3 font-semibold text-blue-100 transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-400/10"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
          <div className="rise rise-5">
            <TypingCode />
          </div>
        </div>
      </section>

      {/* À propos */}
      <section id="a-propos" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-14">
        <Reveal>
          <h2 className="text-3xl font-bold">
            À propos <span className="text-sky-400">.</span>
          </h2>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-blue-100/85">{c.about}</p>
        </Reveal>
      </section>

      {/* Compétences */}
      <section id="competences" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-14">
        <Reveal>
          <h2 className="text-3xl font-bold">
            Compétences <span className="text-sky-400">.</span>
          </h2>
        </Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, i) => (
            <Reveal key={category} delay={i * 90}>
              <div className="h-full rounded-2xl border border-blue-400/15 bg-navy-900/70 p-6 shadow-lg shadow-blue-950/40 transition duration-300 hover:-translate-y-1 hover:border-blue-400/40 hover:shadow-blue-900/50">
                <h3 className="font-mono text-sm tracking-widest text-sky-300 uppercase">{category}</h3>
                <ul className="mt-4 space-y-3">
                  {c.skills
                    .filter((s) => s.category === category)
                    .map((s) => (
                      <li key={s.id} className="flex items-center justify-between gap-3">
                        <span className="font-medium">{s.name}</span>
                        <span className="rounded-full bg-royal-600/25 px-3 py-1 text-xs font-medium text-blue-200">
                          {s.level}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Projets */}
      <section id="projets" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-14">
        <Reveal>
          <h2 className="text-3xl font-bold">
            Projets <span className="text-sky-400">.</span>
          </h2>
        </Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {c.projects.map((p, i) => (
            <Reveal key={p.id} delay={i * 90} className={p.featured ? "md:col-span-2" : ""}>
              <article
                className={`group h-full rounded-3xl border p-7 shadow-xl transition duration-300 hover:-translate-y-1.5 ${
                  p.featured
                    ? "border-blue-400/40 bg-linear-to-br from-navy-800 via-navy-900 to-royal-600/30 shadow-blue-950/60 hover:shadow-blue-900/60"
                    : "border-blue-400/15 bg-navy-900/70 shadow-blue-950/40 hover:border-blue-400/40"
                }`}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-2xl font-bold">{p.title}</h3>
                  {p.featured && (
                    <span className="flex items-center gap-2 rounded-full bg-sky-brand/20 px-3 py-1 text-xs font-semibold text-sky-200">
                      <span className="pulse-dot h-2 w-2 rounded-full bg-sky-400" />
                      En ligne
                    </span>
                  )}
                </div>
                <p className="mt-3 leading-relaxed text-blue-100/85">{p.description}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.technologies.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-blue-400/30 bg-blue-400/10 px-3 py-1 font-mono text-xs text-blue-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                {p.link && (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex items-center gap-2 font-semibold text-sky-300 transition group-hover:gap-3 hover:text-sky-200"
                  >
                    Voir le projet <span aria-hidden>→</span>
                  </a>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Formation + Langues */}
      <section id="formation" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-14">
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl border border-blue-400/15 bg-navy-900/70 p-7 shadow-lg shadow-blue-950/40">
              <h2 className="text-2xl font-bold">
                Formation <span className="text-sky-400">.</span>
              </h2>
              <p className="mt-4 leading-relaxed text-blue-100/85">{c.formation}</p>
              <p className="mt-2 text-blue-100/70">{c.location}</p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="h-full rounded-2xl border border-blue-400/15 bg-navy-900/70 p-7 shadow-lg shadow-blue-950/40">
              <h2 className="text-2xl font-bold">
                Langues <span className="text-sky-400">.</span>
              </h2>
              <ul className="mt-4 space-y-3">
                {c.languages.map((l) => (
                  <li key={l.id} className="flex items-center justify-between">
                    <span className="font-medium">{l.name}</span>
                    <span className="rounded-full bg-royal-600/25 px-3 py-1 text-xs font-medium text-blue-200">
                      {l.level}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-14 pb-20">
        <Reveal>
          <div className="rounded-3xl border border-blue-400/25 bg-linear-to-br from-navy-800 to-royal-600/25 p-8 text-center shadow-2xl shadow-blue-950/60 sm:p-12">
            <Image
              src="/photo-profil.jpg"
              alt={c.name}
              width={84}
              height={84}
              className="mx-auto rounded-full border-2 border-blue-400/50 object-cover"
            />
            <h2 className="mt-5 text-3xl font-bold">Travaillons ensemble</h2>
            <p className="mx-auto mt-3 max-w-xl text-blue-100/85">
              Un projet web, une idée à construire, ou simplement envie d'échanger sur le développement ?
              Retrouve-moi sur GitHub et LinkedIn.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a
                href={c.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-linear-to-r from-royal-600 to-sky-brand px-6 py-3 font-semibold text-white shadow-xl shadow-blue-900/60 transition hover:-translate-y-0.5"
              >
                LinkedIn
              </a>
              <a
                href={c.links.github}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-blue-400/40 px-6 py-3 font-semibold transition hover:-translate-y-0.5 hover:bg-blue-400/10"
              >
                GitHub
              </a>
              {c.links.website && (
                <a
                  href={c.links.website}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-blue-400/40 px-6 py-3 font-semibold transition hover:-translate-y-0.5 hover:bg-blue-400/10"
                >
                  LettMotes
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="relative border-t border-blue-400/10 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 text-sm text-blue-100/60">
          <span>
            © {new Date().getFullYear()} {c.name} — {c.slogan}
          </span>
          <a href="/admin" className="transition hover:text-blue-100">
            Admin
          </a>
        </div>
      </footer>
    </main>
  );
}
