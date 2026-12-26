export interface Skill {
  id: string;
  name: string;
  category: string;
  level: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  link: string;
  image: string;
  featured: boolean;
}

export interface Language {
  id: string;
  name: string;
  level: string;
}

export interface Content {
  name: string;
  headline: string;
  intro: string;
  about: string;
  slogan: string;
  location: string;
  formation: string;
  skills: Skill[];
  projects: Project[];
  languages: Language[];
  links: {
    github: string;
    linkedin: string;
    website: string;
  };
}
