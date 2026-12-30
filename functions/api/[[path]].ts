import { handle } from '../../worker/index';
export const onRequest = ({ request, env }: { request: Request; env: any }) => handle(request, env);
