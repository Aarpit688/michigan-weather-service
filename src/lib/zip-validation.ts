export const MICHIGAN_ZIP_MIN = 48001;
export const MICHIGAN_ZIP_MAX = 49971;

export function isValidMichiganZip(zip: string): boolean {
  const trimmed = zip.trim();
  if (!/^\d{5}$/.test(trimmed)) return false;
  const num = Number(trimmed);
  return num >= MICHIGAN_ZIP_MIN && num <= MICHIGAN_ZIP_MAX;
}

export function getZipValidationError(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) return null;
  if (isValidMichiganZip(trimmed)) return null;
  return "Please enter a valid 5-digit Michigan ZIP code (48001–49971).";
}
