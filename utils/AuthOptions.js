import { PrismaAdapter } from "@next-auth/prisma-adapter";
import bcrypt from "bcrypt";
import CredentialProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { recordActivity } from "@/lib/activity";
import { Prisma } from "@/lib/db";
import { deliver } from "@/lib/mail";
import { rateLimit } from "@/lib/rate-limit";
import { siteConfig } from "@/config/site";

export const hasGoogle = Boolean(process.env.CLIENT_ID && process.env.CLIENT_SECRET);

const google = hasGoogle
  ? [GoogleProvider({ clientId: process.env.CLIENT_ID, clientSecret: process.env.CLIENT_SECRET })]
  : [];

export const AuthOptions = {
  adapter: PrismaAdapter(Prisma),
  providers: [
    ...google,
    CredentialProvider({
      id: "credentials",
      name: "Credentials",
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        if (!email || !credentials.password) throw new Error("Enter your email and password");
        rateLimit(`sign-in:${email}`, 10, 15 * 60 * 1000);

        const user = await Prisma.user.findUnique({ where: { email } });
        const valid = user?.password && (await bcrypt.compare(credentials.password, user.password));
        // One message for every failure, so accounts cannot be discovered
        if (!valid || user.deactivatedAt) throw new Error("Incorrect email or password");
        return user;
      },
    }),
  ],
  pages: { signIn: "/auth/sign-in", error: "/auth/sign-in" },
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  callbacks: {
    async signIn({ user }) {
      const existing = user.email && (await Prisma.user.findUnique({ where: { email: user.email } }));
      return !existing?.deactivatedAt;
    },
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.version = user.sessionVersion ?? 0;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.uid;
      session.user.version = token.version;
      return session;
    },
  },
  events: {
    // Only runs for accounts the adapter creates, which means Google sign-ups
    async createUser({ user }) {
      await deliver({
        to: user.email,
        type: "registration",
        subject: `Welcome to ${siteConfig.name}`,
        text: `Hello ${user.name ?? ""},\n\nYour account is ready.`,
      });
    },
    async signIn({ user }) {
      await recordActivity(user.id, "sign-in");
    },
  },
};
