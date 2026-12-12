import { httpServerHandler } from 'cloudflare:node';
import { createServer } from 'node:http';
import { loadConfig } from '../src/config/env.js';
import { createServices } from '../src/services.js';
import { createApp } from '../apps/api/app.js';

let server: ReturnType<typeof createServer> | undefined;
function getServer() {
  if (server) return server;
  const config = loadConfig(process.env);
  const svc = createServices(config);
  const handler = createApp(svc);
  server = createServer((req, res) => {
    handler(req, res).catch(() => {
      if (!res.headersSent) res.writeHead(500, { 'content-type': 'application/json' });
      res.end('{"status":"error","error":{"code":"INTERNAL_ERROR"}}');
    });
  });
  server.listen(8080);
  return server;
}
let h: any;
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    if (!h) { h = httpServerHandler(getServer()); }
    return h.fetch(request, env, ctx);
  },
};
