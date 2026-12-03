type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type ProfileRow = {
  id: string | number;
  brand: string;
  full_name: string;
  role: string;
  location: string | null;
  email: string | null;
  phone_display: string | null;
  phone_href: string | null;
  whatsapp_href: string | null;
  cv_url: string | null;
  tagline: string | null;
  intro: string | null;
  availability: string | null;
  hero_eyebrow: string | null;
  hero_title: string | null;
  hero_description: string | null;
  hero_badges: string[];
  hero_photo_url: string | null;
  about_title: string | null;
  about_paragraphs: string[];
  about_quote: string | null;
  about_values: string[];
  about_objective: string | null;
  contact_title: string | null;
  contact_intro: string | null;
  seo_title: string | null;
  seo_description: string | null;
  seo_image_url: string | null;
  status: string;
  status_detail: string;
  maintenance: boolean;
  maintenance_message: string | null;
  updated_at: string;
};

type CompetenceRow = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  icon: string | null;
  tools: string[];
  position: number;
  created_at: string;
  published: boolean;
};

type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  category: string | null;
  short_description: string | null;
  missions: string[];
  skills: string[];
  cover_url: string | null;
  cover_fit: string;
  featured: boolean;
  published: boolean;
  position: number;
  created_at: string;
};

type JourneyRow = {
  id: string;
  period: string;
  title: string;
  organisation: string | null;
  location: string | null;
  description: string | null;
  tags: string[];
  image_url: string | null;
  is_current: boolean;
  kind: string;
  position: number;
  created_at: string;
  published: boolean;
};

type SocialLinkRow = {
  id: string;
  label: string;
  href: string;
  icon: string | null;
  position: number;
  published: boolean;
};

type MessageRow = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
};

type ResourceRow = {
  id: string;
  title: string;
  description: string | null;
  kind: string;
  module: string | null;
  theme: string | null;
  skill: string | null;
  url: string | null;
  file_name: string | null;
  file_size: number;
  published: boolean;
  created_at: string;
};

type CertificationRow = {
  id: string;
  title: string;
  issuer: string | null;
  obtained_on: string | null;
  verification_url: string | null;
  file_url: string | null;
  file_name: string | null;
  file_size: number;
  visible: boolean;
  created_at: string;
};

type AdminLoginRateLimitRow = {
  fingerprint: string;
  attempts: number;
  locked_until: string | null;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profil: Table<ProfileRow, Partial<ProfileRow>, Partial<ProfileRow>>;
      competences: Table<
        CompetenceRow,
        Omit<CompetenceRow, 'id' | 'created_at'>,
        Partial<Omit<CompetenceRow, 'id' | 'created_at'>>
      >;
      projets: Table<
        ProjectRow,
        Omit<ProjectRow, 'id' | 'created_at'>,
        Partial<Omit<ProjectRow, 'id' | 'created_at'>>
      >;
      parcours: Table<
        JourneyRow,
        Omit<JourneyRow, 'id' | 'created_at'>,
        Partial<Omit<JourneyRow, 'id' | 'created_at'>>
      >;
      liens_sociaux: Table<
        SocialLinkRow,
        Omit<SocialLinkRow, 'id'>,
        Partial<Omit<SocialLinkRow, 'id'>>
      >;
      messages: Table<
        MessageRow,
        Omit<MessageRow, 'id' | 'is_read' | 'created_at'> &
          Partial<Pick<MessageRow, 'is_read' | 'created_at'>>,
        Partial<Omit<MessageRow, 'id' | 'created_at'>>
      >;
      ressources: Table<
        ResourceRow,
        Omit<ResourceRow, 'id' | 'created_at'> & Partial<Pick<ResourceRow, 'created_at'>>,
        Partial<Omit<ResourceRow, 'id' | 'created_at'>>
      >;
      certifications: Table<
        CertificationRow,
        Omit<CertificationRow, 'id' | 'created_at'> &
          Partial<Pick<CertificationRow, 'created_at'>>,
        Partial<Omit<CertificationRow, 'id' | 'created_at'>>
      >;
      admin_login_rate_limits: Table<
        AdminLoginRateLimitRow,
        Omit<AdminLoginRateLimitRow, 'updated_at'> &
          Partial<Pick<AdminLoginRateLimitRow, 'updated_at'>>,
        Partial<Omit<AdminLoginRateLimitRow, 'fingerprint'>>
      >;
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      claim_admin_login_attempt: {
        Args: { p_fingerprint: string };
        Returns: { allowed: boolean; retry_after_seconds: number }[];
      };
      record_admin_login_failure: {
        Args: { p_fingerprint: string };
        Returns: { locked: boolean; retry_after_seconds: number }[];
      };
      clear_admin_login_attempt: {
        Args: { p_fingerprint: string };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
