import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    businessId: string;
    plan: string;
  }
  interface User {
    plan: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    businessId: string;
    plan: string;
  }
}
