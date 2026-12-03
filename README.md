# Portfolio BIBA

Portfolio Next.js de Yaye Abibatou Bâ, référente digitale à Dakar. Le contenu
public provient de Supabase lorsque la connexion est configurée ; sans variables
Supabase, le site garde les données locales du projet et le formulaire de contact
ouvre la messagerie par défaut.

## Stack

- Next.js 16, React 19 et TypeScript
- Supabase PostgreSQL, Auth et Storage
- Tailwind CSS

## Démarrage local

```powershell
npm install
npm run dev
```

Le site est servi sur `http://localhost:3000`.

## Connexion à Supabase

La base Supabase existe déjà. **Ne crée pas de nouveau schéma, de table ni de
migration.** Copie `.env.example` vers `.env.local` et renseigne localement
l’URL du projet et la clé publique `anon` (ou publishable). Ne partage pas ces
valeurs dans le chat et n’utilise jamais la clé `service_role` côté navigateur
ou dans Git.

L’application utilise les tables existantes `profil`, `competences`, `projets`,
`parcours`, `liens_sociaux`, `messages`, `ressources` et `certifications`.
Les sections publiques lisent uniquement les entrées publiées; les
certifications publiques sont filtrées par `visible`. L’accès administrateur
est vérifié par la fonction RLS `is_admin()` et le rôle Auth `admin`.
Les sections de compétences, projets, parcours et certifications, ainsi que
leurs liens de navigation, ne s’affichent que lorsqu’elles contiennent au moins
une entrée visible. Le formulaire de contact reste disponible même si la table
`messages` est vide, car elle reçoit les nouveaux messages.

Les fichiers d’administration utilisent le bucket public existant `portfolio`.
Il accepte les fichiers PDF, JPG, PNG et WebP jusqu’à 5 Mo. N’y téléverse que
des fichiers destinés à être accessibles publiquement. Les opérations restent
soumises aux politiques RLS et Storage déjà configurées.

## Administration du contenu

- **Messages** : lecture, classement et suppression des demandes reçues.
- **Ressources et certifications** : gestion des entrées et de leurs fichiers.
- **Contenu du site** : création, modification, publication/masquage et
  suppression des projets, compétences, entrées de parcours et liens sociaux.
  Les couvertures de projets peuvent être téléversées dans le dossier `projects`
  du bucket `portfolio`.
- **Profil & badge** et **Maintenance** : réglages publics synchronisés avec la
  table `profil`.
- Le contenu détaillé du profil reste lu depuis la table `profil`; seule la
  gestion du badge et de la maintenance est proposée dans l’espace admin.
- Ces écrans utilisent les tables existantes et ne remplacent pas les données
  automatiquement. Les écritures restent soumises aux politiques RLS/Storage.

## Charger le contenu statique du projet

Pour remplir les tables existantes avec les données actuellement dans le
portfolio, ouvre le SQL Editor de Supabase et exécute
[`supabase/seed_static_portfolio.sql`](./supabase/seed_static_portfolio.sql).
Ce script insère le profil, les compétences, les projets, le parcours et les
liens sociaux manquants. Il ne crée ni table ni schéma et ne remplace pas les
lignes déjà présentes. Il n’ajoute pas de certifications ou de ressources,
car le contenu statique du site n’en contient pas.

## Déploiement

Configure les variables publiques dans l’environnement de déploiement (par
exemple Vercel) avec la clé publique anon / publishable dans les variables
`NEXT_PUBLIC_*`. L’accès réel et les politiques RLS/Storage doivent être
validés dans le projet Supabase existant avant la mise en production.

## Vérification

```powershell
npm run build
```

Pour les règles de design et les consignes de contribution, consulte
[`REGLES_DESIGN.md`](./REGLES_DESIGN.md) et
[`REGLES_PROJET.md`](./REGLES_PROJET.md).
