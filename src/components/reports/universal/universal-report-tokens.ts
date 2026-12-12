export const UNIVERSAL_REPORT_COLORS = {
  pageBackground: "#F7F9FC",
  surface: "#FFFFFF",
  primary: "#397DBB",
  primaryHover: "#286BA9",
  primaryLight: "#EAF2FA",
  textPrimary: "#243247",
  textSecondary: "#66758A",
  textMuted: "#8A96A8",
  border: "#DCE3EC",
  tableOuterBorder: "#CCD6E2",
  tableHeader: "#F1F4F8",
  tableHeaderText: "#43536A",
  tableRow: "#FFFFFF",
  tableRowHover: "#F6F8FB",
  tableCellBorder: "#E0E6ED",
  tableFooterBg: "#FAFBFD",
  success: "#27966A",
  successBg: "#EAF6F0",
  warning: "#C58A32",
  warningBg: "#FFF5E5",
  danger: "#C75B5B",
  dangerBg: "#FCEEEE",
  info: "#5283C1",
  infoBg: "#EDF3FC",
  cancelled: "#7B8492",
  cancelledBg: "#F0F2F5",
} as const;

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Formats YYYY-MM-DD (or ISO string) into `01 Apr 2026`.
 */
export function formatReportShortDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const clean = String(dateStr).split("T")[0];
  const parts = clean.split("-");
  if (parts.length !== 3) return String(dateStr);
  const [y, m, d] = parts;
  const monthIdx = Number(m) - 1;
  const monthLabel = SHORT_MONTHS[monthIdx] || m;
  return `${d.padStart(2, "0")} ${monthLabel} ${y}`;
}

/**
 * Formats numeric values into Indian INR currency (`₹1,02,666.00`, `-₹300.00`).
 */
export function formatReportInr(
  value: number | string | null | undefined,
  decimals = 2
): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) {
    return `₹0.${"0".repeat(decimals)}`;
  }
  const abs = Math.abs(num).toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return num < 0 ? `-₹${abs}` : `₹${abs}`;
}
