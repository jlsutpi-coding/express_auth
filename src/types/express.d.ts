// types/express.d.ts

declare global {
  namespace Express {
    interface User {
      id: string;
      username: string;
      email?: string | null;
      displayName?: string | null;
      role: "USER" | "ADMIN";
      // NO password field — safer
    }
  }
}

export {};
