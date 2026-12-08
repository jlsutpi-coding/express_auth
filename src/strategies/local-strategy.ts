import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { prisma } from "../lib/prisma";
import { comparePassword } from "../utils/helpers";
import { normalizeIdentifier } from "../utils/normalize";

export default passport.use(
  new LocalStrategy(
    {
      usernameField: "identifier",
      passwordField: "password",
    },

    async (identifier, password, done) => {
      try {
        const normalizedIdentifier = normalizeIdentifier(identifier);
        const user = await prisma.user.findFirst({
          where: {
            OR: [
              { username: normalizedIdentifier },
              { email: normalizedIdentifier },
            ],
          },
        });

        if (
          !user ||
          !user.passwordHash ||
          !(await comparePassword(password, user.passwordHash))
        ) {
          return done(null, false, {
            message: "Invalid credentials.",
          });
        }

        const { passwordHash, ...safeUser } = user;
        return done(null, safeUser);
      } catch (err) {
        return done(err);
      }
    },
  ),
);
