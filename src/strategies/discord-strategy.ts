import passport from "passport";
import { Strategy as DiscordStrategy } from "passport-discord";
import { prisma } from "../lib/prisma";
import { env } from "../config/env";
import { safeUserSelect } from "../types/user.select";

export default passport.use(
  new DiscordStrategy(
    {
      clientID: env.DISCORD_CLIENT_ID,
      clientSecret: env.DISCORD_CLIENT_SECRET,
      callbackURL: env.DISCORD_CALLBACK_URL,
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
        const email = profile.email !== undefined ? profile.email : null;

        // 2. If email exists, link Discord identity to existing user
        if (email) {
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
        }

        // 3. Otherwise create a new user + identity
        const newUser = await prisma.user.create({
          data: {
            username: profile.username,
            displayName: profile.global_name ?? profile.username,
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
