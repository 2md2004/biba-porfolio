-- Inserts the existing static portfolio content into the existing tables.
-- Safe to rerun: matching rows are left unchanged.
begin;

insert into public.profil (
  brand,
  full_name,
  role,
  location,
  email,
  phone_display,
  phone_href,
  whatsapp_href,
  cv_url,
  tagline,
  intro,
  availability,
  hero_eyebrow,
  hero_title,
  hero_description,
  hero_badges,
  hero_photo_url,
  about_title,
  about_paragraphs,
  about_quote,
  about_values,
  about_objective,
  contact_title,
  contact_intro,
  seo_title,
  seo_description,
  seo_image_url,
  status,
  status_detail,
  maintenance,
  maintenance_message
)
select
  'BIBA',
  'Yaye Abibatou BÂ',
  'Référente Digitale',
  'Dakar, Sénégal',
  'yayeabibatou.ba@gmail.com',
  '+221 77 378 37 36',
  'tel:+221773783736',
  'https://wa.me/221773783736',
  '/cv/yaye-abibatou-ba-cv.pdf',
  'Je transforme les idées en expériences digitales.',
  'Créative et passionnée par le numérique, je conçois des contenus visuels et des stratégies de communication pour valoriser les projets et renforcer leur visibilité.',
  'En formation à Sonatel Academy depuis février 2026',
  'Référente digitale — Dakar, Sénégal',
  'Je transforme les idées en expériences digitales.',
  'Référente digitale, je transforme les idées en contenus visuels et en stratégies de communication qui donnent de la visibilité aux projets.',
  array['Design graphique', 'Communication digitale', 'Audiovisuel']::text[],
  '/images/hero/biba.jpg',
  'Créative par nature. Précise par méthode.',
  array[
    'En formation de référente digitale à Sonatel Academy, je développe mes compétences en communication digitale, design graphique, création de contenus et gestion de projets numériques.',
    'À travers mes projets académiques et mes expériences pratiques, je participe à la conception d’identités visuelles, à la réalisation de supports de communication et au développement de stratégies digitales.',
    'Curieuse, créative et organisée, j’aime transformer les idées en projets concrets et contribuer à leur visibilité.'
  ]::text[],
  'Transformer les idées en projets concrets, et donner aux projets la visibilité qu’ils méritent.',
  array['Créative', 'Organisée', 'Rigoureuse', 'Assidue', 'Esprit d’équipe']::text[],
  'Contribuer à la visibilité et au développement digital des projets et des entreprises.',
  'Donnons vie à votre prochain projet.',
  'Une question, une collaboration, un projet à rendre visible ? Écrivez-moi, je serai ravie d’en discuter.',
  'BIBA — Yaye Abibatou Bâ | Référente Digitale à Dakar',
  'Portfolio de Yaye Abibatou Bâ (BIBA), référente digitale à Dakar : communication digitale, design graphique, création de contenus, audiovisuel et community management.',
  '/images/hero/biba.jpg',
  'none',
  '',
  false,
  'Le portfolio est en cours de mise à jour. Revenez très bientôt pour découvrir les nouveautés.'
where not exists (select 1 from public.profil);

insert into public.competences (
  slug, title, summary, icon, tools, position, published
)
select s.slug, s.title, s.summary, s.icon, s.tools, s.position, true
from (
  values
    (
      'design',
      'Design graphique',
      'Création d’identités visuelles, de chartes graphiques et de supports de communication.',
      'solar:pallete-2-outline',
      array['Adobe Illustrator', 'Adobe Photoshop', 'Figma', 'Création d’identité visuelle', 'Charte graphique', 'Supports de communication']::text[],
      1
    ),
    (
      'contenus',
      'Création de contenus',
      'Conception de contenus éditoriaux et visuels pensés pour les supports et les publics ciblés.',
      'solar:gallery-edit-outline',
      array['Création de contenus', 'Ligne éditoriale', 'Supports de communication', 'Contenus pour les réseaux sociaux']::text[],
      2
    ),
    (
      'audiovisuel',
      'Montage vidéo & audiovisuel',
      'Montage vidéo, captation audiovisuelle et création de contenus animés.',
      'solar:video-frame-play-horizontal-outline',
      array['Adobe Premiere Pro', 'Wondershare Filmora', 'DaVinci Resolve', 'CapCut', 'Montage vidéo', 'Captation audiovisuelle']::text[],
      3
    ),
    (
      'marketing',
      'Communication digitale',
      'Stratégie de communication digitale, ligne éditoriale, création et planification de contenus.',
      'solar:chart-2-outline',
      array['Stratégie de communication digitale', 'Ligne éditoriale', 'Création de contenus', 'Planification des publications', 'Meta Business Suite', 'Meta Ads Manager', 'Google Analytics']::text[],
      4
    ),
    (
      'community',
      'Community Management',
      'Animation de communautés, gestion des réseaux sociaux et analyse des performances.',
      'solar:users-group-rounded-outline',
      array['Animation de communautés', 'Gestion des réseaux sociaux', 'Publication de contenus', 'Analyse des performances', 'Agorapulse', 'Brand24', 'Canva']::text[],
      5
    ),
    (
      'organisation',
      'Gestion de projets digitaux',
      'Gestion de projets, organisation du travail et collaboration avec les équipes.',
      'solar:widget-5-outline',
      array['Microsoft Office', 'Google Workspace', 'Notion', 'Gestion de projets', 'Travail en équipe']::text[],
      6
    ),
    (
      'ux-ui',
      'UX/UI Design',
      'Conception de parcours et d’interfaces clairs, cohérents et agréables à utiliser.',
      'solar:layers-minimalistic-outline',
      array['Figma', 'Maquettes', 'Prototypage', 'Principes UX/UI']::text[],
      7
    )
) as s(slug, title, summary, icon, tools, position)
where not exists (
  select 1 from public.competences existing where existing.slug = s.slug
);

insert into public.projets (
  slug,
  title,
  subtitle,
  category,
  short_description,
  missions,
  skills,
  cover_url,
  cover_fit,
  featured,
  published,
  position
)
select
  s.slug,
  s.title,
  s.subtitle,
  s.category,
  s.short_description,
  s.missions,
  s.skills,
  s.cover_url,
  s.cover_fit,
  s.featured,
  true,
  s.position
from (
  values
    (
      'joj-dakar-2026',
      'JOJ Dakar 2026',
      'Conception d’une solution digitale pour les JOJ Dakar 2026',
      'Design graphique / Projet digital',
      'Participation à la conception d’une solution digitale pour les Jeux Olympiques de la Jeunesse Dakar 2026.',
      array['Conception de l’identité visuelle', 'Création de supports de communication graphique', 'Réalisation de visuels adaptés au projet', 'Organisation et répartition des tâches', 'Suivi du projet selon une approche agile', 'Collaboration avec l’équipe']::text[],
      array['Identité visuelle', 'Design graphique', 'Supports de communication', 'Gestion de projet agile', 'Travail d’équipe']::text[],
      '/images/projects/joj-cover.jpg',
      'contain',
      true,
      1
    ),
    (
      'toktok',
      'Toktok',
      'Identité visuelle d’une plateforme de restauration digitale',
      'Branding / Design graphique',
      'Conception de l’identité visuelle d’une plateforme fictive de restauration digitale.',
      array['Création du logo', 'Définition de l’univers graphique', 'Réalisation du moodboard', 'Élaboration de la charte graphique', 'Conception de l’icône de l’application', 'Création de cartes de visite', 'Supports de communication pour les réseaux sociaux', 'Déclinaison de l’identité sur différents supports']::text[],
      array['Logo', 'Moodboard', 'Charte graphique', 'Iconographie', 'Branding', 'Supports sociaux']::text[],
      '/images/projects/toktok.png',
      'contain',
      false,
      2
    ),
    (
      'waslia-digital-agency',
      'Waslia Digital Agency',
      'Branding et Community Management',
      'Communication digitale / Community Management',
      'Participation à la conception de l’identité visuelle et au développement de la communication digitale de Waslia Digital Agency.',
      array['Conception de l’identité visuelle', 'Déclinaison sur les plateformes digitales', 'Élaboration d’une stratégie de communication', 'Définition de la ligne éditoriale', 'Planification des publications', 'Création de contenus', 'Publication et diffusion', 'Animation des communautés', 'Actions visant à renforcer la visibilité de l’agence']::text[],
      array['Identité visuelle', 'Stratégie de communication', 'Ligne éditoriale', 'Planification', 'Création de contenus', 'Community management']::text[],
      '/images/projects/wasilia.jpg',
      'contain',
      false,
      3
    ),
    (
      'realisation-audiovisuelle',
      'Réalisation audiovisuelle',
      'Réalisation audiovisuelle et communication',
      'Audiovisuel / Communication',
      'Participation à la réalisation d’un clip musical et à la valorisation de son processus de production.',
      array['Captation des coulisses du tournage', 'Suivi des différentes étapes de production', 'Création de contenus de communication', 'Diffusion sur les plateformes digitales', 'Promotion et valorisation du clip', 'Coordination avec l’équipe de production']::text[],
      array['Captation', 'Production audiovisuelle', 'Contenus de communication', 'Diffusion digitale', 'Coordination']::text[],
      '/images/projects/clip.svg',
      'cover',
      false,
      4
    ),
    (
      'birima-heritage-du-cayor',
      'BIRIMA — L’Héritage du Cayor',
      'Visuel teaser annonçant la sortie prochaine du projet',
      'Design graphique / Communication digitale',
      'Visuel de présentation de BIRIMA — L’Héritage du Cayor, bientôt disponible.',
      array['Création d’un visuel teaser pour le projet BIRIMA', 'Conception d’un support de communication pour annoncer sa sortie']::text[],
      array['Design graphique', 'Communication visuelle', 'Création de contenu']::text[],
      '/images/projects/birima-teaser.jpg',
      'contain',
      false,
      5
    ),
    (
      'inastore',
      'InaStore',
      'Boutique en ligne d’une marque de mode contemporaine, élégante et minimaliste',
      'E-commerce / UX/UI Design',
      'INA propose un vestiaire contemporain aux coupes précises, aux matières choisies et aux séries limitées. InaStore permet de découvrir les collections, consulter les produits, choisir une taille, ajouter au panier et suivre l’actualité de la marque.',
      array['Présentation des collections et des produits en séries limitées', 'Parcours d’achat avec consultation des produits, choix de taille et ajout au panier', 'Mise en valeur de l’univers éditorial et de l’actualité de la marque']::text[],
      array['E-commerce', 'UX/UI Design', 'Design éditorial', 'Mode']::text[],
      '/images/projects/inastore-cover.webp',
      'contain',
      false,
      6
    ),
    (
      'yengu',
      'Yengu',
      'Application mobile de recherche d’activités de loisirs à Dakar',
      'Application mobile / UX/UI Design',
      'Yengu aide les habitants de Dakar à trouver une activité de loisirs adaptée à leurs envies, leur budget, leur quartier et leurs disponibilités. Le projet vise à rendre la recherche simple, rapide et agréable, même pour un premier utilisateur.',
      array['Création du logo et définition de l’identité visuelle', 'Définition d’une palette de couleurs et d’une hiérarchie typographique', 'Réalisation d’un style guide et d’un design system avec des composants réutilisables', 'Conception d’un prototype Figma cliquable de 7 écrans : Accueil, Explorer, Filtres, Détail, Favoris, Organisateur et Profil']::text[],
      array['UX/UI Design', 'Figma', 'Prototype interactif', 'Design system', 'Identité visuelle']::text[],
      '/images/projects/yengu-app.webp',
      'contain',
      false,
      7
    )
) as s(slug, title, subtitle, category, short_description, missions, skills, cover_url, cover_fit, featured, position)
where not exists (
  select 1 from public.projets existing where existing.slug = s.slug
);

insert into public.parcours (
  period,
  title,
  organisation,
  location,
  description,
  tags,
  image_url,
  is_current,
  kind,
  position,
  published
)
select s.period, s.title, s.organisation, s.location, s.description, s.tags,
       s.image_url, s.is_current, s.kind, s.position, true
from (
  values
    (
      'Depuis février 2026',
      'Certificat Professionnel de Spécialisation en Référent Digital',
      'École du Code Sonatel Academy',
      'Mermoz, Dakar',
      'Formation en communication digitale, création de contenus, design graphique, gestion de projets digitaux et outils numériques.',
      array['Communication digitale', 'Création de contenus', 'Design graphique', 'Gestion de projets', 'Outils numériques']::text[],
      '/images/journey/sonatel-academy.jpg',
      true,
      'formation',
      1
    ),
    (
      'Octobre 2023 – Juillet 2024',
      'Baccalauréat',
      'Lycée Mixte DeLaFosse',
      'Gueule Tapée, Dakar',
      'Obtention du baccalauréat au Lycée Mixte DeLaFosse, à Gueule Tapée, Dakar.',
      array['Baccalauréat']::text[],
      '/images/journey/bac.svg',
      false,
      'formation',
      2
    )
) as s(period, title, organisation, location, description, tags, image_url, is_current, kind, position)
where not exists (
  select 1
  from public.parcours existing
  where existing.title = s.title and existing.period = s.period
);

insert into public.liens_sociaux (label, href, icon, position, published)
select s.label, s.href, s.icon, s.position, true
from (
  values
    ('LinkedIn', 'https://www.linkedin.com/in/abibatou-ba-74093a3b2', 'mdi:linkedin', 1),
    ('Instagram', 'https://www.instagram.com/ya_abyy', 'mdi:instagram', 2),
    ('TikTok', 'https://www.tiktok.com/@princessetoucouleur28', 'simple-icons:tiktok', 3),
    ('E-mail', 'mailto:yayeabibatou.ba@gmail.com', 'solar:letter-linear', 4)
) as s(label, href, icon, position)
where not exists (
  select 1 from public.liens_sociaux existing where existing.href = s.href
);

commit;
