// Field names mapping: field_number (1-5) -> battlefield name
export const FIELD_NAMES = [
  "fire",
  "water",
  "wind",
  "forest",
  "desert",
] as const;

export const getFieldName = (fieldNumber: number): string => {
  return FIELD_NAMES[fieldNumber - 1] || "unknown";
};

export const getFieldImage = (fieldNumber: number): string => {
  const name = getFieldName(fieldNumber);
  return `/assetsoul/gvg/${name}.webp`;
};

export const getFieldDisplayName = (fieldNumber: number): string => {
  const name = getFieldName(fieldNumber);
  return name.charAt(0).toUpperCase() + name.slice(1);
};

export const capitalizeTeamName = (teamName: string | null | undefined): string => {
  if (!teamName) return "Unknown";
  return teamName
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};
