import { describe, expect, it } from "vitest";
import { parseEvents } from "../src/lib/events";
import { fbPayload, igPayload } from "./helpers";

describe("parseEvents", () => {
  it("parses an Instagram comment", () => {
    const [e] = parseEvents(igPayload());
    expect(e).toMatchObject({ platform: "instagram", accountId: "IG1", commentId: "C1", mediaId: "M1", text: "EZ please", isReply: false });
  });
  it("marks Instagram replies using parent_id", () => {
    expect(parseEvents(igPayload({ parent_id: "C0" }))[0].isReply).toBe(true);
  });
  it("parses a Facebook Page comment, with the post as parent meaning top-level", () => {
    const [e] = parseEvents(fbPayload());
    expect(e).toMatchObject({ platform: "facebook", accountId: "PAGE1", commentId: "FC1", mediaId: "PAGE1_P1", isReply: false });
  });
  it("marks a Facebook reply when the parent is another comment", () => {
    expect(parseEvents(fbPayload({ parent_id: "FC0" }))[0].isReply).toBe(true);
  });
  it("ignores Facebook events that are not new comments", () => {
    expect(parseEvents(fbPayload({ item: "post" }))).toHaveLength(0);
    expect(parseEvents(fbPayload({ verb: "edited" }))).toHaveLength(0);
    expect(parseEvents(fbPayload({ verb: "remove" }))).toHaveLength(0);
  });
  it("ignores unknown objects, fields and junk", () => {
    expect(parseEvents(null)).toEqual([]);
    expect(parseEvents({})).toEqual([]);
    expect(parseEvents({ object: "user", entry: [] })).toEqual([]);
    expect(parseEvents({ object: "instagram", entry: [{ id: "1", changes: [{ field: "mentions", value: {} }] }] })).toEqual([]);
    expect(parseEvents({ object: "instagram", entry: "x" })).toEqual([]);
    expect(parseEvents(igPayload({ id: undefined }))).toEqual([]);
  });
});
