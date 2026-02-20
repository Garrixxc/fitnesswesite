// src/auth.ts
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
// If you keep magic-link email later, re-enable it:
// import Email from "next-auth/providers/nodemailer";

import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    // Email({
    //   server: {
    //     host: process.env.EMAIL_SERVER_HOST!,
    //     port: Number(process.env.EMAIL_SERVER_PORT!),
    //     auth: {
    //       user: process.env.EMAIL_SERVER_USER!,
    //       pass: process.env.EMAIL_SERVER_PASSWORD!,
    //     },
    //   },
    //   from: process.env.EMAIL_FROM!,
    // }),
  ],

  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,

  callbacks: {
    /**
     * Put our Prisma user id into the token (token.uid)
     * and keep name/image up to date.
     */
    async jwt({ token, trigger, session }) {
      // On first sign in or whenever we have an email, ensure user exists in our DB.
      if (token?.email) {
        const email = token.email.toLowerCase();
        // Check if this is the admin email - use trim() for safety
        const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
        const isAdminEmail = adminEmail && email === adminEmail;

        // Upsert user in our Prisma schema
        const dbUser = await prisma.user.upsert({
          where: { email },
          update: {
            // allow profile refresh to flow into our DB
            name:
              (trigger === "update" ? session?.user?.name : token.name) ??
              undefined,
            image:
              (trigger === "update" ? session?.user?.image : token.picture) ??
              undefined,
            // If they are admin by email but not in DB, upgrade them
            role: isAdminEmail ? "ADMIN" : undefined,
          },
          create: {
            email,
            name: token.name ?? "",
            image: token.picture ?? null,
            role: isAdminEmail ? "ADMIN" : "USER",
          },
        });

        // Stash our Prisma user id and role on the token.
        (token as any).uid = dbUser.id;
        (token as any).role = dbUser.role;
        (token as any).isActive = dbUser.isActive;
        (token as any).phoneVerified = dbUser.phoneVerified;
        token.name = dbUser.name ?? token.name;
        token.picture = dbUser.image ?? token.picture;
      }

      // If the session was explicitly updated from the client,
      // mirror those fields to the token
      if (trigger === "update" && session?.user) {
        token.name = session.user.name ?? token.name;
        token.picture = (session.user as any).image ?? token.picture;
      }

      return token;
    },

    /**
     * Expose our Prisma id on the session as session.user.id
     */
    async session({ session, token }) {
      session.user = session.user || ({} as any);

      (session.user as any).id = (token as any).uid ?? token.sub ?? null;

      const role = (token as any).role;
      const userEmail = token.email?.toLowerCase().trim();
      const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();

      // Robust admin check: role-based OR email-based fallback
      const isAdmin =
        role === "ADMIN" || (userEmail && userEmail === adminEmail);
      const isOrganizer = role === "ORGANIZER" || isAdmin;

      (session.user as any).role = isAdmin
        ? "ADMIN"
        : isOrganizer
          ? "ORGANIZER"
          : "USER";
      (session.user as any).phoneVerified = (token as any).phoneVerified ?? false;
      session.user.name = token.name ?? session.user.name ?? null;
      (session.user as any).image =
        (token as any).picture ?? (session.user as any).image ?? null;

      return session;
    },
  },

  pages: {
    signIn: "/signin",
  },
});
