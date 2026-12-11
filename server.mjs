import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { Desk2App, verifyWebhook } from '@desk2app/sdk';

const app = new Hono();
const d2a = new Desk2App(); // reads DESK2APP_API_KEY

// Replace with your own auth middleware. desk2app only needs a stable user id.
app.use(async (c, next) => { c.set('user', { id: 'demo-user', name: 'Demo user' }); await next(); });

app.post('/desk2app/pair', async (c) => {
  const user = c.get('user');
  const link = await d2a.pairing.create({ userId: user.id, displayName: user.name });
  return c.json(link); // { url, code, expiresAt }
});

app.post('/orders', async (c) => {
  const order = await c.req.json(); // save it in your database first
  await d2a.notifications.send({
    userId: order.ownerId,
    title: `New order #${order.id}`,
    body: `€${order.total} from ${order.customer}`,
    deepLink: `/orders/${order.id}`,
    dedupeKey: `order-${order.id}`,
  });
  return c.json({ ok: true });
});

app.post('/quotes/:id/send', async (c) => {
  const id = c.req.param('id');
  const approval = await d2a.approvals.request({
    userId: c.get('user').id,
    title: `Send quote ${id}?`,
    body: '€1,250 excl. VAT to Acme BV',
    deepLink: `/quotes/${id}`,
  });
  return c.json({ approvalId: approval.id }); // save it with the quote
});

app.post('/desk2app/webhook', async (c) => {
  const raw = await c.req.text(); // the raw body, not c.req.json()
  try {
    const event = await verifyWebhook(raw, c.req.header('desk2app-signature'), process.env.DESK2APP_WEBHOOK_SECRET);
    if (event.type === 'approval.decided' && event.data.decision === 'approve') {
      console.log('approved', event.data.approvalId); // send the quote
    }
    return c.text('ok');
  } catch {
    return c.text('Invalid signature', 400);
  }
});

serve({ fetch: app.fetch, port: Number(process.env.PORT) || 3000 });
