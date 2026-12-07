import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { prisma } from "../lib/prisma";
import { comparePassword } from "../utils/helpers";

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
      email: user.email,
      role: user.role,
    };

    done(null, safeUser);
  } catch (err) {
    done(err);
  }
});

export default passport.use(
  new LocalStrategy(
    {
      usernameField: "identifier",
      passwordField: "password",
    },

    async (identifier, password, done) => {
      try {
        const user = await prisma.user.findFirst({
          where: {
            OR: [{ username: identifier }, { email: identifier }],
          },
        });
        if (!user) {
          return done(null, false, {
            message: "Invalid username or password.",
          });
        }
        if (
          !user.passwordHash ||
          !(await comparePassword(password, user.passwordHash))
        ) {
          return done(null, false, {
            message: "Invalid username or password.",
          });
        }

        const safeUser: Express.User = {
          role: user.role,
          id: user.id,
          email: user.email,
          username: user.username,
        };
        return done(null, safeUser);
      } catch (err) {
        return done(err);
      }
    },
  ),
);
