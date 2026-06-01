import NextAuth, { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        login: { label: "Логин", type: "text" },
        password: { label: "Пароль", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials) return null;

        if (credentials.login === "Admin26" && credentials.password === "Demo20") {
          return {
            id: "admin",
            login: "Admin26",
            email: "admin@example.com",
            isAdmin: true,
          };
        }

        const user = await prisma.user.findUnique({ where: { login: credentials.login } });
        if (!user || user.password !== credentials.password) return null;

        return {
          id: user.id.toString(),
          login: user.login,
          email: user.email,
          isAdmin: false,
        };
      },
    }),
  ],
 callbacks: {
  async jwt({ token, user }) {
    if (user) {
      const u = user as unknown as { id: string; login: string; isAdmin?: boolean };
      token.id = u.id;
      token.login = u.login;
      token.isAdmin = u.isAdmin || false;
    }
    return token;
  },
  async session({ session, token }) {
    if (session.user) {
      const t = token as unknown as { id: string; login: string; isAdmin?: boolean };

      session.user.id = t.id;
      session.user.login = t.login;
      session.user.isAdmin = t.isAdmin || false;
    }
    return session;
  },
},
  pages: { signIn: "/login" },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };