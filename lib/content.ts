import { promises as fs } from "fs";
import path from "path";
import type { Content } from "./types";

const CONTENT_PATH = path.join(process.cwd(), "data", "content.json");

export async function readContent(): Promise<Content> {
  const raw = await fs.readFile(CONTENT_PATH, "utf-8");
  return JSON.parse(raw) as Content;
}

export async function writeContent(content: Content): Promise<void> {
  await fs.writeFile(CONTENT_PATH, JSON.stringify(content, null, 2) + "\n", "utf-8");
}

function isString(v: unknown): v is string {
  return typeof v === "string";
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Validation stricte du contenu reçu de l'admin. Retourne null si invalide. */
export function validateContent(input: unknown): Content | null {
  if (!isRecord(input)) return null;
  const str = (v: unknown, max = 2000) => (isString(v) ? v.slice(0, max) : null);

  const name = str(input.name, 120);
  const headline = str(input.headline, 160);
  const intro = str(input.intro);
  const about = str(input.about, 4000);
  const slogan = str(input.slogan, 160);
  const location = str(input.location, 120);
  const formation = str(input.formation, 240);
  if (!name || !headline || intro === null || about === null || slogan === null || location === null || formation === null) {
    return null;
  }

  if (!Array.isArray(input.skills) || input.skills.length > 100) return null;
  const skills = [];
  for (const s of input.skills) {
    if (!isRecord(s)) return null;
    const id = str(s.id, 80);
    const sName = str(s.name, 80);
    const category = str(s.category, 80);
    const level = str(s.level, 80);
    if (!id || !sName || category === null || level === null) return null;
    skills.push({ id, name: sName, category, level });
  }

  if (!Array.isArray(input.projects) || input.projects.length > 50) return null;
  const projects = [];
  for (const p of input.projects) {
    if (!isRecord(p)) return null;
    const id = str(p.id, 80);
    const title = str(p.title, 120);
    const description = str(p.description, 2000);
    const link = str(p.link, 500);
    const image = str(p.image ?? "", 500);
    if (!id || !title || description === null || link === null || image === null) return null;
    if (link && !/^https?:\/\//i.test(link)) return null;
    if (!Array.isArray(p.technologies) || p.technologies.length > 20) return null;
    const technologies: string[] = [];
    for (const t of p.technologies) {
      const tech = str(t, 60);
      if (!tech) return null;
      technologies.push(tech);
    }
    projects.push({ id, title, description, technologies, link, image, featured: p.featured === true });
  }

  if (!Array.isArray(input.languages) || input.languages.length > 20) return null;
  const languages = [];
  for (const l of input.languages) {
    if (!isRecord(l)) return null;
    const id = str(l.id, 80);
    const lName = str(l.name, 80);
    const level = str(l.level, 80);
    if (!id || !lName || level === null) return null;
    languages.push({ id, name: lName, level });
  }

  if (!isRecord(input.links)) return null;
  const github = str(input.links.github, 500);
  const linkedin = str(input.links.linkedin, 500);
  const website = str(input.links.website, 500);
  if (github === null || linkedin === null || website === null) return null;
  for (const url of [github, linkedin, website]) {
    if (url && !/^https?:\/\//i.test(url)) return null;
  }

  return {
    name,
    headline,
    intro,
    about,
    slogan,
    location,
    formation,
    skills,
    projects,
    languages,
    links: { github, linkedin, website },
  };
}
