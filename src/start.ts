import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from '@tanstack/react-start';
import { resolveCanonicalRedirect } from '@/lib/redirects';

const canonicalRedirectMiddleware = createMiddleware().server(
  async ({ next, request }) => {
    const requestUrl = new URL(request.url);
    const redirectLocation = resolveCanonicalRedirect(
      requestUrl,
      request.headers.get('x-forwarded-proto')
    );

    if (redirectLocation) {
      return Response.redirect(redirectLocation, 301);
    }

    const result = await next();
    if (requestUrl.hostname.endsWith('.workers.dev')) {
      const headers = new Headers(result.response.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(result.response.body, {
        status: result.response.status,
        statusText: result.response.statusText,
        headers,
      });
    }
    return result;
  }
);

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
});

export const startInstance = createStart(() => ({
  requestMiddleware: [canonicalRedirectMiddleware, csrfMiddleware],
}));
