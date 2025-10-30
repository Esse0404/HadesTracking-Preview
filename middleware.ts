import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const authCookie = request.cookies.get("hades_auth");
  const isAuthenticated = authCookie?.value === "authenticated";

  // Escludi le API di autenticazione (devono essere pubbliche)
  if (request.nextUrl.pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // Proteggi solo le route che richiedono autenticazione
  const protectedPaths = [
    "/dashboard",
    "/rankings",
    "/mimic-events",
    "/gvg",
    "/monthly-progress",
    "/api",
  ];
  const isProtectedPath = protectedPaths.some((path) =>
    request.nextUrl.pathname.startsWith(path)
  );

  if (isProtectedPath && !isAuthenticated) {
    // Redirect to home for pages, return 401 for API calls
    if (request.nextUrl.pathname.startsWith("/api")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/rankings/:path*",
    "/mimic-events/:path*",
    "/gvg/:path*",
    "/monthly-progress/:path*",
    "/api/members/:path*",
    "/api/progress/:path*",
    "/api/mimic-events/:path*",
    "/api/mimic-event-scores/:path*",
    "/api/upload-avatar/:path*",
    "/api/monthly-progress/:path*",
  ],
};
