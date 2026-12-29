import { NextResponse, type NextRequest } from "next/server";

// Saves a wasted page load by looking for the cookie; the pages themselves verify the token.
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has("taskmastertoken");
  if (request.nextUrl.pathname === "/") {
    if (hasSession) return NextResponse.redirect(new URL("/tasks", request.url));
  } else if (!hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = { matcher: ["/", "/tasks", "/account"] };
