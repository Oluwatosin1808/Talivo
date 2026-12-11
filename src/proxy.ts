import {
  convexAuthNextjsProxy,
  nextjsProxyRedirect,
} from "@/lib/convexAuth";

const AUTH_PAGES = ["/login", "/signup", "/forgot-password"];

function isProtected(pathname: string) {
  return (
    pathname === "/app" ||
    pathname.startsWith("/app/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  );
}

/**
 * Refresh the session before page requests and keep signed-out people out of
 * the app. The `/auth` handlers are excluded from the matcher because they set
 * their own cookies.
 */
export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const pathname = request.nextUrl.pathname;

  if (isProtected(pathname)) {
    if (!(await isAuthenticated())) {
      const next = `${pathname}${request.nextUrl.search}`;
      return nextjsProxyRedirect(
        request,
        `/login?next=${encodeURIComponent(next)}`,
      );
    }
    return;
  }

  if (AUTH_PAGES.includes(pathname) && (await isAuthenticated())) {
    return nextjsProxyRedirect(request, "/app");
  }

  return;
});

export const config = {
  matcher: [
    "/((?!auth(?:/|$)|_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico)$).*)",
  ],
};
