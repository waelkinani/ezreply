# EZReply setup guide

One action per step. Button names are in **bold**. After each step, check "What you should see". Copy and paste any command from the boxes.

If a Meta or Instagram menu is not exactly where this guide says, use the search box and look for the same words. Meta changes its screens often.

Never paste a token, a secret or a password into a chat, a post or a screenshot.

Words you will see:

- **Page**: your business page on Facebook
- **Token**: a long secret that lets EZReply act for your Page. Keep it private.
- **Webhook**: how Meta tells your site that someone commented

## Before you start (what you need)

- [ ] A computer (Windows or Mac) and about 45 minutes
- [ ] An Instagram account you can switch to Business or Creator
- [ ] A Facebook Page you manage (free to create if you do not have one)
- [ ] A second Instagram account for testing (another account you own, or a friend who agrees)
- [ ] A free GitHub account
- [ ] For the laptop test: Node.js, from https://nodejs.org (the **LTS** download)
- [ ] A free Vercel account, which you can make in the Go live section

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

**What you should see:** `Test Files  8 passed` and `Tests  78 passed` (later versions may show a slightly higher number).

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

### A. Get Instagram ready

1. Open Instagram on your phone. Tap your profile, then the menu, then **Settings and activity**.

2. If the account is personal, open **Account type and tools** (search for it if needed) and switch to a **Business** or **Creator** account.

   **What you should see:** your profile now says professional, Business or Creator.

3. Link a Facebook Page you manage. In Instagram, edit your profile and look for **Page**. Or in Facebook, open the Page and look for **Linked accounts**. If you do not have a Page, create a free one first at https://www.facebook.com/pages/create

   **What you should see:** the Instagram profile shows the linked Page, and the Page shows the Instagram account.

4. Turn on message access. In Instagram **Settings**, open **Messages and story replies**, then **Message controls**, and turn on **Allow access to messages** for connected tools. If you cannot find it, search settings for "connected tools".

   **What you should see:** the setting is on. If this is off, sending later fails with Meta error 200.

### B. Create the Meta app

5. On a computer, open https://developers.facebook.com and log in with the Facebook account that manages your Page. If asked, click **Register** (this is free).

6. Click **My Apps**, then **Create App**. Type a name like `EZReply for My Shop` and your email, then continue.

7. When asked for a use case or type, choose the option about managing messaging and content on Instagram. If you are asked for a type, choose **Business**. Screens differ. Pick the closest option.

   **What you should see:** you land on the app dashboard.

8. In the left menu, add these products if they are not already there: **Messenger**, **Instagram**, **Webhooks**. Click **Set up** or **Add** on each.

9. Open **App settings**, then **Basic**. Next to **App Secret**, click **Show**, then copy it. Store it in a password manager. This is `META_APP_SECRET`.

10. Add a second account for testing. Open **App roles**, then **Roles**, and add a person as **Tester** (use **Instagram Tester** for Instagram). Use a second Instagram account you own, or a friend who agrees. They must accept the invite (in Instagram: **Apps and websites**, then **Tester invites**, or a Facebook notification).

    **Why:** EZReply ignores comments from your own account on purpose, so you need this second account to test.

### C. Get your Page token and Page ID

11. Open https://developers.facebook.com/tools/explorer/

12. At the top right, choose your app. Under **User or Page**, choose **User Token**.

13. Add these permissions, then click **Generate Access Token**. Approve the screens, and choose your Page and your Instagram account:

```
pages_show_list
pages_read_engagement
pages_manage_metadata
pages_manage_engagement
pages_messaging
instagram_basic
instagram_manage_comments
```

    **What you should see:** a long token appears in the **Access Token** box.

14. Copy that token. Open https://developers.facebook.com/tools/debug/accesstoken/ , paste it, click **Debug**, then click **Extend Access Token** at the bottom. Copy the new long token.

15. Go back to the Graph API Explorer. Paste the long token into the **Access Token** box. In the request line, type this, then click **Submit**:

```
me/accounts
```

    **What you should see:** a list of Pages. Find yours. Copy `id` (this is `META_PAGE_ID`) and `access_token` (this is `META_PAGE_ACCESS_TOKEN`). Store both in a password manager.

16. Paste the Page token into the Access Token Debugger again and click **Debug**.

    **What you should see:** **Expires: Never**. If you see a date, repeat step 14.

### D. Put EZReply on the internet

17. Create a free Vercel account at https://vercel.com if you do not have one. Choose the **Hobby** plan.

18. Click **Deploy with Vercel** in the [README](../README.md), or open this link:

```
https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwaelkinani%2Fezreply&env=META_APP_SECRET,META_VERIFY_TOKEN,META_PAGE_ACCESS_TOKEN,META_PAGE_ID&envDescription=Values%20from%20your%20Meta%20developer%20app.%20See%20docs%2FSETUP.md&project-name=ezreply
```

19. Fill in the four settings, then click **Deploy** and wait until it finishes:

    - `META_APP_SECRET`: from step 9
    - `META_VERIFY_TOKEN`: invent a long random text (about 30 letters and numbers). Write it down. You will paste the same text into Meta later.
    - `META_PAGE_ACCESS_TOKEN`: from step 15
    - `META_PAGE_ID`: from step 15

    **What you should see:** a site address like `https://ezreply-yourname.vercel.app`.

20. In your Vercel project, open the **Storage** tab (or the Vercel Marketplace). Choose **Upstash**, then **Upstash for Redis**. Create a free database and connect it to this project.

    **What you should see:** Redis listed under **Storage**, and new environment variables added for you.

21. Open **Settings**, then **Environment Variables**. Click **Add New**. Name:

```
EZREPLY_DRY_RUN
```

    Value:

```
1
```

    Save it. While this is `1`, EZReply only writes what it would do, and sends nothing.

22. Open **Deployments**. On the latest one, click the three dots, then **Redeploy**. Confirm.

23. In your browser, open this address (replace with your site):

```
https://YOUR-SITE.vercel.app/api/health
```

    **What you should see:** `"ok":true` and an empty `missing` list. If a setting name is listed, add it in **Environment Variables**, then **Redeploy** and check again.

### E. Tell Meta where to send comments

24. In the Meta app dashboard, open **Webhooks**.

25. Choose the object **Page**. Click **Subscribe to this object** (or **Edit subscription**). Fill in:

    - **Callback URL:**

```
https://YOUR-SITE.vercel.app/api/webhook
```

    - **Verify token:** the same text as `META_VERIFY_TOKEN`

    Click **Verify and save**.

    **What you should see:** the subscription is saved, with no error. If Meta says it could not verify, see Troubleshooting at the end of this file.

26. Next to the field `feed`, click **Subscribe**.

27. Choose the object **Instagram**. Use the same **Callback URL** and the same **Verify token**. Click **Verify and save**. Next to the field `comments`, click **Subscribe**.

28. Connect your Page so Meta actually sends events. Open the Graph API Explorer, put your Page token in the **Access Token** box, choose **POST**, and in the path type (use your Page ID):

```
YOUR_PAGE_ID/subscribed_apps
```

    Add a field named `subscribed_fields` with the value `feed`. Click **Submit**.

    Or in a terminal (the token goes in a header, not in the address):

```
curl -X POST "https://graph.facebook.com/v25.0/YOUR_PAGE_ID/subscribed_apps" \
  -H "Authorization: Bearer YOUR_PAGE_ACCESS_TOKEN" \
  -d "subscribed_fields=feed"
```

    **What you should see:** `"success": true`.

### F. Test with a real comment, then turn it on

29. From your second account (the tester), comment `EZReply` or `EZStack` on a recent public post or reel on your connected Instagram account.

30. In Vercel, open your project, then **Logs**.

    **What you should see** within a few seconds:

```
"outcome":"dry_run"
```

    and `"ruleId":"ezreply"` or `"ruleId":"ezstack"`, matching the word they commented. That means the comment arrived, and EZReply would have sent the matching link.

31. Do the same on a Facebook Page post. In the logs you should see `"platform":"facebook"`.

32. Turn on real sending. In Vercel **Environment Variables**, change `EZREPLY_DRY_RUN` to `0` (or delete it). Then click **Redeploy**.

33. Comment `EZReply` or `EZStack` again from the second account (a new comment).

    **What you should see:** a message in that account's inbox, or in **Message Requests** if it does not follow you, with the matching button (**Get EZReply** or **Get EZStack**). In **Logs**: `"outcome":"sent"`.

34. Comment once more (a new comment). A new comment gets a new message. The same comment is never answered twice. A bare `EZ` does not trigger either rule.

You can also test without waiting for a real comment. After cloning the project, with `EZREPLY_DRY_RUN=1` still on the site, run:

```
npm run test-send -- --url https://YOUR-SITE.vercel.app/api/webhook --text "EZReply"
```

This needs `META_APP_SECRET` in your local `.env.local` file.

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

To add a third rule, copy one of the blocks inside `"rules"` and change `"id"`, `"keywords"`, `"message"`, `"buttonTitle"` and `"url"`. After you save the file and push it to GitHub, Vercel updates your site by itself. More options are in [RULES.md](RULES.md).

## Who can get the message before Meta approves your app

A new Meta app starts in a limited mode called Standard Access. Meta's pages say slightly different things:

- If your app only serves an Instagram account you own or manage, Standard Access may be enough, and App Review may not be required.
- The private reply page also lists Advanced Access as a requirement, and says Standard Access apps can only reach people who have a role on the app.
- The webhooks page says apps without Advanced Access may not receive comment notifications.

So nobody can promise in advance what you will see. What to expect:

- In the test above, your second account has a role on the app, so the test should work in limited mode.
- If normal followers comment and nothing arrives, you need App Review for Advanced Access. In the app dashboard, open **App Review** and request the permissions you use (`instagram_manage_comments`, `pages_messaging`, and **Human Agent** if asked). You will also need Business Verification, a privacy policy page, and a short screen recording. Allow days or weeks. Official page: https://developers.facebook.com/docs/instagram-platform/app-review/
- If you want to run EZReply for other businesses, Meta treats you as a Tech Provider and requires Advanced Access, App Review and Business Verification. That is a bigger project than a one-account setup.

Sources: https://developers.facebook.com/docs/messenger-platform/instagram/features/private-replies and https://developers.facebook.com/documentation/instagram-platform/overview/

## Your privacy, terms and data deletion pages

Meta asks for a Privacy Policy URL (and often a Terms URL and a data deletion URL) before it lets an app go live. EZReply already includes simple pages for all three, written to match what the program really does:

- `https://YOUR-APP.vercel.app/privacy`
- `https://YOUR-APP.vercel.app/terms`
- `https://YOUR-APP.vercel.app/data-deletion`

**Change the contact before you use them.** The pages show the original author's contact by default. In Vercel, open your project, then **Settings**, then **Environment Variables**, and add:

- `EZREPLY_CONTACT_EMAIL` with your own email address
- `EZREPLY_OPERATOR_NAME` (optional) with your name or business name

Then click **Redeploy**. The pages are built into the site, so they only change after a redeploy. In the Meta app, open **App settings**, then **Basic**, and paste the three links into the Privacy Policy URL, Terms of Service URL and User data deletion fields.

The wording says comment IDs are kept for 8 days. If you change how the program stores data, update the pages in `src/app/privacy`, `src/app/terms` and `src/app/data-deletion` to match. These pages are plain information, not legal advice.

## How it works (short)

When someone comments, Meta sends a signed notice to your site. EZReply checks the signature, matches a keyword such as **EZStack** or **EZReply**, and sends one official private reply with the matching link. It remembers the comment ID so the same comment is never answered twice. It does not store names, usernames or comment text. A fuller technical note is in [HOW-IT-WORKS.md](HOW-IT-WORKS.md).

## Switching off

Remove the webhook subscriptions in the Meta dashboard, or delete the Vercel project. To stop only the messages, set `EZREPLY_DRY_RUN` to `1` and click **Redeploy**.

## Troubleshooting

| What you see | Likely reason | What to do |
| --- | --- | --- |
| Meta says it could not verify the callback URL | Wrong verify token, site not deployed, or Vercel protection is on | Make sure `META_VERIFY_TOKEN` equals what you typed in Meta, then **Redeploy**. Open the callback URL in a browser (you should see Forbidden, not an error page). In Vercel, **Settings**, **Deployment Protection**, make sure your production site is public. |
| Nothing in the logs when someone comments | No webhook subscription, Page not connected, account is private, or the commenter has no role on the app in limited mode | Redo steps 26 to 28. Test with the second account. Check the account is public. |
| Log says `bad_signature` | `META_APP_SECRET` is wrong. For Instagram, Meta may use a separate Instagram app secret | Copy the secret again. If it still fails, add the Instagram app secret as `INSTAGRAM_APP_SECRET`. |
| Log shows `dry_run` and no message | Dry run is on | Step 32. |
| Log shows `failed` with `code` 190 | Token expired or wrong | Redo steps 11 to 16. |
| `failed` with `code` 200 or 10 | Missing permission, or **Allow access to messages** is off | Redo steps 4 and 13. |
| `failed` with `code` 100 | A value is invalid, often a wrong `META_PAGE_ID`, or a comment older than 7 days | Check the Page ID. Try with a fresh comment. |
| `failed` with `code` 3 | The app lacks the capability for this call | Likely needs Advanced Access. See the section above. |
| `retry` or `deferred_rate_limit` | Meta is busy, or you hit the hourly cap | Nothing. Meta tries again later. |
| `retry` or `failed` with `httpStatus` 0 and an `errName` such as `TypeError` or `TimeoutError` | The request to Meta never completed. A token with hidden characters, quotes or spaces can cause `TypeError`. The log line shows only short labels, never message text | Paste the Page token again with no spaces or quotes, then **Redeploy**. Open `/api/health`. If it lists a `warnings` entry for a setting, that value had stray characters. |
| Message arrives but no button | Meta rejected the button card, so EZReply sent the link as plain text | Fine. Or set `"linkStyle": "text"` in the rule. |
| Health page says Redis is missing | Upstash is not connected, or you did not redeploy | Steps 20 and 22. |
| Watchpack errors on Windows | The folder is at `C:\` | Move the project to Documents and try again. |

Meta error codes: https://developers.facebook.com/docs/graph-api/guides/error-handling/
