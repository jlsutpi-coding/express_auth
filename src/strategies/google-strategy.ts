import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { prisma } from "../lib/prisma";
import { safeUserSelect } from "../types/user.select";
import { CustomError } from "../utils/CustomError";
import { normalizeDisplayName, normalizeEmail } from "../utils/normalize";
import { appEnv } from "../configs/env.app";
import { createOAuthUsername } from "../utils/oAuthUsername";

export default passport.use(
  new GoogleStrategy(
    {
      clientID: appEnv.GOOGLE_CLIENT_ID,
      clientSecret: appEnv.GOOGLE_CLIENT_SECRET,
      callbackURL: appEnv.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      // 1. Look for existing identity
      try {
        const existingIdentity = await prisma.socialIdentity.findUnique({
          where: {
            provider_providerId: {
              provider: "GOOGLE",
              providerId: profile.id,
            },
          },
          include: { user: { select: safeUserSelect } },
        });

        if (existingIdentity) {
          return done(null, existingIdentity.user);
        }

        // 2. Read primary email and its verification flag
        const primaryEmail = profile.emails?.[0];
        const email = normalizeEmail(primaryEmail?.value);
        const isEmailVerified = primaryEmail?.verified;

        if (!email) {
          return done(new CustomError("No email returned from Google", 400));
        }

        // 3. Only auto-link to an existing user if the email is verified
        // Using `isEmailVerified !== false` allows `true` and `undefined`,
        // while blocking explicit `false`. Use `isEmailVerified === true` if you want strict true-only.
        if (isEmailVerified !== false) {
          const existingUser = await prisma.user.findUnique({
            where: { email },
            select: safeUserSelect,
          });

          if (existingUser) {
            await prisma.socialIdentity.create({
              data: {
                provider: "GOOGLE",
                providerId: profile.id,
                userId: existingUser.id,
              },
            });

            return done(null, existingUser);
          }
        } else {
          const collidingUser = await prisma.user.findUnique({
            where: { email },
            select: { id: true },
          });

          if (collidingUser) {
            return done(
              new CustomError(
                "Verify your email with Google before linking to an existing account",
                403,
              ),
            );
          }
        }

        // 4. Otherwise create a new user + identity

        const userName = createOAuthUsername(profile.provider, profile);
        const displayName = normalizeDisplayName(profile.displayName, userName);

        const newUser = await prisma.user.create({
          data: {
            username: userName,
            displayName: displayName,
            email,
            identities: {
              create: {
                provider: "GOOGLE",
                providerId: profile.id,
              },
            },
          },
          select: safeUserSelect,
        });
        return done(null, newUser);
      } catch (error) {
        console.error("Error in Google Oauth", error);
        if (error instanceof CustomError) {
          return done(error);
        }
        return done(new CustomError("Internal Server Error", 500));
      }
    },
  ),
);
