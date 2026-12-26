# Portfolio — Hamadin El Mostapha

Portfolio professionnel avec **espace admin** : ajoute des compétences et des projets, modifie les textes et les liens, **sans toucher au code**.

- **Stack** : Next.js (App Router, TypeScript) + Tailwind CSS
- **Design** : noir profond et rouge vif, mot « PORTFOLIO » géant, photo détourée, animations Motion + défilement doux Lenis
- **Contenu** : stocké dans `data/content.json`, modifiable depuis `/admin`

## Prérequis

- [Node.js](https://nodejs.org) 20 ou plus récent (vérifie avec `node -v`)
- VS Code (ou ton éditeur préféré)

## Installation

Ouvre le dossier du projet dans VS Code, puis dans le terminal intégré :

```bash
npm install
```

## Mot de passe admin

1. Copie le fichier `.env.example` et renomme la copie en `.env.local`
2. Dans `.env.local`, remplace la valeur par ton propre mot de passe :

```env
ADMIN_PASSWORD=ton-mot-de-passe-fort
```

> ⚠️ Ne partage jamais `.env.local` et ne le mets pas sur GitHub (il est déjà dans `.gitignore`).

## Lancer le site en local

```bash
npm run dev
```

Puis ouvre **http://localhost:3000** dans ton navigateur.

## Espace admin

1. Va sur **http://localhost:3000/admin**
2. Entre le mot de passe défini dans `.env.local`
3. Modifie ce que tu veux :
   - **Profil** : nom, titre, slogan, ville, formation, introduction, à propos
   - **Compétences** : ajouter / modifier / supprimer (nom, catégorie, niveau)
   - **Projets** : ajouter / modifier / supprimer (titre, description, technologies, lien, projet en vedette)
   - **Langues** et **liens** (GitHub, LinkedIn, site)
4. Clique **« Enregistrer les changements »** → le portfolio public est mis à jour immédiatement.

## Comment ça marche

```
portfolio-el-mostapha/
├── app/
│   ├── page.tsx              ← page publique du portfolio
│   ├── admin/page.tsx        ← page admin (/admin)
│   ├── api/
│   │   ├── content/route.ts  ← lire / enregistrer le contenu (écriture protégée)
│   │   ├── login/route.ts    ← connexion admin (cookie de session httpOnly)
│   │   └── logout/route.ts   ← déconnexion
│   ├── layout.tsx
│   └── globals.css           ← thème bleu nuit + animations
├── components/
│   ├── AdminClient.tsx       ← interface de l'admin
│   ├── Reveal.tsx            ← apparition douce au scroll
│   └── TypingCode.tsx        ← extrait de code qui se tape
├── data/
│   └── content.json          ← TOUT le contenu du portfolio
├── lib/
│   ├── types.ts              ← types TypeScript du contenu
│   ├── content.ts            ← lecture / écriture / validation du JSON
│   └── auth.ts               ← mot de passe + session
└── public/
    └── photo-profil.jpg      ← ta photo professionnelle
```

- Le contenu vit dans **`data/content.json`**. L'admin le lit et le réécrit via l'API (`PUT /api/content`), après vérification de la session : toute écriture non connectée est rejetée avec une erreur **401**.
- La session est un cookie `httpOnly` dérivé du mot de passe (jamais le mot de passe lui-même).

## Commandes utiles

```bash
npm run dev     # développement (http://localhost:3000)
npm run build   # build de production
npm run start   # lancer le build de production
npm run lint    # vérification TypeScript
```

## Déploiement (plus tard)

En local, l'écriture dans `data/content.json` fonctionne parfaitement. Sur **Vercel**, le système de fichiers est en lecture seule : l'admin ne pourra pas enregistrer dans le fichier JSON. Le jour où tu déploies, il faudra brancher une petite base de données (par exemple Vercel Postgres, Neon ou Supabase) à la place du fichier — la structure du projet est déjà prête pour ce changement (`lib/content.ts` est le seul fichier à adapter), et définir `ADMIN_PASSWORD` dans les variables d'environnement de Vercel.
