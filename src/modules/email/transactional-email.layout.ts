import { escapeAttr, escapeHtml } from './email-html.util.js';

/** Matches frontend light-mode tokens (globals.css :root) */
const COLOR_BG_PAGE = '#f0eef2';
const COLOR_CARD = '#ffffff';
const COLOR_BORDER = '#e6e1e9';
const COLOR_PRIMARY = '#03035e';
const COLOR_ACCENT_LINK = '#0248d4';
const COLOR_TEXT = '#0a050d';
const COLOR_MUTED = '#635d69';

export type TransactionalEmailShellParams = {
  /** Shown in inbox preview on some clients when hidden preheader is supported */
  preheader?: string;
  logoUrl: string;
  siteUrl: string;
  innerHtml: string;
};

/**
 * Responsive-friendly table layout for email clients; inline styles only.
 * Logo must be an absolute HTTPS URL (e.g. FRONTEND_URL + /brand/aduvanta-light.png).
 */
export function renderTransactionalShell(
  params: TransactionalEmailShellParams,
): string {
  const year = new Date().getFullYear();
  const logo = escapeAttr(params.logoUrl);
  const site = escapeAttr(params.siteUrl);
  const preheader =
    params.preheader !== undefined
      ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">${escapeHtml(params.preheader)}</div>`
      : '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta http-equiv="x-ua-compatible" content="ie=edge">
<title>Aduvanta</title>
</head>
<body style="margin:0;padding:0;background-color:${COLOR_BG_PAGE};">
${preheader}
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:${COLOR_BG_PAGE};padding:28px 16px;">
  <tr>
    <td align="center">
      <table role="presentation" cellpadding="0" cellspacing="0" width="560" style="max-width:560px;width:100%;background:${COLOR_CARD};border-radius:14px;border:1px solid ${COLOR_BORDER};overflow:hidden;box-shadow:0 4px 10px rgba(0,0,0,0.06);">
        <tr>
          <td style="padding:28px 28px 20px;text-align:center;background:${COLOR_CARD};border-bottom:3px solid ${COLOR_PRIMARY};">
            <img src="${logo}" alt="Aduvanta" width="52" height="52" style="display:inline-block;height:auto;border:0;outline:none;text-decoration:none;border-radius:9999px;" />
          </td>
        </tr>
        <tr>
          <td style="padding:8px 28px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:${COLOR_TEXT};font-size:16px;line-height:1.65;">
            ${params.innerHtml}
          </td>
        </tr>
        <tr>
          <td style="padding:20px 28px 28px;text-align:center;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:${COLOR_MUTED};font-size:13px;line-height:1.55;border-top:1px solid ${COLOR_BORDER};">
            <p style="margin:0 0 10px;">© ${year} Aduvanta · Software aduanal</p>
            <p style="margin:0;">
              <a href="${site}" style="color:${COLOR_ACCENT_LINK};text-decoration:underline;">Ver sitio web</a>
            </p>
          </td>
        </tr>
      </table>
      <p style="margin:16px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:12px;color:${COLOR_MUTED};">
        Este mensaje fue enviado por Aduvanta respecto a tu cuenta.
      </p>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/** Primary CTA button (inline styles for email clients) */
export function renderPrimaryButton(href: string, label: string): string {
  const safeHref = escapeAttr(href);
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px 0;">
  <tr>
    <td align="center" style="border-radius:10px;background:${COLOR_PRIMARY};">
      <a href="${safeHref}" style="display:inline-block;padding:14px 26px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px;">
        ${escapeHtml(label)}
      </a>
    </td>
  </tr>
</table>`;
}
