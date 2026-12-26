"use client";

import { useState } from "react";
import type { Content, Language, Project, Skill } from "@/lib/types";

const inputCls =
  "w-full rounded-xl border border-white/15 bg-black/70 px-4 py-2.5 text-white placeholder-white/35 outline-none transition focus:border-blood focus:ring-2 focus:ring-blood/30";
const labelCls = "mb-1.5 block text-sm font-medium text-white/85";
const cardCls = "rounded-3xl border border-white/10 bg-coal p-6 shadow-lg shadow-black/60";
const btnPrimary =
  "rounded-full bg-blood px-6 py-2.5 font-semibold text-white shadow-lg shadow-blood/30 transition hover:-translate-y-0.5 disabled:opacity-60";
const btnGhost =
  "rounded-full border border-white/25 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10";
const btnDanger =
  "rounded-full border border-red-400/40 px-4 py-2 text-sm font-medium text-red-200 transition hover:bg-red-400/10";

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function AdminClient({
  initialContent,
  initialAuthed,
}: {
  initialContent: Content;
  initialAuthed: boolean;
}) {
  const [authed, setAuthed] = useState(initialAuthed);
  const [password, setPassword] = useState("");
  const [content, setContent] = useState<Content>(initialContent);
  const [status, setStatus] = useState<string>("");
  const [busy, setBusy] = useState(false);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data.error ?? "Connexion impossible.");
        return;
      }
      setAuthed(true);
      setPassword("");
      const fresh = await fetch("/api/content").then((r) => r.json());
      setContent(fresh);
    } catch {
      setStatus("Erreur réseau, réessaie.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    setAuthed(false);
    setStatus("");
  }

  async function save() {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAuthed(false);
        setStatus("Session expirée, reconnecte-toi.");
        return;
      }
      if (!res.ok) {
        setStatus(data.error ?? "Enregistrement impossible.");
        return;
      }
      setStatus("✅ Enregistré ! Les changements sont visibles sur le portfolio.");
    } catch {
      setStatus("Erreur réseau, réessaie.");
    } finally {
      setBusy(false);
    }
  }

  if (!authed) {
    return (
      <main className="relative flex min-h-screen items-center justify-center px-5">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="halo absolute -top-32 left-1/2 h-96 w-160 -translate-x-1/2 rounded-full bg-blood/20 blur-3xl" />
        </div>
        <form onSubmit={login} className={`relative w-full max-w-md ${cardCls}`}>
          <p className="font-mono text-xs tracking-widest text-blood uppercase">Espace admin</p>
          <h1 className="mt-2 text-2xl font-bold">Portfolio — Connexion</h1>
          <p className="mt-2 text-sm text-white/70">
            Entre le mot de passe défini dans <code className="font-mono text-blood">ADMIN_PASSWORD</code>{" "}
            (fichier <code className="font-mono text-blood">.env.local</code>).
          </p>
          <label className={`${labelCls} mt-6`} htmlFor="password">
            Mot de passe
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className={inputCls}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {status && <p className="mt-4 text-sm text-red-300">{status}</p>}
          <button type="submit" disabled={busy} className={`${btnPrimary} mt-6 w-full`}>
            {busy ? "Connexion…" : "Se connecter"}
          </button>
          <a href="/" className="mt-4 block text-center text-sm text-white/60 transition hover:text-white">
            ← Retour au portfolio
          </a>
        </form>
      </main>
    );
  }

  const set = (patch: Partial<Content>) => setContent((c) => ({ ...c, ...patch }));

  const updateSkill = (id: string, patch: Partial<Skill>) =>
    set({ skills: content.skills.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  const updateProject = (id: string, patch: Partial<Project>) =>
    set({ projects: content.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const updateLanguage = (id: string, patch: Partial<Language>) =>
    set({ languages: content.languages.map((l) => (l.id === id ? { ...l, ...patch } : l)) });

  return (
    <main className="relative mx-auto min-h-screen max-w-5xl px-5 py-10">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="halo absolute -top-32 left-1/2 h-96 w-160 -translate-x-1/2 rounded-full bg-blood/15 blur-3xl" />
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-widest text-blood uppercase">Espace admin</p>
          <h1 className="mt-1 text-3xl font-bold">Modifier le portfolio</h1>
          <p className="mt-1 text-sm text-white/70">
            Ajoute une compétence ou un projet, puis clique « Enregistrer » : le site se met à jour sans toucher au code.
          </p>
        </div>
        <div className="flex gap-3">
          <a href="/" className={btnGhost}>
            Voir le site
          </a>
          <button onClick={logout} className={btnGhost}>
            Se déconnecter
          </button>
        </div>
      </div>

      {status && (
        <p className="relative mt-6 rounded-2xl border border-blood/40 bg-coal px-5 py-3 text-sm">{status}</p>
      )}

      {/* Profil */}
      <section className={`relative mt-8 ${cardCls}`}>
        <h2 className="text-xl font-bold">Profil</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Nom</label>
            <input className={inputCls} value={content.name} onChange={(e) => set({ name: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Titre (headline)</label>
            <input className={inputCls} value={content.headline} onChange={(e) => set({ headline: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Slogan</label>
            <input className={inputCls} value={content.slogan} onChange={(e) => set({ slogan: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Ville / Pays</label>
            <input className={inputCls} value={content.location} onChange={(e) => set({ location: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Formation</label>
            <input className={inputCls} value={content.formation} onChange={(e) => set({ formation: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Introduction (hero)</label>
            <textarea rows={3} className={inputCls} value={content.intro} onChange={(e) => set({ intro: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>À propos</label>
            <textarea rows={5} className={inputCls} value={content.about} onChange={(e) => set({ about: e.target.value })} />
          </div>
        </div>
      </section>

      {/* Compétences */}
      <section className={`relative mt-6 ${cardCls}`}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold">Compétences</h2>
          <button
            className={btnGhost}
            onClick={() =>
              set({ skills: [...content.skills, { id: uid("skill"), name: "", category: "Frontend", level: "Intermédiaire" }] })
            }
          >
            + Ajouter une compétence
          </button>
        </div>
        <div className="mt-5 space-y-4">
          {content.skills.map((s) => (
            <div key={s.id} className="grid items-end gap-3 rounded-2xl border border-white/10 bg-black/50 p-4 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <div>
                <label className={labelCls}>Nom</label>
                <input className={inputCls} value={s.name} placeholder="Ex : TypeScript" onChange={(e) => updateSkill(s.id, { name: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Catégorie</label>
                <input className={inputCls} value={s.category} placeholder="Frontend, Backend…" onChange={(e) => updateSkill(s.id, { category: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Niveau</label>
                <select className={inputCls} value={s.level} onChange={(e) => updateSkill(s.id, { level: e.target.value })}>
                  <option>Notions</option>
                  <option>Intermédiaire</option>
                  <option>Avancé</option>
                  <option>Expert</option>
                </select>
              </div>
              <button className={btnDanger} onClick={() => set({ skills: content.skills.filter((x) => x.id !== s.id) })}>
                Supprimer
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Projets */}
      <section className={`relative mt-6 ${cardCls}`}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold">Projets</h2>
          <button
            className={btnGhost}
            onClick={() =>
              set({
                projects: [
                  ...content.projects,
                  { id: uid("projet"), title: "", description: "", technologies: [], link: "", image: "", featured: false },
                ],
              })
            }
          >
            + Ajouter un projet
          </button>
        </div>
        <div className="mt-5 space-y-4">
          {content.projects.map((p) => (
            <div key={p.id} className="space-y-4 rounded-2xl border border-white/10 bg-black/50 p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Titre</label>
                  <input className={inputCls} value={p.title} onChange={(e) => updateProject(p.id, { title: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Lien (https://…)</label>
                  <input className={inputCls} value={p.link} placeholder="https://…" onChange={(e) => updateProject(p.id, { link: e.target.value })} />
                  <input className={inputCls} value={p.image} placeholder="Image de couverture : /projet-….jpg ou https://…" onChange={(e) => updateProject(p.id, { image: e.target.value })} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Description</label>
                <textarea rows={3} className={inputCls} value={p.description} onChange={(e) => updateProject(p.id, { description: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Technologies (séparées par des virgules)</label>
                <input
                  className={inputCls}
                  value={p.technologies.join(", ")}
                  placeholder="React, TypeScript, Node.js"
                  onChange={(e) =>
                    updateProject(p.id, {
                      technologies: e.target.value.split(",").map((t) => t.trim()).filter(Boolean),
                    })
                  }
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-white/85">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-red-600"
                    checked={p.featured}
                    onChange={(e) => updateProject(p.id, { featured: e.target.checked })}
                  />
                  Projet en vedette (grande carte, badge « En ligne »)
                </label>
                <button className={btnDanger} onClick={() => set({ projects: content.projects.filter((x) => x.id !== p.id) })}>
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Langues + Liens */}
      <div className="relative mt-6 grid gap-6 md:grid-cols-2">
        <section className={cardCls}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold">Langues</h2>
            <button className={btnGhost} onClick={() => set({ languages: [...content.languages, { id: uid("langue"), name: "", level: "" }] })}>
              + Ajouter
            </button>
          </div>
          <div className="mt-5 space-y-4">
            {content.languages.map((l) => (
              <div key={l.id} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <div>
                  <label className={labelCls}>Langue</label>
                  <input className={inputCls} value={l.name} onChange={(e) => updateLanguage(l.id, { name: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Niveau</label>
                  <input className={inputCls} value={l.level} onChange={(e) => updateLanguage(l.id, { level: e.target.value })} />
                </div>
                <button className={btnDanger} onClick={() => set({ languages: content.languages.filter((x) => x.id !== l.id) })}>
                  Supprimer
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className={cardCls}>
          <h2 className="text-xl font-bold">Liens</h2>
          <div className="mt-5 space-y-4">
            <div>
              <label className={labelCls}>GitHub</label>
              <input className={inputCls} value={content.links.github} onChange={(e) => set({ links: { ...content.links, github: e.target.value } })} />
            </div>
            <div>
              <label className={labelCls}>LinkedIn</label>
              <input className={inputCls} value={content.links.linkedin} onChange={(e) => set({ links: { ...content.links, linkedin: e.target.value } })} />
            </div>
            <div>
              <label className={labelCls}>Site (LettMotes)</label>
              <input className={inputCls} value={content.links.website} onChange={(e) => set({ links: { ...content.links, website: e.target.value } })} />
            </div>
          </div>
        </section>
      </div>

      <div className="sticky bottom-5 z-40 mt-8 flex justify-end">
        <button onClick={save} disabled={busy} className={`${btnPrimary} px-8 py-3.5 text-base`}>
          {busy ? "Enregistrement…" : "💾 Enregistrer les changements"}
        </button>
      </div>
    </main>
  );
}
