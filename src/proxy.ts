import NextAuth from "next-auth";

const { auth } = NextAuth({
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    authorized({ auth }) {
      return !!auth?.user;
    },
  },
});

export { auth as proxy };

export const config = {
  matcher: ["/dashboard/:path*", "/equipment/:path*", "/bookings/:path*", "/admin/:path*"],
};
