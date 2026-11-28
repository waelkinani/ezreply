import type { CommentEvent } from "./types";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown): string | undefined => (typeof v === "string" && v ? v : typeof v === "number" ? String(v) : undefined);

/**
 * Turn a Meta webhook payload into a flat list of new-comment events.
 * Instagram: object "instagram", field "comments".
 * Facebook Page: object "page", field "feed", item "comment", verb "add".
 * Anything else is ignored.
 */
export function parseEvents(payload: unknown): CommentEvent[] {
  if (!isObj(payload) || !Array.isArray(payload.entry)) return [];
  const out: CommentEvent[] = [];

  for (const entry of payload.entry as unknown[]) {
    if (!isObj(entry) || !Array.isArray(entry.changes)) continue;
    const accountId = str(entry.id);
    if (!accountId) continue;

    for (const change of entry.changes as unknown[]) {
      if (!isObj(change) || !isObj(change.value)) continue;
      const v = change.value;
      const from = isObj(v.from) ? v.from : {};

      if (payload.object === "instagram" && change.field === "comments") {
        const commentId = str(v.id);
        const mediaId = isObj(v.media) ? str(v.media.id) : undefined;
        if (!commentId || !mediaId) continue;
        out.push({
          platform: "instagram",
          accountId,
          commentId,
          mediaId,
          fromId: str(from.id),
          fromUsername: str(from.username),
          text: typeof v.text === "string" ? v.text : "",
          isReply: !!str(v.parent_id),
        });
      } else if (payload.object === "page" && change.field === "feed") {
        if (v.item !== "comment" || v.verb !== "add") continue;
        const commentId = str(v.comment_id);
        const postId = str(v.post_id);
        if (!commentId || !postId) continue;
        const parentId = str(v.parent_id);
        out.push({
          platform: "facebook",
          accountId,
          commentId,
          mediaId: postId,
          fromId: str(from.id),
          text: typeof v.message === "string" ? v.message : "",
          // On Facebook a top-level comment has the post as its parent.
          isReply: !!parentId && parentId !== postId,
        });
      }
    }
  }
  return out;
}
