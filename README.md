# desk2app + Hono example

Send iPhone and Android push notifications that open the right page, and ask for Face ID approval, from a Hono app on Node.js.

[desk2app](https://desk2app.com) opens your web app full screen on iPhone and Android and delivers push notifications that deep-link into it. No native app, no APNs certificates, no App Store review for your app.

Full guide: **[Send iPhone push notifications with Hono](https://desk2app.com/docs/send-with-hono)**

**Before you start:** create a free account at [desk2app.com](https://desk2app.com/signup), add your app's https URL as a portal, verify the domain and create a server key. Install desk2app on your phone ([iPhone](https://apps.apple.com/app/desk2app/id6843775882) or [Android](https://play.google.com/store/apps/details?id=com.desk2app.app)).

## Run it

```bash
npm install
cp .env.example .env   # add your key
npm start
```

Then:

```bash
curl -X POST localhost:3000/desk2app/pair
curl -X POST localhost:3000/orders -H 'content-type: application/json' \
  -d '{"id":1042,"ownerId":"demo-user","total":"1,250","customer":"Acme BV"}'
curl -X POST localhost:3000/quotes/Q-2041/send
```

## What's inside

- `server.mjs`: everything in one file. The webhook reads `c.req.text()` because the signature covers the raw body.

| Endpoint | What it does |
|---|---|
| `POST /desk2app/pair` | One-time link and code so the logged-in user can connect their phone |
| `POST /orders` | Sends a push that opens `/orders/<id>` on your domain |
| `POST /quotes/<id>/send` | Asks for approval: Approve or Reject with Face ID on the phone |
| `POST /desk2app/webhook` | Receives the decision and verifies the `desk2app-signature` header |

## Notes

- The API key is a server secret. Never put it in frontend code or commit it.
- `userId` is your own user id. Use the same id for the pairing link and for notifications.
- `deepLink` must be a path on your verified domain.
- Set the webhook URL in your [dashboard](https://desk2app.com/dashboard) under **Approval webhook** and store the secret as `DESK2APP_WEBHOOK_SECRET`. Without a webhook, read the decision with `GET /v1/approvals/<id>`.

## Questions people ask

- [Push notifications without Firebase](https://desk2app.com/answers/push-notifications-without-firebase)
- [Web push not working on iPhone: causes and alternatives](https://desk2app.com/answers/web-push-not-working-iphone)
- [What push notification services cost in 2026](https://desk2app.com/answers/push-notification-service-pricing)

## Links

- Step-by-step guide: https://desk2app.com/docs/send-with-hono
- Other frameworks: [Next.js](https://desk2app.com/docs/send-with-nextjs) · [Express](https://desk2app.com/docs/send-with-express) · [FastAPI](https://desk2app.com/docs/send-with-fastapi) · [Hono](https://desk2app.com/docs/send-with-hono) · [Fastify](https://desk2app.com/docs/send-with-fastify) · [NestJS](https://desk2app.com/docs/send-with-nestjs) · [Cloudflare Workers](https://desk2app.com/docs/send-with-cloudflare-workers) · [Supabase Edge Functions](https://desk2app.com/docs/send-with-supabase-edge-functions)
- [Quickstart](https://desk2app.com/docs/quickstart) · [MCP server](https://desk2app.com/docs/mcp) · [API reference](https://desk2app.com/openapi.json)

MIT licensed. desk2app is made by [DIGEO](https://desk2app.com/about).
