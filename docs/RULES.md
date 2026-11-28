# Rules: choose the words and messages

All rules live in `ezreply.config.json`. You can also paste the same JSON into the Vercel setting `EZREPLY_RULES_JSON`. If that setting exists, it replaces the file.

The first rule that matches wins, in the order of the file.

| Field | Required | What it does |
| --- | --- | --- |
| `id` | yes | A short name, used in logs. Letters, numbers and dashes. Must be unique. |
| `keywords` | yes | Words or short phrases. Whole words only. Capital letters, Arabic accents and small spelling variants do not matter. |
| `message` | yes | The text of the private message. Up to 640 characters if you use a button. |
| `url` | no | A link. Must start with https://. |
| `buttonTitle` | no | Text on the button, 20 characters at most. Default "Open link". |
| `linkStyle` | no | `"button"` (default) or `"text"` (plain link inside the message). |
| `publicReplies` | no | A list of short public replies under the comment. They rotate. Leave out for no public reply. |
| `platforms` | no | `["instagram"]` or `["facebook"]`. Default: both. |
| `mediaIds` | no | Only react on these posts or reels. Default: all posts. |

Top level: `"ignoreReplies": true` (default) means only top-level comments are answered, not replies to other comments. Set it to `false` to answer replies too. EZReply never answers its own public replies.

## Matching rules in plain words

- "EZStack" matches "ezstack", "EZStack!", "Please send EZStack". It does not match "EZ" or "EZReply". The same idea applies to "EZReply".
- A phrase such as "get the guide" matches only when the words appear together in that order.
- Arabic: "رابط" also matches "الرابط", "رَابِط", "رابـــط". Different forms of alef (ا أ إ آ), ya (ي ى), and ta marbuta (ة ه) are treated as the same. Iraqi letters (گ پ چ ڤ) are treated as their close Arabic letters.
- Prefixes such as "و" or "ب" are not removed. If people write "والرابط", add it as another keyword.
- Plural forms are different words. Add "links" if you want it.

## Example: the two ready-made rules

These are the rules that ship in `ezreply.config.json`. Use them as a template when you add or change a rule. The first rule that matches wins, in the order of the file.

```json
{
  "ignoreReplies": true,
  "rules": [
    {
      "id": "ezstack",
      "keywords": ["EZStack"],
      "message": "Here is the EZStack link you asked for. Free and open source.",
      "buttonTitle": "Get EZStack",
      "url": "https://github.com/waelkinani/ezstack",
      "publicReplies": ["Sent. Please check your messages.", "Done. The link is in your inbox."]
    },
    {
      "id": "ezreply",
      "keywords": ["EZReply"],
      "message": "Here is the EZReply link you asked for. Free and open source, with simple steps.",
      "buttonTitle": "Get EZReply",
      "url": "https://github.com/waelkinani/ezreply",
      "publicReplies": ["Sent. Please check your messages.", "Done. The link is in your inbox."]
    }
  ]
}
```

To add a third rule, copy one of the blocks inside `"rules"` and change `"id"`, `"keywords"`, `"message"`, `"buttonTitle"` and `"url"`. To change the destination, edit only the `"url"` line.

A bare `EZ` does not trigger either of these rules. Matching is by whole words, so `EZStack` will not open the EZReply link, and `EZReply` will not open the EZStack link. If you want a bare `EZ` to send EZStack, add `"EZ"` to that rule's keywords.
