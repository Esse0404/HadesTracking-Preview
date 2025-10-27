import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const authCookie = request.cookies.get("hades_auth");
  const isAuthenticated = authCookie?.value === "authenticated";

  // Proteggi solo le route che richiedono autenticazione
  const protectedPaths = ["/dashboard", "/rankings", "/mimic-events"];
  const isProtectedPath = protectedPaths.some((path) =>
    request.nextUrl.pathname.startsWith(path)
  );

  if (isProtectedPath && !isAuthenticated) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/rankings/:path*", "/mimic-events/:path*"],
};
