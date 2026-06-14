import { PrismaAdapter } from "@auth/prisma-adapter";
import { type NextAuthOptions } from "next-auth";
import { type Adapter } from "next-auth/adapters";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import { db } from "./db";

const providers: NextAuthOptions["providers"] = [
  CredentialsProvider({
    id: "demo",
    name: "Demo",
    credentials: {},
    async authorize() {
      if (process.env.DEMO_LOGIN_ENABLED === "false") return null;

      const email = process.env.DEMO_USER_EMAIL || "demo@contractiq.dev";
      const org = await db.organization.upsert({
        where: { slug: "contractiq-demo" },
        update: {},
        create: {
          name: "ContractIQ Demo Workspace",
          slug: "contractiq-demo",
          plan: "PROFESSIONAL",
        },
      });

      const user = await db.user.upsert({
        where: { email },
        update: { organizationId: org.id },
        create: {
          email,
          name: "Demo Reviewer",
          organizationId: org.id,
        },
      });

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        organizationId: org.id,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    })
  );
}

if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
  providers.push(
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
      allowDangerousEmailAccountLinking: true,
    })
  );
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db) as Adapter,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers,
  callbacks: {
    async session({ token, session }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.image = token.picture as string;
        session.user.organizationId = token.organizationId as string | undefined;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.organizationId = (user as typeof user & { organizationId?: string }).organizationId;
      }

      if (!token.email) return token;

      const dbUser = await db.user.findUnique({
        where: { email: token.email },
      });

      if (!dbUser) {
        return token;
      }

      if (!dbUser.organizationId) {
        const org = await db.organization.create({
          data: {
            name: dbUser.name ? `${dbUser.name}'s Workspace` : "My Workspace",
            slug: `org-${dbUser.id.slice(0, 8)}`,
          },
        });
        await db.user.update({
          where: { id: dbUser.id },
          data: { organizationId: org.id },
        });
        dbUser.organizationId = org.id;
      }

      return {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        picture: dbUser.image,
        organizationId: dbUser.organizationId,
      };
    },
  },
};
