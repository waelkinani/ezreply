# EZReply

Someone comments a keyword on your Instagram post or Facebook Page post. EZReply sends them a private message with a button to the matching link. Automatically, day and night.

Two keywords come ready to use:

- Comment **EZStack** (or **ezstack**) to get [EZStack](https://github.com/waelkinani/ezstack), with a **Get EZStack** button.
- Comment **EZReply** (or **ezreply**) to get [EZReply](https://github.com/waelkinani/ezreply), with a **Get EZReply** button.

Example: your video says "Comment EZReply to get the link". A viewer writes EZReply. A few seconds later they get a message from you with a **Get EZReply** button.

It is free and open source (MIT license), made by EZTeck. It uses official Meta tools only. It never asks for anyone's password, and it never uses tricks that can get an account banned.

Arabic guide: [docs/README-ar.md](docs/README-ar.md)

The full setup, with every button and what you should see, is in [docs/SETUP.md](docs/SETUP.md).

## What it costs

EZReply itself is free. It runs on two free plans:

- Vercel Hobby, which hosts the small program
- Upstash Redis, added from the Vercel Marketplace, which remembers which comments were already answered

Meta does not charge for these tools. Free plans have their own limits and can change, so check the Vercel and Upstash pricing pages. Small accounts normally stay inside the free limits.

## Limits in plain words

These come from Meta, not from EZReply.

1. One private message per comment, sent within 7 days (EZReply sends it in seconds).
2. After that first message, you cannot write again until the person replies. Then you have 24 hours to talk. EZReply does not continue the chat.
3. Up to 750 messages per hour per account. EZReply stops at 700 and tries again later.
4. Own accounts only, unless Meta approves your app. A new app starts in a limited mode, and in our own live test comments only arrived after the app was published (switched to Live). Test with a second account first. If regular followers get nothing, you need Meta App Review. That can take days or weeks. Details are at the end of [docs/SETUP.md](docs/SETUP.md).
5. If the person does not follow you, the message lands in their Message Requests.
6. Meta does not send comment notices for private Instagram accounts, so keep the account public.
7. TikTok is not supported. See the TikTok section below.

A good habit: only message people who asked by commenting. In some places the law says automatic messages must say they are automatic.

Matching is by whole words, and capital letters do not matter. **EZStack** and **ezstack** only open the EZStack rule. **EZReply** and **ezreply** only open the EZReply rule. A bare **EZ** does not trigger either rule (and **easy** does not either). If you want a bare **EZ** to send EZStack, add `EZ` to that rule's keywords. You do not need an Arabic spelling such as ايزي. Ask people to comment **EZStack** or **EZReply**.

## Before you start (what you need)

- [ ] A computer (Windows or Mac) and about 45 minutes
- [ ] An Instagram account you can switch to Business or Creator
- [ ] A Facebook Page you manage (free to create if you do not have one)
- [ ] A second account for testing, not your business account (another account you own, or a friend who agrees)
- [ ] A free GitHub account
- [ ] For the laptop test: Node.js, from https://nodejs.org (the **LTS** download)
- [ ] A free Vercel account, which you can make when you go live

Never paste a token, a secret or a password into a chat, a post or a screenshot.

## Test on your laptop first (Windows and Mac)

This does not need Instagram, Facebook or Vercel. It proves the program runs on your computer.

**Tip for Windows:** do not keep the folder at `C:\`. Put it in Documents. If it sits at the root of `C:\`, you may see Watchpack errors.

### 1. Install Node.js (one time)

1. Open https://nodejs.org
2. Click the **LTS** button and install it. Accept the defaults.
3. Close any old terminal windows, then open a new one.

**What you should see:** this command prints a version number, such as `v22.x.x`:

```
node -v
```

On Windows, use **PowerShell**. On a Mac, use **Terminal**.

### 2. Get the EZReply folder

Windows PowerShell:

```
cd $HOME\Documents
git clone https://github.com/waelkinani/ezreply.git
cd ezreply
```

Mac:

```
cd ~/Documents
git clone https://github.com/waelkinani/ezreply.git
cd ezreply
```

**What you should see:** your prompt ends in `ezreply`.

If `git` is not found, install Git from https://git-scm.com , then close and reopen the terminal. Or on GitHub, click the green **Code** button, then **Download ZIP**, unzip it into Documents, and `cd` into that folder.

### 3. Install and run the tests

```
npm install
```

**What you should see:** it finishes with no red error.

```
npm test
```

**What you should see:** `Test Files  8 passed` and `Tests  79 passed` (later versions may show a slightly higher number).

### 4. Create a local settings file

Windows PowerShell:

```
copy .env.example .env.local
notepad .env.local
```

Mac:

```
cp .env.example .env.local
open -e .env.local
```

In the file, set these three lines. The first two can be made-up values. They do not have to be your real Meta values yet:

```
META_APP_SECRET=my_test_secret
META_VERIFY_TOKEN=my_test_verify_token
EZREPLY_DRY_RUN=1
```

Save and close the file.

**What you should see:** a file named `.env.local` in the `ezreply` folder.

### 5. Start the program

Keep this window open:

```
npm run dev
```

**What you should see:** a line that says it is running, often `Local: http://localhost:3000`.

### 6. Send a fake comment (second window)

Open a second terminal and go to the same folder.

Windows PowerShell:

```
cd $HOME\Documents\ezreply
```

Mac:

```
cd ~/Documents/ezreply
```

Check the handshake:

```
npm run test-send -- --url http://localhost:3000/api/webhook --verify
```

**What you should see:** `Handshake: HTTP 200, challenge echoed correctly`

Then send a fake EZReply comment twice:

```
npm run test-send -- --url http://localhost:3000/api/webhook --text "EZReply" --repeat 2
```

To try the other rule, use `--text "EZStack"` instead. A bare `--text "EZ"` should not send anything.

**What you should see:** two lines, both `HTTP 200`. In the first window (`npm run dev`), the log shows `dry_run` for the first send and `duplicate` for the second. That means the keyword matched, and the same comment is not answered twice.

Stop the program in the first window with Ctrl+C.

If this worked, the tool is healthy. Next, put it online and connect Instagram and Facebook.

## Go live

Do these in order. For exact button names, copy-paste boxes and what you should see after each click, follow [docs/SETUP.md](docs/SETUP.md).

1. Make your Instagram a Business or Creator account, and link it to a Facebook Page you manage. Turn on **Allow access to messages**.
2. Create a free Meta developer app (type **Business**, use case **Manage messaging & content on Instagram**). Add **Messenger**, **Instagram** and **Webhooks**.
3. In the app, open **Use cases**, then **Customize**, then **Permissions and features**, and add `instagram_manage_comments` and `instagram_basic`. Without this your Instagram account will not show up in the Graph API Explorer.
4. Copy your **App Secret**. Get a second account for testing (it must not be your business account).
5. In the Graph API Explorer, make a user token with the permissions listed in [docs/SETUP.md](docs/SETUP.md). Extend it in the Access Token Debugger, run `me/accounts`, and copy the `access_token` from inside your Page's block. Check that the debugger says **Type: Page** and **Expires: Never**.
6. Click **Deploy with Vercel** below. Fill in the four settings it asks for. Paste the raw token only, with no quotes or spaces.
7. In Vercel, add **Upstash for Redis**, set `EZREPLY_DRY_RUN` to `1`, then click **Redeploy**. Open `/api/health` and confirm it says `"ok":true`, `"missing":[]` and `"warnings":[]`.
8. In Meta **Webhooks**, paste your callback URL and verify token. Subscribe to **comments** (Instagram) and **feed** (Facebook). Connect your Page with `subscribed_apps`.
9. Publish the app (switch it to **Live**). Meta asks for a privacy policy address. EZReply already serves `/privacy`, `/terms` and `/data-deletion`.
10. Comment **EZReply** or **EZStack** from the test account. In Vercel **Logs** you should see `dry_run`.
11. Set `EZREPLY_DRY_RUN` to `0`, click **Redeploy**, and comment again. The test account should get a message with the matching button (**Get EZReply** or **Get EZStack**), a short public reply, and the log should show `sent`.

Stuck? Open the **Troubleshooting** table in [docs/SETUP.md](docs/SETUP.md). It explains each log word and each Meta error code in plain language.

[Deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwaelkinani%2Fezreply&env=META_APP_SECRET,META_VERIFY_TOKEN,META_PAGE_ACCESS_TOKEN,META_PAGE_ID&envDescription=Values%20from%20your%20Meta%20developer%20app.%20See%20docs%2FSETUP.md&project-name=ezreply)

## Get help from any AI

Stuck, or just want someone to walk you through it? Use [docs/EZREPLY-ASSISTANT.md](docs/EZREPLY-ASSISTANT.md). It is one file that teaches any AI chat (ChatGPT, Claude, Gemini and others) how EZReply works.

1. Download the file, or copy everything in it.
2. Upload it to your AI chat, or paste it in.
3. Type: **help me set up EZReply**.

The AI will guide you one step at a time, answer in your language, and help fix problems. It will never ask you to paste a token or secret, and you should never paste one into a chat.

## Change the link or the words

The two ready-made rules live in `ezreply.config.json`. Open that file to change a link, a message or a keyword, or to add a new rule. The first rule that matches wins, in the order of the file.

```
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

To send people to your own site instead, change only the `"url"` line of that rule, for example:

```
"url": "https://yoursite.com/your-page"
```

To add a third rule, copy one of the blocks inside `"rules"` and change `"id"`, `"keywords"`, `"message"`, `"buttonTitle"` and `"url"`. After you save the file and push it to GitHub, Vercel updates your site by itself. More options are in [docs/RULES.md](docs/RULES.md).

### The short public reply under the comment

After EZReply sends the private message, it also posts a short public reply under the comment, so the person knows to check their messages. This is built in. The words come from the `"publicReplies"` list in each rule. EZReply picks one line from the list.

1. Open `ezreply.config.json`.
2. Find `"publicReplies"` inside your rule. Each line in quotes is one possible reply.
3. Change the words inside the quotes, add another line (put a comma between lines), or delete a line. Keep each line short and friendly.
4. To turn public replies off for a rule, delete the whole `"publicReplies"` line (and the comma before it if it was the last item).
5. Save the file and push it to GitHub. Vercel updates your site by itself.

```
"publicReplies": ["Sent. Please check your messages.", "Done. The link is in your inbox."]
```

If the private message went out but the public reply fails, the message still counts as sent. The log shows `"publicReply":"failed"`. The usual cause is a missing `pages_manage_engagement` permission (step 14).

## Privacy

Logs hold only comment IDs, post IDs, rule names and results. No names, usernames or comment text. Redis holds only comment IDs and counters, and they expire. Your secrets live only in Vercel environment variables, never in the code or in web addresses.

## TikTok

Not supported, and it cannot be done the same way. TikTok has an official Comment-to-Message feature, but TikTok decides which comments count (you cannot choose your own keyword), it is only for accounts in some countries, and the developer must pass a review. Tools that promise keyword DMs on TikTok without those rules use unofficial methods, which can get an account banned. EZReply does not do that.

## License

MIT. Copyright (c) 2026 EZTeck (Wael Kinani). See [LICENSE](LICENSE).

EZReply is not made by or connected to Meta, Instagram, Facebook, TikTok, Vercel or Upstash.
