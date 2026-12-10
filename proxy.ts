import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Static demo build: every route opens instantly. There is no session cookie
// to check and no redirect to the login screen — the dashboard is direct.
export function proxy(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static files, images, etc.
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
