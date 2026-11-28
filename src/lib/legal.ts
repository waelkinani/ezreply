/**
 * Who runs this copy of EZReply. The public legal pages (/privacy, /terms, /data-deletion) use these values.
 * Self-hosters: set EZREPLY_CONTACT_EMAIL (and optionally EZREPLY_OPERATOR_NAME) in your host settings, then redeploy.
 * These pages are built into the site, so a redeploy is needed after changing them.
 */
export const DEFAULT_OPERATOR = "EZTeck (Wael Kinani)";
export const DEFAULT_CONTACT = "wael.kinani@gmail.com";
export const LAST_UPDATED = "November 28, 2026";
export const DATA_KEPT_DAYS = 8;

export function legalInfo(src: Record<string, string | undefined> = process.env) {
  const operator = src.EZREPLY_OPERATOR_NAME?.trim() || DEFAULT_OPERATOR;
  const contact = src.EZREPLY_CONTACT_EMAIL?.trim() || DEFAULT_CONTACT;
  return { operator, contact, lastUpdated: LAST_UPDATED, days: DATA_KEPT_DAYS };
}
