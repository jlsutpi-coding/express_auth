export type OAuthProvider = "google" | "discord";

interface OAuthProfile {
  id: string | number;
  username?: string | null | undefined;
}

export const createOAuthUsername = (
  provider: OAuthProvider,
  profile: OAuthProfile,
): string => {
  const safeProvider = String(provider)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  const baseId = String(profile.id ?? "").replace(/\W/g, "");
  const cleanUsername = profile.username
    ? String(profile.username)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
    : "";
  if (cleanUsername) {
    return `${safeProvider}_${cleanUsername}_${baseId.slice(-8)}`;
  }
  return `${safeProvider}_user_${baseId}`;
};
