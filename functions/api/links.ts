import { handle } from '../../worker/index';

// Keep link creation on an explicit Pages Function route instead of relying
// only on the optional catch-all route. This ensures POST /api/links is routed
// consistently on Cloudflare Pages deployments.
export const onRequest = ({ request, env }: { request: Request; env: any }) =>
  handle(request, env);
