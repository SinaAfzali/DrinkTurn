export function createMiniAppSlug(
  name: string,
  randomId = crypto.randomUUID(),
): string {
  const readablePrefix = name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
    .replace(/-+$/g, "");
  const prefix = readablePrefix || "mini-app";
  const suffix = randomId.replace(/-/g, "").slice(0, 12).toLowerCase();

  return `${prefix}-${suffix}`;
}
