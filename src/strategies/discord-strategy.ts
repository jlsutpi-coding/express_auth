import passport from "passport";
import { Strategy as DiscordStrategy } from "passport-discord";
import { prisma } from "../lib/prisma";
import { safeUserSelect } from "../types/user.select";
import { CustomError } from "../utils/CustomError";
import { appEnv } from "../configs/env.app";
import { createOAuthUsername } from "../utils/oAuthUsername";
import { normalizeEmail } from "../utils/normalize";

export default passport.use(
  new DiscordStrategy(
    {
      clientID: appEnv.DISCORD_CLIENT_ID,
      clientSecret: appEnv.DISCORD_CLIENT_SECRET,
      callbackURL: appEnv.DISCORD_CALLBACK_URL,
      scope: ["identify", "email", "guilds"],
    } as any,
    async (
      accessToken: string,
      refreshToken: string,
      profile: any,
      done: (err: any, user?: any) => void,
    ) => {
      try {
        // 1. Look for existing identity
        const existingIdentity = await prisma.socialIdentity.findUnique({
          where: {
            provider_providerId: {
              provider: "DISCORD",
              providerId: profile.id,
            },
          },
          include: { user: { select: safeUserSelect } },
        });

        if (existingIdentity) {
          return done(null, existingIdentity.user);
        }
        const email = normalizeEmail(profile.email);
        const isEmailVerified = profile.verified;

        // 2. Link only when email is present and not explicitly unverified
        if (email) {
          if (isEmailVerified !== false) {
            const existingUser = await prisma.user.findUnique({
              where: { email },
              select: safeUserSelect,
            });

            if (existingUser) {
              await prisma.socialIdentity.create({
                data: {
                  provider: "DISCORD",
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
                  "Verify your email with Discord before linking to an existing account",
                  403,
                ),
              );
            }
          }
        }

        // 3. Otherwise create a new user + identity

        const username = createOAuthUsername(
          profile.provider ?? "discord",
          profile,
        );
        const displayName = profile.global_name ?? profile.username ?? username;

        const newUser = await prisma.user.create({
          data: {
            username,
            displayName,
            email,
            identities: {
              create: {
                provider: "DISCORD",
                providerId: profile.id,
              },
            },
          },
          select: safeUserSelect,
        });

        return done(null, newUser);
      } catch (err) {
        return done(err);
      }
    },
  ),
);
