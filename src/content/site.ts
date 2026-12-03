export const site = {
  brand: "BIBA",
  fullName: "Yaye Abibatou BÂ",
  role: "Référente Digitale",
  location: "Dakar, Sénégal",
  logoPath: "/images/logo/biba-logo.png",
  logoWhitePath: "/images/logo/biba-logo-white.png",
  portraitPath: "/images/hero/biba.jpg",
  email: "yayeabibatou.ba@gmail.com",
  phoneDisplay: "+221 77 378 37 36",
  phoneHref: "tel:+221773783736",
  whatsappHref: "https://wa.me/221773783736",
  cvPath: "/cv/yaye-abibatou-ba-cv.pdf",
  tagline:
    "Je transforme les idées en expériences digitales.",
  intro:
    "Créative et passionnée par le numérique, je conçois des contenus visuels et des stratégies de communication pour valoriser les projets et renforcer leur visibilité.",
  availability: "En formation à Sonatel Academy depuis février 2026",
  seo: {
    title: "BIBA — Yaye Abibatou Bâ | Référente Digitale à Dakar",
    description:
      "Portfolio de Yaye Abibatou Bâ (BIBA), référente digitale à Dakar : communication digitale, design graphique, création de contenus, audiovisuel et community management.",
    image: "/images/hero/biba.jpg",
  },
};

export const navigation = [
  { label: "Accueil", href: "#accueil" },
  { label: "À propos", href: "#a-propos" },
  { label: "Compétences", href: "#competences" },
  { label: "Projets", href: "#projets" },
  { label: "Parcours", href: "#parcours" },
  { label: "Contact", href: "#contact" },
];

export const socialLinks: { label: string; href: string; icon: string }[] = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/abibatou-ba-74093a3b2",
    icon: "mdi:linkedin",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/ya_abyy",
    icon: "mdi:instagram",
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@princessetoucouleur28",
    icon: "simple-icons:tiktok",
  },
  {
    label: "E-mail",
    href: `mailto:${site.email}`,
    icon: "solar:letter-linear",
  },
];

export const hero = {
  eyebrow: "Référente digitale — Dakar, Sénégal",
  title: "Je transforme les idées en expériences digitales.",
  description:
    "Référente digitale, je transforme les idées en contenus visuels et en stratégies de communication qui donnent de la visibilité aux projets.",
  primaryCta: { label: "Découvrir mes projets", href: "#projets" },
  secondaryCta: { label: "Me contacter", href: "#contact" },
  badges: ["Design graphique", "Communication digitale", "Audiovisuel"],
};

export const stats = [
  {
    icon: "solar:case-outline",
    value: "04",
    label: "Projets académiques et pratiques présentés",
  },
  {
    icon: "solar:layers-outline",
    value: "07",
    label: "Domaines de compétences complémentaires",
  },
  {
    icon: "solar:graduation-cap-outline",
    value: "2026",
    label: "Formation en cours à Sonatel Academy",
  },
];

export const about = {
  eyebrow: "À propos",
  title: "Créative par nature. Précise par méthode.",
  paragraphs: [
    "En formation de référente digitale à Sonatel Academy, je développe mes compétences en communication digitale, design graphique, création de contenus et gestion de projets numériques.",
    "À travers mes projets académiques et mes expériences pratiques, je participe à la conception d’identités visuelles, à la réalisation de supports de communication et au développement de stratégies digitales.",
    "Curieuse, créative et organisée, j’aime transformer les idées en projets concrets et contribuer à leur visibilité.",
  ],
  quote:
    "Transformer les idées en projets concrets, et donner aux projets la visibilité qu’ils méritent.",
  values: [
    "Créative",
    "Organisée",
    "Rigoureuse",
    "Assidue",
    "Esprit d’équipe",
  ],
  objective:
    "Contribuer à la visibilité et au développement digital des projets et des entreprises.",
};

export type SkillCategory = {
  id: string;
  number: string;
  title: string;
  icon: "design" | "video" | "marketing" | "community" | "organisation";
  iconify: string;
  summary: string;
  tools: string[];
};

export const skillCategories: SkillCategory[] = [
  {
    id: "design",
    number: "01",
    title: "Design graphique",
    icon: "design",
    iconify: "solar:pallete-2-outline",
    summary:
      "Création d’identités visuelles, de chartes graphiques et de supports de communication.",
    tools: [
      "Adobe Illustrator",
      "Adobe Photoshop",
      "Figma",
      "Création d’identité visuelle",
      "Charte graphique",
      "Supports de communication",
    ],
  },
  {
    id: "contenus",
    number: "02",
    title: "Création de contenus",
    icon: "marketing",
    iconify: "solar:gallery-edit-outline",
    summary:
      "Conception de contenus éditoriaux et visuels pensés pour les supports et les publics ciblés.",
    tools: [
      "Création de contenus",
      "Ligne éditoriale",
      "Supports de communication",
      "Contenus pour les réseaux sociaux",
    ],
  },
  {
    id: "audiovisuel",
    number: "03",
    title: "Montage vidéo & audiovisuel",
    icon: "video",
    iconify: "solar:video-frame-play-horizontal-outline",
    summary:
      "Montage vidéo, captation audiovisuelle et création de contenus animés.",
    tools: [
      "Adobe Premiere Pro",
      "Wondershare Filmora",
      "DaVinci Resolve",
      "CapCut",
      "Montage vidéo",
      "Captation audiovisuelle",
    ],
  },
  {
    id: "marketing",
    number: "04",
    title: "Communication digitale",
    icon: "marketing",
    iconify: "solar:chart-2-outline",
    summary:
      "Stratégie de communication digitale, ligne éditoriale, création et planification de contenus.",
    tools: [
      "Stratégie de communication digitale",
      "Ligne éditoriale",
      "Création de contenus",
      "Planification des publications",
      "Meta Business Suite",
      "Meta Ads Manager",
      "Google Analytics",
    ],
  },
  {
    id: "community",
    number: "05",
    title: "Community Management",
    icon: "community",
    iconify: "solar:users-group-rounded-outline",
    summary:
      "Animation de communautés, gestion des réseaux sociaux et analyse des performances.",
    tools: [
      "Animation de communautés",
      "Gestion des réseaux sociaux",
      "Publication de contenus",
      "Analyse des performances",
      "Agorapulse",
      "Brand24",
      "Canva",
    ],
  },
  {
    id: "organisation",
    number: "06",
    title: "Gestion de projets digitaux",
    icon: "organisation",
    iconify: "solar:widget-5-outline",
    summary:
      "Gestion de projets, organisation du travail et collaboration avec les équipes.",
    tools: [
      "Microsoft Office",
      "Google Workspace",
      "Notion",
      "Gestion de projets",
      "Travail en équipe",
    ],
  },
  {
    id: "ux-ui",
    number: "07",
    title: "UX/UI Design",
    icon: "design",
    iconify: "solar:layers-minimalistic-outline",
    summary:
      "Conception de parcours et d’interfaces clairs, cohérents et agréables à utiliser.",
    tools: ["Figma", "Maquettes", "Prototypage", "Principes UX/UI"],
  },
];

export type Project = {
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  shortDescription: string;
  missions: string[];
  skills: string[];
  cover: string;
  coverFit?: 'cover' | 'contain';
  featured?: boolean;
};

export const projects: Project[] = [
  {
    slug: "joj-dakar-2026",
    number: "01",
    title: "JOJ Dakar 2026",
    subtitle:
      "Conception d’une solution digitale pour les JOJ Dakar 2026",
    category: "Design graphique / Projet digital",
    shortDescription:
      "Participation à la conception d’une solution digitale pour les Jeux Olympiques de la Jeunesse Dakar 2026.",
    missions: [
      "Conception de l’identité visuelle",
      "Création de supports de communication graphique",
      "Réalisation de visuels adaptés au projet",
      "Organisation et répartition des tâches",
      "Suivi du projet selon une approche agile",
      "Collaboration avec l’équipe",
    ],
    skills: [
      "Identité visuelle",
      "Design graphique",
      "Supports de communication",
      "Gestion de projet agile",
      "Travail d’équipe",
    ],
    cover: "/images/projects/joj-cover.jpg",
    coverFit: "contain",
    featured: true,
  },
  {
    slug: "toktok",
    number: "02",
    title: "Toktok",
    subtitle:
      "Identité visuelle d’une plateforme de restauration digitale",
    category: "Branding / Design graphique",
    shortDescription:
      "Conception de l’identité visuelle d’une plateforme fictive de restauration digitale.",
    missions: [
      "Création du logo",
      "Définition de l’univers graphique",
      "Réalisation du moodboard",
      "Élaboration de la charte graphique",
      "Conception de l’icône de l’application",
      "Création de cartes de visite",
      "Supports de communication pour les réseaux sociaux",
      "Déclinaison de l’identité sur différents supports",
    ],
    skills: [
      "Logo",
      "Moodboard",
      "Charte graphique",
      "Iconographie",
      "Branding",
      "Supports sociaux",
    ],
    cover: "/images/projects/toktok.png",
    coverFit: "contain",
  },
  {
    slug: "waslia-digital-agency",
    number: "03",
    title: "Waslia Digital Agency",
    subtitle: "Branding et Community Management",
    category: "Communication digitale / Community Management",
    shortDescription:
      "Participation à la conception de l’identité visuelle et au développement de la communication digitale de Waslia Digital Agency.",
    missions: [
      "Conception de l’identité visuelle",
      "Déclinaison sur les plateformes digitales",
      "Élaboration d’une stratégie de communication",
      "Définition de la ligne éditoriale",
      "Planification des publications",
      "Création de contenus",
      "Publication et diffusion",
      "Animation des communautés",
      "Actions visant à renforcer la visibilité de l’agence",
    ],
    skills: [
      "Identité visuelle",
      "Stratégie de communication",
      "Ligne éditoriale",
      "Planification",
      "Création de contenus",
      "Community management",
    ],
    cover: "/images/projects/wasilia.jpg",
    coverFit: "contain",
  },
  {
    slug: "realisation-audiovisuelle",
    number: "04",
    title: "Réalisation audiovisuelle",
    subtitle: "Réalisation audiovisuelle et communication",
    category: "Audiovisuel / Communication",
    shortDescription:
      "Participation à la réalisation d’un clip musical et à la valorisation de son processus de production.",
    missions: [
      "Captation des coulisses du tournage",
      "Suivi des différentes étapes de production",
      "Création de contenus de communication",
      "Diffusion sur les plateformes digitales",
      "Promotion et valorisation du clip",
      "Coordination avec l’équipe de production",
    ],
    skills: [
      "Captation",
      "Production audiovisuelle",
      "Contenus de communication",
      "Diffusion digitale",
      "Coordination",
    ],
    cover: "/images/projects/clip.svg",
  },
  {
    slug: "birima-heritage-du-cayor",
    number: "05",
    title: "BIRIMA — L’Héritage du Cayor",
    subtitle: "Visuel teaser annonçant la sortie prochaine du projet",
    category: "Design graphique / Communication digitale",
    shortDescription:
      "Visuel de présentation de BIRIMA — L’Héritage du Cayor, bientôt disponible.",
    missions: [
      "Création d’un visuel teaser pour le projet BIRIMA",
      "Conception d’un support de communication pour annoncer sa sortie",
    ],
    skills: ["Design graphique", "Communication visuelle", "Création de contenu"],
    cover: "/images/projects/birima-teaser.jpg",
    coverFit: "contain",
  },
  {
    slug: "inastore",
    number: "06",
    title: "InaStore",
    subtitle:
      "Boutique en ligne d’une marque de mode contemporaine, élégante et minimaliste",
    category: "E-commerce / UX/UI Design",
    shortDescription:
      "INA propose un vestiaire contemporain aux coupes précises, aux matières choisies et aux séries limitées. InaStore permet de découvrir les collections, consulter les produits, choisir une taille, ajouter au panier et suivre l’actualité de la marque.",
    missions: [
      "Présentation des collections et des produits en séries limitées",
      "Parcours d’achat avec consultation des produits, choix de taille et ajout au panier",
      "Mise en valeur de l’univers éditorial et de l’actualité de la marque",
    ],
    skills: ["E-commerce", "UX/UI Design", "Design éditorial", "Mode"],
    cover: "/images/projects/inastore-cover.webp",
    coverFit: "contain",
  },
  {
    slug: "yengu",
    number: "07",
    title: "Yengu",
    subtitle: "Application mobile de recherche d’activités de loisirs à Dakar",
    category: "Application mobile / UX/UI Design",
    shortDescription:
      "Yengu aide les habitants de Dakar à trouver une activité de loisirs adaptée à leurs envies, leur budget, leur quartier et leurs disponibilités. Le projet vise à rendre la recherche simple, rapide et agréable, même pour un premier utilisateur.",
    missions: [
      "Création du logo et définition de l’identité visuelle",
      "Définition d’une palette de couleurs et d’une hiérarchie typographique",
      "Réalisation d’un style guide et d’un design system avec des composants réutilisables",
      "Conception d’un prototype Figma cliquable de 7 écrans : Accueil, Explorer, Filtres, Détail, Favoris, Organisateur et Profil",
    ],
    skills: [
      "UX/UI Design",
      "Figma",
      "Prototype interactif",
      "Design system",
      "Identité visuelle",
    ],
    cover: "/images/projects/yengu-app.webp",
    coverFit: "contain",
  },
];

export type JourneyItem = {
  id: string;
  period: string;
  title: string;
  organisation: string;
  location: string;
  description: string;
  tags: string[];
  image: string;
  current?: boolean;
};

export const journey: JourneyItem[] = [
  {
    id: "sonatel-academy",
    period: "Depuis février 2026",
    title:
      "Certificat Professionnel de Spécialisation en Référent Digital",
    organisation: "École du Code Sonatel Academy",
    location: "Mermoz, Dakar",
    description:
      "Formation en communication digitale, création de contenus, design graphique, gestion de projets digitaux et outils numériques.",
    tags: [
      "Communication digitale",
      "Création de contenus",
      "Design graphique",
      "Gestion de projets",
      "Outils numériques",
    ],
    image: "/images/journey/sonatel-academy.jpg",
    current: true,
  },
  {
    id: "baccalaureat",
    period: "Octobre 2023 – Juillet 2024",
    title: "Baccalauréat",
    organisation: "Lycée Mixte DeLaFosse",
    location: "Gueule Tapée, Dakar",
    description:
      "Obtention du baccalauréat au Lycée Mixte DeLaFosse, à Gueule Tapée, Dakar.",
    tags: ["Baccalauréat"],
    image: "/images/journey/bac.svg",
  },
];

export const contact = {
  eyebrow: "Contact",
  title: "Donnons vie à votre prochain projet.",
  intro:
    "Une question, une collaboration, un projet à rendre visible ? Écrivez-moi, je serai ravie d’en discuter.",
  formNote:
    "Votre message sera transmis directement. Vous pouvez aussi m’écrire par e-mail.",
};
