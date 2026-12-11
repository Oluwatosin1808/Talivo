import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupUsernamePassword } from "@convex-dev/auth/methods/username-password/server";

import { components, internal } from "./_generated/api";

/*
 * Convex Auth core. Sessions and token minting live here; the password method
 * adds the account credentials. Accounts are identified by email, so the
 * username stored by `authUsername` is always the person's email address.
 */
const auth = setupConvexAuth({ component: components.auth });

export const { signOut, refreshSession, isAuthenticated } = auth;

export const {
  signUpWithUsernamePassword,
  signInWithUsernamePassword,
  changePassword,
} = setupUsernamePassword(auth, {
  component: components.authPassword,
  usernameComponent: components.authUsername,
}).attachUserCallbacks({
  createUser: internal.users.createUserPassword,
  onSignIn: internal.users.onSignIn,
});
