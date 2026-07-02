import type { NextAuthConfig } from 'next-auth';

/**
 * Edge-safe subset of the auth config (no Credentials provider — it pulls in
 * bcrypt/Prisma, which are Node-only APIs the Edge runtime middleware can't use).
 * The full config with providers lives in auth.ts and is only imported by
 * route handlers / server components, which run in the Node runtime.
 */
export const authConfig = {
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.sub = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
} satisfies NextAuthConfig;
