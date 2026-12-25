import type { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import {
  checkLoginRateLimit,
  clearLoginAttempts,
  recordFailedLogin,
} from "@/lib/login-rate-limit";

const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
const SESSION_UPDATE_AGE_SECONDS = 15 * 60;
const IDLE_TIMEOUT_SECONDS = 60 * 60;

export const authOptions: AuthOptions = {
  // Keep NextAuth and middleware on the exact same signing secret.
  // The project uses AUTH_SECRET consistently across the stack.
  secret: process.env.AUTH_SECRET,
  debug: process.env.NODE_ENV !== "production",
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
    updateAge: SESSION_UPDATE_AGE_SECONDS,
  },
  pages: {
    signIn: "/admin/login"
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const email = credentials.email.toLowerCase().trim();

        if (await checkLoginRateLimit(email)) {
          throw new Error("TooManyAttempts");
        }

        const user = await prisma.user.findFirst({
          where: { OR: [{ email }, { bloggerProfile: { is: { schoolId: email } } }, { teacherProfile: { is: { staffId: email } } }] },
          include: { bloggerProfile: true, teacherProfile: true },
        });
        if (user?.role === "BLOGGER" && !user.bloggerProfile) return null;
        if (user?.role === "TEACHER" && (!user.teacherProfile || !user.teacherProfile.isActive)) return null;
        if (user?.role === "ADMISSION_OFFICER") return null;
        if (
          user?.role === "BLOGGER" &&
          user.bloggerProfile &&
          credentials.password === user.bloggerProfile.schoolId
        ) {
          await recordFailedLogin(email);
          return null;
        }
        if (!user) {
          await recordFailedLogin(email);
          return null;
        }

        const valid = await verifyPassword(credentials.password, user.passwordHash);
        if (!valid) {
          await recordFailedLogin(email);
          return null;
        }

        await clearLoginAttempts(email);
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      const now = Math.floor(Date.now() / 1000);

      // A successful sign-in creates a fresh idle timer.
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.lastActivity = now;
        return token;
      }

      const lastActivity = token.lastActivity;

      // An idle session is invalidated by removing its identity claims.
      // Do not throw here: NextAuth treats callback exceptions as JWT errors
      // and logs them on every request made with an expired cookie.
      if (
        typeof lastActivity !== "number" ||
        now - lastActivity > IDLE_TIMEOUT_SECONDS
      ) {
        token.id = "";
        token.role = "" as "ADMIN" | "BLOGGER" | "TEACHER";
        token.lastActivity = 0;
        return token;
      }

      if (now - lastActivity >= SESSION_UPDATE_AGE_SECONDS) {
        token.lastActivity = now;
      }
      return token;
    },
    async session({ session, token }) {
      const now = Math.floor(Date.now() / 1000);
      const isExpired =
        !token.id ||
        !token.role ||
        typeof token.lastActivity !== "number" ||
        now - token.lastActivity > IDLE_TIMEOUT_SECONDS;

      if (isExpired) {
        // Keep the session structurally valid but unauthenticated. Existing
        // route guards and API role checks will send the user to sign-in.
        if (session.user) {
          session.user.id = "";
          session.user.role = "" as "ADMIN" | "BLOGGER" | "TEACHER";
        }
        return session;
      }

      if (session.user) {
        session.user.id = token.id;
        session.user.email = token.email as string;
        session.user.name = (token.name as string) ?? "";
        session.user.role = token.role;
      }
      return session;
    }
  }
};
