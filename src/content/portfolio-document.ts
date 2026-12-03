import {
  about,
  contact,
  hero,
  journey,
  navigation,
  projects,
  site,
  skillCategories,
  socialLinks,
  stats,
} from './site';

export const portfolioDocument = {
  site,
  navigation,
  socialLinks,
  hero,
  stats,
  about,
  skillCategories,
  projects,
  journey,
  contact,
};

export type PortfolioDocument = typeof portfolioDocument;
