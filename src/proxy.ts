import { auth } from "@/lib/auth";

export default auth;

export const config = {
  // Protect all paths except login, public files, and api/auth
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|login|$).*)"],
};
