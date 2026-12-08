import passport from "passport";
import { prisma } from "../lib/prisma";
import "../strategies/discord-strategy";
import "../strategies/local-strategy";

passport.serializeUser((user, done) => {
  const u = user as Express.User;
  done(null, u.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: id as string },
      omit: { passwordHash: true },
    });
    if (!user) {
      return done(null, false);
    }

    done(null, user);
  } catch (err) {
    done(err);
  }
});
