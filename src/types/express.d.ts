// types/express.d.ts

declare global {
  namespace Express {
    interface User {
      id: string;
      username: string;
      role: "USER" | "ADMIN";
      // NO password field — safer
    }
  }
}

export {};
