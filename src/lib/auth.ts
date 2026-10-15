import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { isAdminEmail } from "@/lib/admin";

/** `next dev` only: sign in as the first ADMIN_EMAILS address without Google. Never present in a production build. */
export const devLoginEnabled = process.env.NODE_ENV === "development";
const devAdminEmail = () => (process.env.ADMIN_EMAILS || "").split(",")[0]?.trim();

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    ...(devLoginEnabled
      ? [CredentialsProvider({
          id: "dev-admin",
          name: "Dev admin",
          credentials: {},
          authorize: () => {
            const email = devAdminEmail();
            return email ? { id: "dev-admin", name: "Dev admin", email } : null;
          },
        })]
      : []),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    // Lets client UI (the nav) show admin links; every admin route still checks the email server-side.
    session: ({ session }) => {
      if (session.user) session.user.isAdmin = isAdminEmail(session.user.email);
      return session;
    },
  },
};
