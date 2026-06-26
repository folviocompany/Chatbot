import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import sql from './db';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Senha', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const rows = await sql`
          SELECT id, owner_email, password_hash, name, plan
          FROM businesses
          WHERE owner_email = ${credentials.email}
        `;

        const business = rows[0];
        if (!business) return null;

        const valid = bcrypt.compareSync(credentials.password, business.password_hash as string);
        if (!valid) return null;

        return {
          id: String(business.id),
          email: business.owner_email as string,
          name: business.name as string,
          plan: business.plan as string,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.businessId = user.id;
        token.plan = user.plan;
      }
      return token;
    },
    session({ session, token }) {
      session.businessId = token.businessId;
      session.plan = token.plan;
      return session;
    },
  },
  pages: { signIn: '/login' },
  secret: process.env.NEXTAUTH_SECRET,
};
