export const normalizeIdentifier = (identifier: string): string => {
  return identifier.trim().toLowerCase();
};

export const normalizeEmail = (
  value: string | undefined | null,
): string | null => {
  if (!value) return null;

  const cleanedValue = value.trim().toLowerCase();
  return cleanedValue.length > 0 ? cleanedValue : null;
};

export const normalizeDisplayName = (
  value: string | undefined | null,
  fallBackUsername: string,
): string => {
  const cleaned = value?.trim();
  return cleaned && cleaned.length > 0 ? cleaned : fallBackUsername;
};
