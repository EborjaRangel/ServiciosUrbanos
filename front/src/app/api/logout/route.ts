import { NextResponse } from "next/server";

import { sessionCookieSecure } from "@/lib/sessionCookieSecure";

const COOKIE_SESSION = "session";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_SESSION, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
    sameSite: "lax",
    secure: sessionCookieSecure(),
  });
  return res;
}
