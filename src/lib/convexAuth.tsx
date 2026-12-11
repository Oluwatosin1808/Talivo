import { setupConvexAuthNextjs } from "@convex-dev/auth/ssr/nextjs";

import { api } from "../../convex/_generated/api";

/**
 * Next.js-specific pieces: the proxy (up-front refresh + redirects), the
 * Server Component access-token reader, and the provider that hydrates the
 * client with the httpOnly session cookie.
 */
export const {
  convexAuthNextjsProxy,
  nextjsProxyRedirect,
  convexAuthNextjsAccessToken,
  isAuthenticatedNextjs,
  ConvexAuthNextjsServerProvider,
} = setupConvexAuthNextjs({
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
  refreshSession: api.auth.refreshSession,
  isAuthenticated: api.auth.isAuthenticated,
});
