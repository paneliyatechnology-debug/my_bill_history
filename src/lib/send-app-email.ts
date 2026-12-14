import { apiClient } from "./api-client";

export interface MailSendResult {
  delivered: boolean;
  mode: "smtp" | "preview";
  message: string;
}

export interface MailAttachment {
  filename: string;
  contentBase64: string;
  contentType?: string;
}

export type EmailCategory =
  | "invoice"
  | "credit_note"
  | "return"
  | "report"
  | "ca_invite"
  | "referral"
  | "support"
  | "general";

type EmailInput = {
  to: string;
  cc?: string;
  subject: string;
  category?: EmailCategory;
  heading?: string;
  intro?: string;
  note?: string;
  actionUrl?: string;
  actionLabel?: string;
  companyName?: string;
  details?: Array<{ label: string; value: string }>;
  text: string;
  replyTo?: string;
  attachments?: MailAttachment[];
};

const escapeHtml = (value: string | undefined) => String(value || "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#039;");

/** One branded, responsive template used by every app email sent through /mail/send. */
function buildCentralEmailHtml(input: EmailInput): string {
  const company = escapeHtml(input.companyName || "MyOwnBillBook");
  const heading = escapeHtml(input.heading || input.subject);
  const isReport = input.category === "report";
  const accent = input.category === "invoice" ? "#0f9d8c" : isReport ? "#1769e8" : "#1769e8";
  const categoryLabel = isReport ? "Financial Report" : input.category === "invoice" ? "Tax Invoice" : input.category === "credit_note" ? "Credit Note" : input.category === "return" ? "Sales Return" : "Business Update";
  const reportIcon = isReport ? "▂▅▇" : input.category === "invoice" ? "₹" : "✓";
  const details = (input.details || []).map((detail, index) => `
    <tr>
      <td style="padding:15px 18px;background:${index % 2 ? "#ffffff" : "#f8fbff"};border-bottom:${index === (input.details || []).length - 1 ? "0" : "1px solid #dbeafe"};color:#475569;font-size:14px;font-weight:500;width:32%;">${index === 0 ? "▧" : "▣"}&nbsp;&nbsp;${escapeHtml(detail.label)}</td>
      <td style="padding:15px 18px;background:${index % 2 ? "#ffffff" : "#f8fbff"};border-bottom:${index === (input.details || []).length - 1 ? "0" : "1px solid #dbeafe"};color:#0f1f44;font-size:15px;font-weight:700;">${escapeHtml(detail.value)}</td>
    </tr>`).join("");
  const attachmentList = (input.attachments || []).map((attachment) => `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;border:1px solid #b9eadb;border-radius:13px;background:#f2fffa;">
      <tr>
        <td style="padding:17px 16px;width:48px;color:#129653;font-size:29px;font-weight:800;text-align:center;">▣</td>
        <td style="padding:15px 4px 15px 0;">
          <div style="font-size:14px;line-height:1.4;color:#102043;font-weight:800;word-break:break-word;">${escapeHtml(attachment.filename)}</div>
          <div style="margin-top:4px;font-size:12px;color:#64748b;">${attachment.contentType?.includes("sheet") ? "Microsoft Excel Workbook" : "PDF Document"} &nbsp; | &nbsp; Attached to this email</div>
        </td>
        <td style="padding:15px 16px;text-align:right;"><span style="display:inline-block;border:1px solid #1769e8;border-radius:9px;color:#1769e8;font-size:12px;font-weight:800;padding:10px 13px;">↓ Download</span></td>
      </tr>
    </table>`).join("");
  const action = input.actionUrl && input.actionLabel ? `
    <div style="text-align:center;margin:24px 0 4px;">
      <a href="${escapeHtml(input.actionUrl)}" style="display:inline-block;background:${accent};color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-size:13px;font-weight:700;">${escapeHtml(input.actionLabel)}</a>
    </div>` : "";

  return `<!doctype html><html><body style="margin:0;padding:28px 12px;background:#f4f8ff;font-family:Arial,Helvetica,sans-serif;color:#102043;">
    <div style="max-width:760px;margin:0 auto;background:#ffffff;border:1px solid #cfe0ff;border-radius:18px;overflow:hidden;box-shadow:0 14px 34px rgba(20,73,145,.12);">
      <div style="padding:25px 38px 18px;background:linear-gradient(135deg,#ffffff,#f8fbff);">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
          <td>
            <span style="display:inline-block;width:54px;height:54px;line-height:54px;text-align:center;background:linear-gradient(135deg,#0084ff,#0c55c9);border-radius:12px;color:#ffffff;font-weight:800;font-size:30px;vertical-align:middle;">M</span>
            <span style="display:inline-block;vertical-align:middle;margin-left:14px;">
              <span style="display:block;font-size:27px;font-weight:800;letter-spacing:-1px;color:#102043;">myown<span style="color:#1769e8;">billbook</span></span>
              <span style="display:block;font-size:13px;color:#334155;margin-top:4px;">GST Invoicing, Inventory &amp; Accounting</span>
            </span>
          </td>
          <td style="text-align:right;vertical-align:middle;">
            <span style="display:inline-block;padding:10px 16px;border-radius:24px;background:#edf4ff;color:#102043;font-size:14px;font-weight:700;">${reportIcon}&nbsp;&nbsp;${categoryLabel}</span>
            <span style="display:inline-block;margin-left:14px;padding-left:14px;border-left:1px solid #dbe4ef;color:#102043;font-size:15px;font-weight:800;">${company}</span>
          </td>
        </tr></table>
        <div style="height:3px;background:#8ebcff;margin-top:22px;"></div>
      </div>
      <div style="padding:34px 50px 28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
          <td style="width:115px;vertical-align:top;border-right:1px solid #d5e2f5;text-align:center;padding:5px 24px 5px 0;"><div style="display:inline-block;width:72px;height:88px;line-height:88px;border:2px solid #1769e8;border-radius:9px;color:#1769e8;font-size:42px;font-weight:700;">▥</div></td>
          <td style="vertical-align:top;padding:3px 0 3px 34px;"><h1 style="margin:0 0 10px;font-size:31px;line-height:1.2;letter-spacing:-.7px;color:#102043;">${heading}</h1><div style="height:5px;width:110px;background:#cfe2ff;margin:0 0 15px;"></div><p style="margin:0;font-size:16px;line-height:1.65;color:#475569;">${escapeHtml(input.intro || input.text)}</p></td>
        </tr></table>
        ${details ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:28px;border:1px solid #cfe0ff;border-radius:13px;border-collapse:separate;border-spacing:0;overflow:hidden;">${details}</table>` : ""}
        ${attachmentList}
        ${action}
        ${input.note ? `<div style="margin-top:22px;padding:15px 17px;border-radius:10px;background:#edf4ff;color:#102043;font-size:14px;line-height:1.6;">ⓘ&nbsp;&nbsp;${escapeHtml(input.note)}</div>` : ""}
      </div>
      <div style="padding:25px 38px;background:linear-gradient(135deg,#ffffff,#f8fbff);border-top:1px solid #dbe4ef;text-align:center;line-height:1.8;">
        <div style="font-size:18px;font-weight:800;color:#102043;"><span style="color:#1769e8;">myownbillbook</span> — Indian GST Billing &amp; Accounting</div>
        <div style="margin-top:9px;font-size:12px;color:#475569;">◎&nbsp; www.myownbillbook.in &nbsp;&nbsp; | &nbsp;&nbsp; ✉&nbsp; support@myownbillbook.in &nbsp;&nbsp; | &nbsp;&nbsp; ☎&nbsp; +91-99999 00000</div>
      </div>
    </div>
  </body></html>`;
}

export async function sendAppEmail(input: EmailInput): Promise<MailSendResult> {
  // Localhost links are useful during development but unusable to recipients.
  // Every app email flows through here, so prevent one from leaking into the
  // centralized server template even if a caller accidentally provides it.
  const isLocalActionUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i.test(
    input.actionUrl || "",
  );
  const safeInput = isLocalActionUrl
    ? { ...input, actionUrl: undefined, actionLabel: undefined }
    : input;
  const payload = { ...safeInput, html: buildCentralEmailHtml(safeInput) };
  return apiClient.post<MailSendResult>("/mail/send", payload);
}

export function mailResultMessage(result: MailSendResult, lang: "en" | "gu" = "en"): string {
  if (result.delivered) {
    return lang === "gu" ? "ઈમેલ મોકલાઈ ગયો." : "Email sent.";
  }
  return lang === "gu"
    ? "ઈમેલ સર્વર ગોઠવેલું નથી, તેથી સંદેશ ઇનબોક્સમાં પહોંચ્યો નથી. SMTP સેટિંગ્સ ઉમેરો."
    : result.message || "Email was not delivered because SMTP is not configured.";
}
