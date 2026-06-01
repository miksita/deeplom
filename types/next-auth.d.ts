import NextAuth, { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;       
      login: string;
      isAdmin: boolean;
    } & DefaultSession["user"];
}
 interface User extends DefaultUser {
    id: string;
    login: string;
    isAdmin?: boolean;
  }

  interface JWT {
    id: string;
    login: string;
    isAdmin?: boolean;
  }
}

interface Request {
    id: number;
    course: string;
    startDate: string;
    payment: string;
    status: string;
    userId?: number;
}

interface Review {
    id: number;
    course: string;
    rating: number;
    text: string;
    userId?: number;
}
