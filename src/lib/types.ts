export type Platform = "instagram" | "facebook";

export interface Rule {
  id: string;
  keywords: string[];
  /** Limit the rule to one platform. Default: both. */
  platforms?: Platform[];
  /** Limit the rule to certain posts or reels (media IDs or Page post IDs). Default: all. */
  mediaIds?: string[];
  message: string;
  /** Optional link. Sent as a button (default) or as plain text. */
  url?: string;
  /** Button label, 20 characters at most. */
  buttonTitle?: string;
  /** "button" (default) or "text". */
  linkStyle?: "button" | "text";
  /** Optional list of public replies, rotated per comment. */
  publicReplies?: string[];
}

export interface Config {
  /** Ignore replies to comments, only react to top-level comments. Default true. */
  ignoreReplies: boolean;
  rules: Rule[];
}

/** A comment event after parsing. The text lives only in memory and is never logged. */
export interface CommentEvent {
  platform: Platform;
  /** Instagram professional account ID or Facebook Page ID that received the comment. */
  accountId: string;
  commentId: string;
  mediaId: string;
  fromId?: string;
  fromUsername?: string;
  text: string;
  isReply: boolean;
}

export type Outcome =
  | "sent"
  | "dry_run"
  | "no_match"
  | "duplicate"
  | "own_comment"
  | "reply_ignored"
  | "deferred_rate_limit"
  | "failed"
  | "retry";

export interface Result {
  platform: Platform;
  commentId: string;
  ruleId?: string;
  outcome: Outcome;
  /** Meta error code, if any. */
  code?: number;
  /** Diagnostics for failed sends. Numbers and short labels only, never message text. */
  httpStatus?: number;
  subcode?: number;
  errName?: string;
  cause?: string;
  publicReply?: "sent" | "failed" | "skipped";
}

export interface LogEntry {
  event: string;
  [key: string]: string | number | boolean | undefined;
}
