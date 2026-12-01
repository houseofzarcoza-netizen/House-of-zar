// Entry point for Cloudflare Workers. Serves the website from /public and routes /api/* to the handlers in functions/api.
import * as health from './functions/api/health.js';
import * as products from './functions/api/products.js';
import * as cjSearch from './functions/api/cj-search.js';
import * as cjImport from './functions/api/cj-import.js';
import * as checkout from './functions/api/checkout.js';
import * as stripeWebhook from './functions/api/stripe-webhook.js';
import * as orders from './functions/api/orders.js';
import * as adminProducts from './functions/api/admin-products.js';

const routes = {
  '/api/health': health, '/api/products': products, '/api/cj-search': cjSearch, '/api/cj-import': cjImport,
  '/api/checkout': checkout, '/api/stripe-webhook': stripeWebhook, '/api/orders': orders, '/api/admin-products': adminProducts,
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      const mod = routes[url.pathname.replace(/\/$/, '')];
      const handler = mod && mod['onRequest' + request.method[0] + request.method.slice(1).toLowerCase()];
      if (!handler) return Response.json({ error: 'Not found.' }, { status: mod ? 405 : 404 });
      return handler({ request, env, ctx });
    }
    return env.ASSETS.fetch(request);
  },
};
