# EZReply

Someone comments a keyword on your Instagram post or Facebook Page post. EZReply sends them a private message with your link. Automatically, day and night.

Example: your video says "Comment EZ to get the link". A viewer writes "EZ". A few seconds later they get a message from you with a button that opens your link.

EZReply is free and open source (MIT license). It uses the official Meta tools only. It never asks for anyone's password and never uses tricks that can get an account banned.

Made by EZTeck.

## Who it is for

- Creators, coaches, shops, realtors, clinics, barbers, anyone who says "comment a word to get something".
- You do not need to code. You do need about 45 minutes and patience with Meta's screens.

## What does it cost

EZReply itself is free. It runs on free plans of two services:

- Vercel Hobby (hosts the small program)
- Upstash Redis through the Vercel Marketplace (remembers which comments were already answered)

Meta does not charge for these tools. Free plans have their own limits and can change, so check the Vercel and Upstash pricing pages. Small accounts normally stay inside the free limits.

## What it does and what it does not do

It does:

- Works on Instagram (Business or Creator account) and on Facebook Pages.
- Understands English and Arabic. It ignores capital letters, Arabic accents and small spelling differences, so "EZ", "ez" and "Ez!" all work, and so do "رابط", "الرابط" and "رَابِط".
- Matches whole words only, so "easy" does not trigger "EZ".
- Sends one private message with a button that opens your link.
- Can also write a short public reply under the comment, like "Sent, check your messages".
- Never answers the same comment twice, even if Meta sends the same notice twice.
- Ignores your own comments.
- Keeps no names, no usernames and no comment text in its logs. Only IDs and results.

It does not:

- Work on TikTok. See the TikTok section below.
- Chat back and forth. It sends one message. A real conversation is for you or a chat tool.
- Reply to Instagram Live comments.

## Limits in plain words

These come from Meta, not from EZReply.

1. One message per comment. Meta allows exactly one private message for each comment.
2. Within 7 days. The message must go out within 7 days of the comment. EZReply sends it in seconds.
3. You cannot message again until they answer. If the person replies to your message, you then have 24 hours to talk to them. EZReply does not continue the chat.
4. Up to 750 per hour per account. EZReply stops at 700 to stay safe, and tries again later.
5. Own accounts only, unless Meta approves your app. A new Meta app starts in a limited mode. In that mode it can be used on accounts you own or manage, and it may only react to people who have a role on your app (you, your team, testers). Whether regular followers are covered before Meta's App Review is not guaranteed. Meta's pages say slightly different things about this, so test it on your own account first (setup guide, Part 6). If the messages do not arrive for normal people, you need Meta App Review. That is a Meta process with a screen recording and a privacy policy page, and it can take days or weeks.
6. The person who commented sees your message in their Message Requests if they do not follow you.
7. Public accounts only for comment alerts. Meta does not send comment alerts for private Instagram accounts.

A kind reminder: only message people who asked for it by commenting. In some places the law (for example California and Germany) says automatic messages must say they are automatic. A good habit is to end your message with "This is an automatic message."

## Set it up in 10 steps

The full guide with every screen is in [docs/SETUP.md](docs/SETUP.md). The short version:

1. Make your Instagram a Business or Creator account and link it to a Facebook Page.
2. Create a free Meta developer app (type Business).
3. Add the Messenger, Instagram and Webhooks products to the app.
4. Create a long-lived Page access token and note your Page ID.
5. Click the Deploy to Vercel button. Fill in the settings.
6. In Vercel, add Upstash Redis from the Marketplace, then redeploy.
7. Check that your site says everything is set at `/api/health`.
8. In Meta, paste your webhook address and your verify token. Subscribe to `comments` (Instagram) and `feed` (Facebook).
9. Test with a second account in dry run mode. You should see "dry_run" in the Vercel logs.
10. Turn dry run off, redeploy, comment again. The message arrives.

Deploy button (works once this project is published on GitHub at the address in the link):

[Deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwaelkinani%2Fezreply&env=META_APP_SECRET,META_VERIFY_TOKEN,META_PAGE_ACCESS_TOKEN,META_PAGE_ID&envDescription=Values%20from%20your%20Meta%20developer%20app.%20See%20docs%2FSETUP.md&project-name=ezreply)

Arabic guide: [docs/README-ar.md](docs/README-ar.md)

## Change your keywords and messages

Open `ezreply.config.json`. Each rule has a list of words, a message and a link:

```json
{
  "ignoreReplies": true,
  "rules": [
    {
      "id": "get-the-link",
      "keywords": ["EZ", "link", "رابط", "الرابط"],
      "message": "Thanks for commenting. Here is your link. This is an automatic message.",
      "buttonTitle": "Open the link",
      "url": "https://example.com/your-link",
      "publicReplies": ["Sent, check your messages.", "Done, it is in your inbox."]
    }
  ]
}
```

More options (one rule per post, Instagram only or Facebook only, plain link instead of a button) are in [docs/RULES.md](docs/RULES.md). After you save the file on GitHub, Vercel updates your site by itself.

## Privacy

- Logs hold only comment IDs, post IDs, rule names and results. No names, usernames or comment text.
- Redis holds only comment IDs and counters, and they expire.
- Your secrets live only in Vercel environment variables. They are never in the code or in web addresses.
- Every message from Meta is checked with its signature (X-Hub-Signature-256). Fake requests are rejected.

## TikTok

Not supported, and honestly it cannot be done the same way. TikTok has an official feature called Comment-to-Message, but:

- TikTok decides which comments count (so called "high-intent" comments). You cannot choose your own keyword.
- It is only open to accounts registered in the US, Vietnam, Indonesia and Thailand.
- The account must be a Verified Business Account (or have advanced access with recent messaging ads), and TikTok reviews the developer's data security before it allows direct messages.
- It allows one message per comment, within 48 hours.

Tools that promise keyword DMs on TikTok without these rules use unofficial methods, which can get your account banned. EZReply does not do that. Sources: [Enable Comment-to-Message](https://business-api.tiktok.com/portal/docs/enable-or-disable-comment-to-message-for-a-business-account/v1.3) and [Send a message](https://business-api.tiktok.com/portal/docs/send-a-message-to-a-conversation/v1.3). If TikTok opens this up, support can be added.

## For developers

- Run the tests: `npm install` then `npm test`
- Build: `npm run build`
- Try it locally without Meta: [docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md)
- Send a fake signed comment: `npm run test-send -- --url http://localhost:3000/api/webhook --text "EZ"`

## License

MIT. Copyright (c) 2026 EZTeck (Wael Kinani). See [LICENSE](LICENSE).

EZReply is not made by or connected to Meta, Instagram, Facebook, TikTok, Vercel or Upstash.
