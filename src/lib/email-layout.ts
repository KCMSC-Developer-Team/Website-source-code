/** Shared look for outgoing email, matched to the website. Tables and inline styles for email clients. */
export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const SERIF = "Georgia,'Times New Roman','Noto Serif Bengali',serif";
const SANS = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,'Noto Sans Bengali',sans-serif";

export const emailKicker = (label: string) =>
  `<p style="margin:0 0 12px;font-family:${SANS};color:#8a6d1f;font-size:${/[\u0980-\u09FF]/.test(label) ? 14 : 11}px;font-weight:700;letter-spacing:${/[\u0980-\u09FF]/.test(label) ? "0" : "2px"};text-transform:uppercase;line-height:1.6">${escapeHtml(label)}</p>`;

export const emailHeading = (text: string, size = 28) =>
  `<h1 style="margin:0 0 16px;font-family:${SERIF};color:#124c36;font-size:${size}px;font-weight:400;line-height:1.35">${escapeHtml(text)}</h1>`;

/** `html` must already be escaped. */
export const emailText = (html: string) =>
  `<p style="margin:0 0 14px;font-family:${SANS};color:#46564d;font-size:15px;line-height:1.85">${html}</p>`;

export const emailButton = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 4px"><tr>
    <td bgcolor="#176b45" style="border-radius:999px">
      <a href="${escapeHtml(href)}" style="display:inline-block;padding:14px 28px;font-family:${SANS};color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;border-radius:999px">${escapeHtml(label)} &rarr;</a>
    </td>
  </tr></table>`;

export const emailDivider = () =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:30px 0"><tr><td height="1" bgcolor="#e4e1d5" style="font-size:0;line-height:0">&nbsp;</td></tr></table>`;

export function renderEmail({
  logoUrl,
  siteUrl,
  preheader,
  label,
  content,
  footer,
  lang = "en",
}: {
  logoUrl: string;
  siteUrl: string;
  /** Preview line shown beside the subject in the inbox. */
  preheader: string;
  label: string;
  content: string;
  footer: string;
  lang?: "en" | "bn";
}) {
  const school = lang === "bn" ? "কে সি মডেল স্কুল অ্যান্ড কলেজ" : "K C Model School &amp; College";
  const address = lang === "bn" ? "বাড়ি ২৭৫, প্রেমবাগান, দক্ষিণখান, ঢাকা-১২৩০" : "275, Prembagan, Dakshinkhan, Dhaka-1230";
  const visit = lang === "bn" ? "আমাদের ওয়েবসাইট দেখুন" : "Visit our website";
  // Letter spacing breaks Bengali conjuncts in some clients.
  const spacing = lang === "bn" ? "0" : "2px";
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<style>
  @media (max-width: 520px) {
    .kc-pad { padding-left: 22px !important; padding-right: 22px !important; }
    .kc-outer { padding-left: 0 !important; padding-right: 0 !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:#efeee6">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#efeee6">
<tr><td align="center" class="kc-outer" style="padding:32px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;background:#fffdf8;border-radius:16px;overflow:hidden">
    <tr><td align="center" bgcolor="#0f3527" class="kc-pad" style="padding:30px 40px 26px">
      <img src="${escapeHtml(logoUrl)}" alt="${school}" width="76" height="76" style="display:block;width:76px;height:76px;border:0">
      <p style="margin:14px 0 0;font-family:${SERIF};color:#ffffff;font-size:22px;line-height:1.35">${school}</p>
      <p style="margin:8px 0 0;font-family:${SANS};color:#d9c58a;font-size:${lang === "bn" ? 14 : 11}px;font-weight:700;letter-spacing:${spacing};text-transform:uppercase;line-height:1.6">${escapeHtml(label)}</p>
    </td></tr>
    <tr><td height="4" bgcolor="#c9a84c" style="font-size:0;line-height:0">&nbsp;</td></tr>
    <tr><td class="kc-pad" style="padding:36px 40px">${content}</td></tr>
    <tr><td align="center" bgcolor="#0f3527" class="kc-pad" style="padding:28px 40px;font-family:${SANS};color:#b9cdc2;font-size:12px;line-height:1.8">
      <p style="margin:0;color:#ffffff;font-family:${SERIF};font-size:15px">${school}</p>
      <p style="margin:6px 0 14px">${address}<br><a href="${escapeHtml(siteUrl)}" style="color:#d9c58a;text-decoration:none">${visit}</a></p>
      ${footer}
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}
