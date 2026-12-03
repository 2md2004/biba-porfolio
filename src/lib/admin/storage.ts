import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { requireSupabasePublicEnvironment } from '@/lib/supabase/env';

const portfolioFilePath = /^\/storage\/v1\/object\/(?:public|sign|authenticated)\/portfolio\/(.+)$/;
const managedFilePath = /^(?:resources|certifications|projects|profile)\/[A-Za-z0-9._-]+$/;

function getManagedPortfolioPath(fileUrl: string): string | null {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(fileUrl);
  } catch {
    return null;
  }

  const supabaseOrigin = new URL(requireSupabasePublicEnvironment().url).origin;
  if (parsedUrl.origin !== supabaseOrigin) return null;

  const match = parsedUrl.pathname.match(portfolioFilePath);
  if (!match) return null;

  let path: string;
  try {
    path = decodeURIComponent(match[1]);
  } catch {
    throw new Error('Le chemin du fichier Supabase est invalide.');
  }

  return managedFilePath.test(path) ? path : null;
}

export async function removePortfolioFileIfUnreferenced(
  fileUrl: string | null | undefined,
): Promise<boolean> {
  if (!fileUrl) return false;

  const path = getManagedPortfolioPath(fileUrl);
  if (!path) return false;

  const supabase = createSupabaseBrowserClient();
  const [
    profileResult,
    projectResult,
    journeyResult,
    resourceResult,
    certificationResult,
  ] = await Promise.all([
    supabase.from('profil').select('hero_photo_url,seo_image_url,cv_url'),
    supabase.from('projets').select('cover_url'),
    supabase.from('parcours').select('image_url'),
    supabase.from('ressources').select('url'),
    supabase.from('certifications').select('file_url'),
  ]);

  if (profileResult.error) throw new Error(profileResult.error.message);
  if (projectResult.error) throw new Error(projectResult.error.message);
  if (journeyResult.error) throw new Error(journeyResult.error.message);
  if (resourceResult.error) throw new Error(resourceResult.error.message);
  if (certificationResult.error) throw new Error(certificationResult.error.message);

  const referencedUrls = [
    ...(profileResult.data ?? []).flatMap((profile) => [
      profile.hero_photo_url,
      profile.seo_image_url,
      profile.cv_url,
    ]),
    ...(projectResult.data ?? []).map((project) => project.cover_url),
    ...(journeyResult.data ?? []).map((journey) => journey.image_url),
    ...(resourceResult.data ?? []).map((resource) => resource.url),
    ...(certificationResult.data ?? []).map(
      (certification) => certification.file_url,
    ),
  ];

  const isReferenced = referencedUrls.some(
    (referencedUrl) =>
      referencedUrl && getManagedPortfolioPath(referencedUrl) === path,
  );
  if (isReferenced) return false;

  const { error } = await supabase.storage.from('portfolio').remove([path]);
  if (error) {
    throw new Error(`Le fichier « ${path} » n’a pas pu être supprimé : ${error.message}`);
  }

  return true;
}
