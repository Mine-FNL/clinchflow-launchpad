// Workspace brand color — `#RRGGBB` or `#RGB`. We sanitise rather than trust
// admin input because the value ends up inline in HTML emails + on public
// pages where a malformed string could break layout or escape the attribute.

const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export const DEFAULT_BRAND_COLOR = "#7c3aed";

export function isValidHexColor(value: string | null | undefined): value is string {
  return typeof value === "string" && HEX_RE.test(value.trim());
}

export function normalizeBrandColor(value: string | null | undefined): string {
  return isValidHexColor(value) ? value.trim().toLowerCase() : DEFAULT_BRAND_COLOR;
}
