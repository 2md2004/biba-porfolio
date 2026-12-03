export const ADMIN_BASE_PATH = '/espace-biba-gestion';

export function adminPath(suffix?: string) {
  if (!suffix) return ADMIN_BASE_PATH;
  return `${ADMIN_BASE_PATH}/${suffix.replace(/^\/+/, '')}`;
}
