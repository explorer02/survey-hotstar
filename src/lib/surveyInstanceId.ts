/**
 * JWT from client (INPUT 2) — set in .env only; do not hardcode here.
 * Vite: VITE_CFM_INSTANCE_ID in .env
 * Next.js: NEXT_PUBLIC_CFM_INSTANCE_ID in .env.local
 * Deploy: CFM_INSTANCE_ID (same value)
 */
type ViteImportMeta = ImportMeta & {
  env?: { VITE_CFM_INSTANCE_ID?: string };
};

export function getSurveyInstanceId(): string {
  if (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_CFM_INSTANCE_ID) {
    return String(process.env.NEXT_PUBLIC_CFM_INSTANCE_ID);
  }
  if (typeof import.meta !== 'undefined') {
    const viteId = (import.meta as ViteImportMeta).env?.VITE_CFM_INSTANCE_ID;
    if (viteId) return String(viteId);
  }
  return '';
}
