// Cloudflare Worker entry point scaffold for deploying OneSpot Tools alongside wrangler.jsonc.
// In AI Studio preview, the Express backend in server.ts serves all /api/* routes.

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return new Response(
        JSON.stringify({
          error: 'worker_scaffold',
          message: 'Configure Supabase and Gemini bindings to handle API routes on Cloudflare Workers.',
        }),
        { status: 501, headers: { 'content-type': 'application/json' } }
      );
    }
    return env.ASSETS.fetch(request);
  },
};
