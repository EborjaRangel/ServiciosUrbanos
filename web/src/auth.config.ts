import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  trustHost: true,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const url = request.nextUrl;
      const path = url.pathname;
      const loggedIn = !!auth?.user;

      if (path.startsWith("/dashboard") && !loggedIn) {
        return false;
      }

      if ((path === "/login" || path === "/registro") && loggedIn) {
        return Response.redirect(new URL("/dashboard", url));
      }

      return true;
    },
  },
};
