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
- [ ] A second account for testing, not your business account (another account you own, or a friend who agrees)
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

6. Click **My Apps**, then **Create App**. Type a name like `EZReply for YOUR_BUSINESS` and your email, then continue.

7. When asked for a use case, choose **Manage messaging & content on Instagram**. If you are asked for a type, choose **Business**. Screens change from time to time. Pick the closest option.

   **What you should see:** you land on the app dashboard.

8. In the left menu, add these products if they are not already there: **Messenger**, **Instagram**, **Webhooks**. Click **Set up** or **Add** on each.

9. Open **App settings**, then **Basic**. Next to **App Secret**, click **Show**, then copy it. Store it in a password manager. This is `META_APP_SECRET`.

10. Switch on the Instagram comment permission. This step is easy to miss. Until you do it, your Instagram account and the comment permission will not show up in the Graph API Explorer later.

    1. In the left menu of the app dashboard, click **Use cases**.
    2. Next to **Manage messaging & content on Instagram**, click **Customize**.
    3. In the menu on the left, click **Permissions and features**.
    4. Find `instagram_manage_comments` and click **Add**. Do the same for `instagram_basic`.
    5. You may see a warning that says **Business portfolio is mandatory**. You can ignore it. It only applies to the setup called **API setup with Unified login**, which EZReply does not use.

    **What you should see:** both permissions now show as added.

    **Name check:** the right name in the Graph API Explorer is `instagram_manage_comments`. A similar name, `instagram_business_manage_comments`, belongs to a different login method called Instagram Login. Do not use that one.

    If a Facebook Page permission is missing in step 14 later (for example `pages_manage_engagement`), come back to **Use cases**, open the one for your Page (often called **Manage everything on your Page**), click **Customize**, then **Permissions and features**, and add it there.

11. Get a second account for testing. A friend or a second Instagram or Facebook account of your own works. You only comment from it. Do not connect it to the app in step 15, and once the app is Live (step 31) it does not need any role in the app. Keeping it out makes your test behave like a real visitor.

    **Why:** EZReply ignores comments from your own business account on purpose, so you need a different account to test.

### C. Get a Page token that never expires

You will make a token in the Graph API Explorer, extend it, and then swap it for a Page token. A Page token made this way does not expire. Follow the order exactly. Skipping the extend step is the most common mistake.

12. Open https://developers.facebook.com/tools/explorer/

13. At the top right, choose your app. Under **User or Page**, choose **User Token**.

14. In the **Permissions** box, add all of these:

```
pages_show_list
pages_messaging
pages_manage_engagement
pages_read_engagement
pages_manage_metadata
instagram_basic
instagram_manage_comments
instagram_manage_messages
business_management
```

    If one of them is missing from the list, see the note at the end of step 10.

15. Click **Generate Access Token**. A popup opens. Choose these options:

    - When it asks about Instagram accounts, choose **Opt in to current Instagram accounts only**, then tick only your business account. Do not tick your test accounts.
    - When it asks about Pages, tick only your Page (`YOUR_PAGE_NAME`).
    - Click through to the end and approve.

    **What you should see:** a long token appears in the **Access Token** box.

16. Extend the token so it lasts longer. Copy the token. Open https://developers.facebook.com/tools/debug/accesstoken/ , paste it, click **Debug**, then click **Extend Access Token** at the bottom. Copy the new, longer token.

17. Swap it for a Page token. Go back to the Graph API Explorer and paste the extended token into the **Access Token** box. In the request line, type this, then click **Submit**:

```
me/accounts
```

    **What you should see:** a list of Pages. Find the block for your Page. Inside that block, copy `id` (this is `META_PAGE_ID`) and `access_token` (this is `META_PAGE_ACCESS_TOKEN`). Take the `access_token` from inside your Page's block. Do not use the token at the top of the Explorer, because that one is your user token, not the Page token.

    Store both in a password manager. Never post them in a chat, a screenshot or GitHub.

18. Check the Page token. Paste the Page token into the Access Token Debugger again and click **Debug**.

    **What you should see:**

    - **Type:** Page
    - **Expires:** Never
    - **Scopes** include `instagram_manage_comments`

    If **Expires** shows a date, you pasted a short-lived token. Repeat step 16 and step 17.

    You will also see **Data Access Expires** with a date about three months away. That is normal. It renews when you use the app or sign in again. If sending ever stops with error 190, repeat steps 12 to 18 to make a fresh token.

### D. Put EZReply on the internet

19. Create a free Vercel account at https://vercel.com if you do not have one. Choose the **Hobby** plan.

20. Click **Deploy with Vercel** in the [README](../README.md), or open this link:

```
https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwaelkinani%2Fezreply&env=META_APP_SECRET,META_VERIFY_TOKEN,META_PAGE_ACCESS_TOKEN,META_PAGE_ID&envDescription=Values%20from%20your%20Meta%20developer%20app.%20See%20docs%2FSETUP.md&project-name=ezreply
```

21. Fill in the four settings, then click **Deploy** and wait until it finishes:

    - `META_APP_SECRET`: from step 9
    - `META_VERIFY_TOKEN`: invent a long random text (about 30 letters and numbers). Write it down. You will paste the same text into Meta later.
    - `META_PAGE_ACCESS_TOKEN`: from step 17. Paste the raw token only. No quotes, no spaces, and no word "Bearer". Copy the real token, not the row of dots that some screens show instead of a hidden value.
    - `META_PAGE_ID`: from step 17

    **What you should see:** a site address like `https://ezreply-yourname.vercel.app`.

22. In your Vercel project, open the **Storage** tab (or the Vercel Marketplace). Choose **Upstash**, then **Upstash for Redis**. Create a free database and connect it to this project (the **Production** environment is the one that matters).

    **What you should see:** Redis listed under **Storage**, and new environment variables added for you.

23. Open **Settings**, then **Environment Variables**. Click **Add New**. Name:

```
EZREPLY_DRY_RUN
```

    Value:

```
1
```

    Save it. While this is `1`, EZReply only writes what it would do, and sends nothing.

24. Make the settings take effect. Open **Deployments**. On the top deployment, click the three dots, then **Redeploy**. Confirm. Changes to settings never apply until you redeploy.

25. In your browser, open this address (replace with your site):

```
https://YOUR-SITE.vercel.app/api/health
```

    **What you should see:** `"ok":true`, an empty `missing` list (`"missing":[]`) and an empty `warnings` list (`"warnings":[]`).

    - If a setting name is listed under `missing`, add it in **Environment Variables**, then **Redeploy** and check again.
    - If `warnings` says a setting "is set but holds no usable characters", the value you pasted was wrong, for example dots instead of the real token. Paste it again. See [Changing a setting later](#changing-a-setting-later).
    - If `warnings` says a setting "had stray characters that were ignored", EZReply already cleaned it and it will work, but paste the raw token next time.

### E. Tell Meta where to send comments

26. In the Meta app dashboard, open **Webhooks**.

27. Choose the object **Page**. Click **Subscribe to this object** (or **Edit subscription**). Fill in:

    - **Callback URL:**

```
https://YOUR-SITE.vercel.app/api/webhook
```

    - **Verify token:** the same text as `META_VERIFY_TOKEN`

    Click **Verify and save**.

    **What you should see:** the subscription is saved, with no error. If Meta says it could not verify, see Troubleshooting at the end of this file.

28. Next to the field `feed`, click **Subscribe**.

29. Choose the object **Instagram**. Use the same **Callback URL** and the same **Verify token**. Click **Verify and save**. Next to the field `comments`, click **Subscribe**.

30. Connect your Page so Meta actually sends events. Open the Graph API Explorer, put your Page token in the **Access Token** box, choose **POST**, and in the path type (use your Page ID):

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

31. Publish the app. In our own live test, real comments did not arrive until the app was published. In the app dashboard, look for the **Publish** item in the left menu (or the **App mode** switch at the top) and switch the app to **Live**.

    Meta will ask for web addresses first. EZReply already has simple pages for them, so open **App settings**, then **Basic**, and fill in:

    - **Privacy Policy URL:** `https://YOUR-SITE.vercel.app/privacy`
    - **Terms of Service URL:** `https://YOUR-SITE.vercel.app/terms`
    - **User data deletion:** `https://YOUR-SITE.vercel.app/data-deletion`

    Before you do that, put your own email on those pages. See [Your privacy, terms and data deletion pages](#your-privacy-terms-and-data-deletion-pages).

    **What you should see:** the app shows as **Live**.

### F. Test with a real comment, then turn it on

32. From your test account (not your business account), comment `EZReply` or `EZStack` on a recent public post or reel of your connected Instagram account. Upper or lower case both work. The comment must contain the keyword.

33. In Vercel, open your project, then **Logs**. Filter for `/api/webhook`. See [How to read your logs](#how-to-read-your-logs) below.

    **What you should see** within a few seconds:

```
"outcome":"dry_run"
```

    and `"ruleId":"ezreply"` or `"ruleId":"ezstack"`, matching the word they commented. That means the comment arrived, and EZReply would have sent the matching link.

34. Do the same on a Facebook Page post. In the logs you should see `"platform":"facebook"`.

35. Turn on real sending. In Vercel **Environment Variables**, change `EZREPLY_DRY_RUN` to `0` (or delete it). Then **Redeploy** (step 24).

36. Comment `EZReply` or `EZStack` again from the test account (a new comment).

    **What you should see:**

    - A private message with the matching button (**Get EZReply** or **Get EZStack**), in that account's inbox, or in **Message Requests** if it does not follow you.
    - A short public reply under the comment, like "Sent. Please check your messages."
    - In **Logs**: `"outcome":"sent"`.

    A message that arrives because you sent one by hand with a tool is not EZReply working. Only a message that follows a new comment, with a `sent` line in the logs, proves that EZReply works.

37. Comment once more (a new comment). A new comment gets a new message. The same comment is never answered twice. A bare `EZ` does not trigger either rule.

You can also test without waiting for a real comment. After cloning the project, with `EZREPLY_DRY_RUN=1` still on the site, run:

```
npm run test-send -- --url https://YOUR-SITE.vercel.app/api/webhook --text "EZReply"
```

This needs `META_APP_SECRET` in your local `.env.local` file.

## Changing a setting later

Do this any time you need to change a token or any other setting, for example after making a fresh Page token.

1. Open your project in Vercel, then **Settings**, then **Environment Variables**.
2. Find the setting (for example `META_PAGE_ACCESS_TOKEN`). Click the three dots at the end of its row, then **Edit**.
3. Paste the new value as plain text. No quotes, no spaces, no "Bearer". Click **Save**.
4. Open **Deployments**. On the top deployment, click the three dots, then **Redeploy**, and confirm.
5. Wait until it says **Ready**, then open `https://YOUR-SITE.vercel.app/api/health`. You want `"ok":true`, `"missing":[]` and `"warnings":[]`.

The new value is not used until step 4 is done.

## How to read your logs

1. In Vercel, open your project, then **Logs**.
2. Filter for `/api/webhook`.
3. Each comment that matters shows one line of plain text with an `"outcome"` word. What the words mean:

| Outcome in the log | What it means |
| --- | --- |
| `sent` | The message went out. Everything works. |
| `dry_run` | Test mode. Nothing was sent because `EZREPLY_DRY_RUN` is not `0`. |
| `duplicate` | That comment was already handled, so nothing new was sent. Normal. |
| `own_comment` | The comment came from your own account. This also happens right after a public reply, because EZReply's own reply comes back as a comment. EZReply skips it. Normal. |
| `retry` | A temporary problem. Meta sends the comment again a little later. |
| `failed` | Sending did not work. Look at `code`, `subcode`, `httpStatus` and `errName` in the same line, and use the table in Troubleshooting. |

If you see a line for `/api/webhook` but no EZReply line after it, the comment did not contain a keyword. EZReply stays quiet for those on purpose. Check the spelling in `ezreply.config.json`.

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

## Who can get the message before Meta approves your app

A new Meta app starts in a limited mode called Standard Access. Meta's pages say slightly different things:

- If your app only serves an Instagram account you own or manage, Standard Access may be enough, and App Review may not be required.
- The private reply page also lists Advanced Access as a requirement, and says Standard Access apps can only reach people who have a role on the app.
- The webhooks page says apps without Advanced Access may not receive comment notifications.

So nobody can promise in advance what you will see. What to expect:

- Publish the app first (step 31). Then test with an account that is not your business account. If you also have a friend who is willing, test with their account too. A friend with no role in your app is the closest thing to a real visitor.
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

Find the line in your Vercel **Logs** (see [How to read your logs](#how-to-read-your-logs)), then use the table.

| What you see | Likely reason | What to do |
| --- | --- | --- |
| Meta says it could not verify the callback URL | Wrong verify token, site not deployed, or Vercel protection is on | Make sure `META_VERIFY_TOKEN` equals what you typed in Meta, then **Redeploy**. Open the callback URL in a browser (you should see Forbidden, not an error page). In Vercel, **Settings**, **Deployment Protection**, make sure your production site is public. |
| Nothing in the logs when someone comments | No webhook subscription, Page not connected, the app is not Live yet, the account is private, or the Instagram account is not linked to the Page | Redo steps 26 to 31. Check the account is public and linked to your Page. Try a new comment. |
| A `/api/webhook` line but no EZReply line after it | The comment did not contain a keyword (EZReply stays quiet for those) | Check the keyword spelling in `ezreply.config.json`. Upper or lower case both work. |
| Log says `bad_signature` | `META_APP_SECRET` is wrong. For Instagram, Meta may use a separate Instagram app secret | Copy the secret again. If it still fails, add the Instagram app secret as `INSTAGRAM_APP_SECRET`. |
| Log shows `dry_run` and no message | Dry run is on | Step 35. |
| Log shows `duplicate` | That comment was already handled | Normal. Comment again with a new comment. |
| Log shows `own_comment` | The comment came from your own account, or it is EZReply's own public reply coming back | Normal. EZReply skips these. To test, comment from a different account. |
| `failed` with `code` 190 and `subcode` 463 | The token expired. You used a short-lived token | Do the **Extend Access Token** step. Redo steps 14 to 18, then [change the setting](#changing-a-setting-later). |
| `failed` with `code` 190 (other) | The token is wrong, was revoked, or the password was changed | Redo steps 12 to 18. |
| `failed` with `code` 100 and `subcode` 2018019 | Wrong kind of token. You pasted a user token instead of the Page token | In step 17, copy the `access_token` inside your Page's block of the `me/accounts` result, not the token at the top. |
| `failed` with `code` 200 or 10 | Missing permission, or **Allow access to messages** is off | Redo step 4. Check the permission list in step 14 and the Use cases in step 10. Then make a new token. |
| `failed` with `code` 100 (other) | A value is invalid, often a wrong `META_PAGE_ID`, or a comment older than 7 days | Check the Page ID. Try with a fresh comment. |
| `failed` with `code` 3 | The app lacks the capability for this call | Likely needs Advanced Access. See the section above. |
| `retry` or `deferred_rate_limit` | Meta is busy, or you hit the hourly cap | Nothing. Meta tries again later. |
| `retry` or `failed` with `httpStatus` 0 and an `errName` such as `TypeError` or `TimeoutError` | The request to Meta never completed. A token with hidden characters, quotes or spaces can cause `TypeError`. The log line shows only short labels, never message text | Paste the Page token again as plain text (see Paste problems below), then **Redeploy**. Open `/api/health`. If it lists a `warnings` entry for a setting, that value had stray characters. |
| Health page says a setting "holds no usable characters" | The value is not a real token. Often the row of dots a screen shows in place of a hidden value was copied | Copy the real token again. See Paste problems below. |
| Message arrives but no button | Meta rejected the button card, so EZReply sent the link as plain text | Fine. Or set `"linkStyle": "text"` in the rule. |
| Message arrives but no public reply | Public replies are off for that rule, or Meta refused the reply (for example the permission `pages_manage_engagement` is missing) | Check `publicReplies` in the rule. Check the permission list in step 14. |
| Health page says Redis is missing | Upstash is not connected, or you did not redeploy | Steps 22 and 24. |
| Watchpack errors on Windows | The folder is at `C:\` | Move the project to Documents and try again. |

### Paste problems

Most "it does not work" cases come from how a token was pasted.

1. Paste the raw token only. No quotes, no spaces, no new lines, and no word "Bearer". EZReply cleans these off for you and shows a warning in `/api/health`, but a clean paste is best.
2. Never copy the row of dots that some screens show in place of a hidden value. That copies the dots, not the token. Go back to the Graph API Explorer or your password manager and copy the real token. A real Page token is a very long string of letters and numbers, usually starting with `EAA`.
3. After pasting, always click **Save**, then **Redeploy**. The old value stays in use until you redeploy.
4. Check `/api/health`. You want `"ok":true`, `"missing":[]` and `"warnings":[]`.

Meta error codes: https://developers.facebook.com/docs/graph-api/guides/error-handling/
