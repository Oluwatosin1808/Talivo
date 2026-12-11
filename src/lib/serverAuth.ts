import { setupConvexAuthServer } from "@convex-dev/auth/ssr";

import { api } from "../../convex/_generated/api";

/**
 * Framework-agnostic auth handlers, configured once. The sign-in route only
 * forwards the functions listed here, so every function that mints a session
 * must appear in `signIn`.
 */
export const auth = setupConvexAuthServer({
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
  refreshSession: api.auth.refreshSession,
  signOut: api.auth.signOut,
  signIn: [
    api.auth.signUpWithUsernamePassword,
    api.auth.signInWithUsernamePassword,
  ],
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
});
