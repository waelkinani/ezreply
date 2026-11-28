# EZReply setup guide

Follow the parts in order. Each step is small. Set aside about 45 minutes.

A note before you start: Meta changes the names and positions of its buttons often. If a menu is not exactly where this guide says, use the search box in the Meta dashboard or Instagram settings and look for the same words. The ideas stay the same.

Words you will see:

- Page: your business page on Facebook.
- Token: a long password that lets EZReply act for your Page. Keep it secret.
- Webhook: how Meta tells your site "someone commented".

Never paste a token, secret or password into a chat, a post or a screenshot.

## Part 1. Get your Instagram ready

1. Open Instagram on your phone. Your account must be a Business or Creator account. If it is personal, go to Settings and look for "Account type and tools", then switch to a professional account.
2. Link the account to a Facebook Page that you manage. In Instagram, edit your profile and look for "Page" under public business information, or in Facebook open your Page settings and look for "Linked accounts". If you do not have a Page, create a free one first.
3. Allow access to messages. In Instagram settings, open "Messages and story replies", then "Message controls", and turn on "Allow access to messages" for connected tools. If you cannot find it, search the settings for "connected tools". If this is off, sending fails with Meta error 200.

## Part 2. Create the Meta developer app

4. Open https://developers.facebook.com and log in with the Facebook account that manages your Page. If asked, register as a developer (free).
5. Click "My Apps", then "Create App". Give it a name like "EZReply for My Shop" and your email.
6. When asked for the use case or type, choose the option about managing messaging and content on Instagram, and choose the type Business if you are asked for a type. The screens differ between accounts. Choose what is closest.
7. In the app dashboard, add these products (they may already be added by your use case): Messenger, Instagram, Webhooks.
8. Get your App Secret: open App settings, then Basic, and next to "App Secret" click Show. Keep this window open. This is the value for `META_APP_SECRET`.
9. Add a second account for testing. Open App roles, then Roles, and add a person as Tester (Instagram Tester for Instagram). Use a second Instagram account that you own or a friend who agrees. That person must accept the invite (in the Instagram app, under Apps and websites, then Tester invites, or in Facebook notifications). Your own main account already has a role on the app, but comments from your own account are ignored on purpose, so you need this second account to test.

## Part 3. Get your Page access token and Page ID

You need a long-lived Page access token. One that does not expire quickly means EZReply keeps working without you.

10. Open the Graph API Explorer: https://developers.facebook.com/tools/explorer/
11. At the top right choose your app. Under "User or Page", choose "User Token". Add these permissions, then click "Generate Access Token" and approve the screens, choosing your Page and your Instagram account:
    - pages_show_list
    - pages_read_engagement
    - pages_manage_metadata
    - pages_manage_engagement
    - pages_messaging
    - instagram_basic
    - instagram_manage_comments
12. Make the token long-lived. Copy the token, open https://developers.facebook.com/tools/debug/accesstoken/ , paste it, click "Debug", then click "Extend Access Token" at the bottom. Copy the new long token.
13. Go back to the Graph API Explorer and paste the long token into the "Access Token" box. In the request line type `me/accounts` and click Submit. In the answer find your Page. You will see `id` (your Page ID) and `access_token` (your Page access token).
14. Write down two things in a safe place such as a password manager:
    - The Page `id` is your `META_PAGE_ID`.
    - The Page `access_token` is your `META_PAGE_ACCESS_TOKEN`.
15. Check it: paste the Page token into the Access Token Debugger again. It should say "Expires: Never" (a Page token made from a long-lived user token does not expire, unless you change your Facebook password or remove the app). If it shows a date, repeat step 12.

Another option for businesses with a Meta Business portfolio is a System User token made in Business Settings. It is steadier for long term use. The steps are longer, so this guide uses the Explorer method.

## Part 4. Put EZReply on the internet (Vercel)

16. Make a free Vercel account at https://vercel.com if you do not have one (choose the Hobby plan, which is free for personal projects).
17. Click the "Deploy with Vercel" button in the [README](../README.md). Vercel copies EZReply into your GitHub account and asks for four settings:
    - META_APP_SECRET: the App Secret from step 8
    - META_VERIFY_TOKEN: invent a long random text, for example 30 random letters and numbers. Write it down. You will paste the same text into Meta in Part 5.
    - META_PAGE_ACCESS_TOKEN: from step 14
    - META_PAGE_ID: from step 14
18. Click Deploy and wait for it to finish. Vercel gives you an address like `https://ezreply-yourname.vercel.app`. This is your site.
19. Add the database. In your Vercel project, open the Storage tab (or go to the Vercel Marketplace), choose Upstash, then "Upstash for Redis", create a free database, and connect it to your project. Vercel adds the database settings for you.
20. Add a test switch. In your project, open Settings, then Environment Variables, and add `EZREPLY_DRY_RUN` with the value `1`. While this is `1`, EZReply only writes what it would do and sends nothing.
21. Redeploy so the new settings take effect. Open Deployments, click the three dots on the latest one, and choose Redeploy.
22. Open `https://YOUR-SITE.vercel.app/api/health` in your browser. You want to see `"ok":true` and an empty `missing` list. If a setting name is listed, add it in Vercel, redeploy, and check again.
23. Optional but useful: the first rule in the file `ezreply.config.json` has the keywords EZ, link and guide and a placeholder link. Change it to your own link and words (see [RULES.md](RULES.md)).

## Part 5. Tell Meta where to send comment notices

24. In your Meta app dashboard open Webhooks (under Products).
25. Choose the object "Page". Click "Subscribe to this object" (or "Edit subscription"). Fill in:
    - Callback URL: `https://YOUR-SITE.vercel.app/api/webhook`
    - Verify token: the same long text as `META_VERIFY_TOKEN`
    Click "Verify and save". If it says it could not verify, see Troubleshooting below.
26. Next to the field `feed` click Subscribe.
27. Choose the object "Instagram" and do the same: same callback URL and same verify token. Subscribe to the field `comments`.
28. Connect your Page to the app, so Meta really sends events for it. In the Graph API Explorer, switch the token to your Page token (the one from step 14), choose POST, and use `YOUR_PAGE_ID/subscribed_apps` with the field `subscribed_fields` set to `feed`, then click Submit. You should see `"success": true`. Or from a terminal, using a header so the token is not in the address:

```bash
curl -X POST "https://graph.facebook.com/v25.0/YOUR_PAGE_ID/subscribed_apps" \
  -H "Authorization: Bearer YOUR_PAGE_ACCESS_TOKEN" \
  -d "subscribed_fields=feed"
```

Meta's page about Instagram webhooks says the Page connected to the Instagram account must have Page subscriptions enabled. This step does that. Source: https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-instagram/

## Part 6. Test it

29. Use your second account (the tester from step 9). Open a recent post or reel on your connected Instagram account and comment `EZ`. The post must be on the account you connected, and the account must be public.
30. Open Vercel, your project, Logs. Within a few seconds you should see a line like:
    `{"app":"ezreply","event":"comment","platform":"instagram","commentId":"...","ruleId":"get-the-link","outcome":"dry_run"}`
    That means the notice arrived, the keyword matched, and EZReply would have sent a message.
31. Do the same on a Facebook Page post (comment `EZ` from the second account on a post of your Page). Look for `"platform":"facebook"` in the logs.
32. Now turn on real sending. In Vercel change `EZREPLY_DRY_RUN` to `0` (or delete it), then Redeploy.
33. Comment `EZ` again with the second account on a new comment. Check the second account's messages (the Message Requests folder if it does not follow you). You should see your message with the button. Logs will show `"outcome":"sent"`.
34. Comment `EZ` once more on the same post. A new comment gets a new message. The same comment is never answered twice.

If you need to test without waiting for Meta, run this on your own computer after cloning the project: `npm run test-send -- --url https://YOUR-SITE.vercel.app/api/webhook --text "EZ"`. It sends a fake but correctly signed comment. It needs `META_APP_SECRET` in a local `.env.local` file, and the site must be in dry run mode.

## The honest part: who can use it before Meta approves your app

A new Meta app starts in a limited mode called Standard Access. Meta's pages say:

- If your app only serves an Instagram account you own or manage, Standard Access is enough and App Review is not required.
- At the same time, Meta's private reply page lists Advanced Access as a requirement, and says Standard Access apps can only reach people who have a role on the app, and that some features may not work until Advanced Access is granted.
- Meta's webhook page says apps without Advanced Access may not receive comment notifications.

So nobody can promise in advance what you will see. What to expect:

- In Part 6 your second account has a role on the app, so the test should work in limited mode.
- If normal followers comment and nothing arrives, you need App Review for Advanced Access. In the app dashboard, open App Review and request the permissions you use (`instagram_manage_comments`, `pages_messaging`, and Human Agent if asked), and complete the Business Verification, a privacy policy page, and a short screen recording of how the app works. Allow days or weeks. Official page: https://developers.facebook.com/docs/instagram-platform/app-review/
- If you want to run EZReply for other businesses (clients), Meta treats you as a Tech Provider and requires Advanced Access, App Review and Business Verification. That is a bigger project than a one-account setup.

Sources: https://developers.facebook.com/docs/messenger-platform/instagram/features/private-replies and https://developers.facebook.com/documentation/instagram-platform/overview/

## Troubleshooting

| What you see | Likely reason | What to do |
| --- | --- | --- |
| Meta says "could not verify the callback URL" | Wrong verify token, site not deployed, or Vercel protection is on | Make sure `META_VERIFY_TOKEN` equals what you typed in Meta, redeploy, then open the callback URL in a browser (you should see Forbidden, not an error page). In Vercel, Settings, Deployment Protection, make sure your production site is public. |
| Nothing in the logs when someone comments | No webhook subscription, Page not subscribed, account is private, or the commenter has no role on the app in limited mode | Redo steps 26 to 28. Test with the second account. Check the account is public. |
| Log says `bad_signature` | `META_APP_SECRET` is wrong. For Instagram products Meta may use a separate Instagram app secret | Copy the secret again. If it still fails, add the Instagram app secret as `INSTAGRAM_APP_SECRET` (EZReply accepts either). |
| Log shows `dry_run` and no message | Dry run is on | Step 32. |
| Log shows `failed` with `code` 190 | Token expired or wrong | Redo Part 3. |
| `failed` with `code` 200 or 10 | Missing permission, or "Allow access to messages" is off | Redo step 3 and step 11. |
| `failed` with `code` 100 | A value is invalid, often a wrong `META_PAGE_ID` or a comment older than 7 days | Check the Page ID. Try with a fresh comment. |
| `failed` with `code` 3 | The app lacks the capability for this call | Likely needs Advanced Access (see the honest part above). |
| `retry` or `deferred_rate_limit` | Meta is busy or you hit the hourly cap | Nothing. Meta tries again later. |
| Message arrives but no button | Meta rejected the button card and EZReply sent the link as plain text | Fine. Or set `"linkStyle": "text"` in the rule. |
| Health page says Redis missing | Upstash not connected, or not redeployed | Step 19 and 21. |

Meta error codes: https://developers.facebook.com/docs/graph-api/guides/error-handling/

## Switching off

Remove the webhook subscriptions in the Meta dashboard, or delete the Vercel project. To stop only the messages, set `EZREPLY_DRY_RUN` to `1` and redeploy.
