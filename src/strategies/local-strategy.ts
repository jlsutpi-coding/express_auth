import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { prisma } from "../lib/prisma";
import { comparePassword } from "../util/helpers";

passport.serializeUser((user, done) => {
  const u = user as Express.User;
  done(null, u.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: id as string },
    });
    if (!user) {
      return done(new Error("User not found"));
    }

    const safeUser: Express.User = {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
    };

    done(null, safeUser);
  } catch (err) {
    done(err);
  }
});

export default passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const user = await prisma.user.findFirst({
        where: { username },
      });
      if (!user) {
        return done(null, false, { message: "Invalid username or password." });
      }
      if (!user.password || !(await comparePassword(password, user.password))) {
        return done(null, false, { message: "Invalid username or password." });
      }

      const safeUser: Express.User = {
        role: user.role,
        id: user.id,
        username: user.username,
        displayName: user.displayName,
      };
      return done(null, safeUser);
    } catch (err) {
      return done(err);
    }
  }),
);
