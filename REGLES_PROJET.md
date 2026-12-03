# Règles du projet — BIBA

## Architecture

- Conserver Next.js App Router, React, TypeScript et Tailwind déjà utilisés.
- Les textes statiques initiaux sont dans `src/content/site.ts` et assemblés
  dans `src/content/portfolio-document.ts`.
- La base Supabase préexiste : ne pas créer de schéma, table ou migration.
- Le contenu public est lu depuis `profil`, `competences`, `projets`, `parcours`
  et `liens_sociaux`; les autres données utilisent `messages`, `ressources` et
  `certifications`.
- L’administration utilise Supabase Auth et les sessions SSR en cookies. Les
  pages et mutations doivent vérifier les droits près des données.

## Sécurité Supabase

- Ne jamais utiliser ni demander la clé `service_role` dans le navigateur, le
  dépôt ou les échanges de support.
- Toute opération publique ou administrative doit respecter les politiques RLS
  et le modèle d’autorisations déjà configurés dans le projet Supabase.
- Valider les entrées, limiter les types et tailles de fichiers, et ne jamais
  téléverser de documents confidentiels dans le bucket public `portfolio`.
- Les fonctions de serveur et les pages d’administration ne doivent pas se fier
  uniquement à un contrôle côté navigateur.

## Données et maintenance

- Ne pas modifier le schéma, les politiques ni les données Supabase dans le
  cadre du raccordement sans accord explicite de la propriétaire.
- Ne pas supprimer ni remplacer les données existantes par du contenu de
  démonstration.
- En cas d’absence de variables Supabase, préserver le site public et son ancien
  comportement de contact. En cas d’erreur après configuration, afficher l’erreur
  clairement plutôt que simuler une réussite.
- Garder les données éditoriales et la présentation visuelle séparées.

## Avant livraison

- Exécuter `npm run build`.
- Vérifier l’authentification, les politiques RLS et le stockage sur un projet
  Supabase de test avant toute mise en production.
- Tester les formulaires et les liens sur ordinateur et mobile, ainsi que le
  parcours sans variables Supabase.
