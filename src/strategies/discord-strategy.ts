// // import passport from "passport";
// // import "dotenv/config";
// // import {
// //   Strategy as DiscordStrategy,
// //   type StrategyOptions,
// // } from "passport-discord";
// // import { prisma } from "../lib/prisma";
// // import type { User } from "../../generated/prisma";
// // import { env } from "../config/env";

// // passport.serializeUser((user, done) => {
// //   const u = user as User;
// //   done(null, u.id);
// // });

// // passport.deserializeUser(async (id, done) => {
// //   try {
// //     const user = await prisma.user.findUnique({
// //       where: { id: id as string },
// //     });
// //     if (!user) {
// //       return done(new Error("User not found"));
// //     }
// //     done(null, user);
// //   } catch (err) {
// //     done(err);
// //   }
// // });

// // export default passport.use(
// //   new DiscordStrategy(
// //     {
// //       clientID: env.DISCORD_CLIENT_ID,
// //       clientSecret: env.DISCORD_CLIENT_SECRET,
// //       callbackURL: env.DISCORD_CALLBACK_URL,
// //       scope: ["identify", "email", "guilds"] as string[],
// //     },

// //   ),
// // );

// // import passport from "passport";
// // import "dotenv/config";
// // import { Strategy as DiscordStrategy, type Profile } from "passport-discord";
// // import type { VerifyCallback } from "passport-oauth2";
// // import { prisma } from "../lib/prisma";
// // import type { User } from "../../generated/prisma";
// // import { env } from "../config/env";

// // passport.serializeUser((user, done) => {
// //   const u = user as User;
// //   done(null, u.id);
// // });

// // passport.deserializeUser(async (id, done) => {
// //   try {
// //     const user = await prisma.user.findUnique({ where: { id: id as string } });
// //     if (!user) return done(new Error("User not found"));
// //     done(null, user);
// //   } catch (err) {
// //     done(err);
// //   }
// // });

// // type DiscordStrategyCtor = new (
// //   options: {
// //     clientID: string;
// //     clientSecret: string;
// //     callbackURL: string;
// //     scope?: string[];
// //   },
// //   verify: (
// //     accessToken: string,
// //     refreshToken: string,
// //     profile: Profile,
// //     done: VerifyCallback,
// //   ) => void,
// // ) => passport.Strategy;

// // const DiscordStrategyFixed = DiscordStrategy as unknown as DiscordStrategyCtor;

// // export default passport.use(
// //   new DiscordStrategyFixed(
// //     {
// //       clientID: env.DISCORD_CLIENT_ID,
// //       clientSecret: env.DISCORD_CLIENT_SECRET,
// //       callbackURL: env.DISCORD_CALLBACK_URL,
// //       scope: ["identify", "email", "guilds"],
// //     },
// //     async (accessToken, refreshToken, profile, done) => {
// //       try {
// //         // 1. Look for existing identity
// //         const existingIdentity = await prisma.socialIdentity.findUnique({
// //           where: {
// //             provider_providerId: {
// //               provider: "DISCORD",
// //               providerId: profile.id,
// //             },
// //           },
// //           include: { user: true },
// //         });

// //         if (existingIdentity) {
// //           return done(null, existingIdentity.user);
// //         }

// //         // 2. Create user + identity
// //         const newUser = await prisma.user.create({
// //           data: {
// //             username: profile.username,
// //             displayName: profile.global_name || profile.username,
// //             identities: {
// //               create: {
// //                 provider: "DISCORD",
// //                 providerId: profile.id,
// //               },
// //             },
// //           },
// //         });

// //         return done(null, newUser);
// //       } catch (err) {
// //         return done(err);
// //       }
// //     },
// //   ),
// // );

// import passport from "passport";
// import { Strategy as DiscordStrategy, type Profile } from "passport-discord";
// import type { VerifyCallback } from "passport-oauth2";
// import { prisma } from "../lib/prisma";
// import type { User } from "../../generated/prisma";
// import { env } from "../config/env";

// passport.serializeUser((user, done) => {
//   done(null, (user as User).id);
// });

// passport.deserializeUser(async (id: string, done) => {
//   try {
//     const user = await prisma.user.findUnique({ where: { id } });
//     if (!user) return done(null, false);
//     done(null, user);
//   } catch (err) {
//     done(err);
//   }
// });

// type DiscordStrategyCtor = new (
//   options: {
//     clientID: string;
//     clientSecret: string;
//     callbackURL: string;
//     scope?: string[];
//   },
//   verify: (
//     accessToken: string,
//     refreshToken: string,
//     profile: Profile & { global_name?: string | null },
//     done: VerifyCallback,
//   ) => void,
// ) => passport.Strategy;

// const DiscordStrategyFixed = DiscordStrategy as unknown as DiscordStrategyCtor;

// passport.use(
//   new DiscordStrategyFixed(
//     {
//       clientID: env.DISCORD_CLIENT_ID,
//       clientSecret: env.DISCORD_CLIENT_SECRET,
//       callbackURL: env.DISCORD_CALLBACK_URL,
//       scope: ["identify", "email"],
//     },
//     async (_accessToken, _refreshToken, profile, done) => {
//       try {
//         const existingIdentity = await prisma.socialIdentity.findUnique({
//           where: {
//             provider_providerId: {
//               provider: "DISCORD",
//               providerId: profile.id,
//             },
//           },
//           include: { user: true },
//         });

//         if (existingIdentity) {
//           return done(null, existingIdentity.user);
//         }

//         const displayName = profile.global_name || profile.username;
//         const baseUsername = profile.username;

//         const existingUsername = await prisma.user.findUnique({
//           where: { username: baseUsername },
//           select: { id: true },
//         });

//         const username = existingUsername
//           ? `${baseUsername}_${profile.id.slice(-4)}`
//           : baseUsername;

//         const newUser = await prisma.user.create({
//           data: {
//             username,
//             email,
//             identities: {
//               create: {
//                 provider: "DISCORD",
//                 providerId: profile.id,
//               },
//             },
//           },
//         });

//         return done(null, newUser);
//       } catch (err) {
//         return done(err as Error);
//       }
//     },
//   ),
// );

// export default passport;
