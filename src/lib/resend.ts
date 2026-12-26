import { createHmac, timingSafeEqual } from "node:crypto";
import {
  emailButton,
  emailDivider,
  emailHeading,
  emailKicker,
  emailText,
  escapeHtml,
  renderEmail,
} from "@/lib/email-layout";
import { getPublicUploadUrl } from "@/lib/notice-image-url";

const RESEND_API_URL = "https://api.resend.com";
const DEFAULT_PUBLIC_APP_URL = "https://update.kcmsc.edu.bd";

type ResendContact = {
  id: string;
  email: string;
  unsubscribed: boolean;
};

type ResendBroadcast = {
  id: string;
  name: string;
  status: string;
};

type ResendList<T> = {
  data: T[];
  has_more: boolean;
};

type NoticeEmail = {
  id: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  imageUrls: string[];
  noticeAt?: Date | null;
};

export class ResendApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ResendApiError";
  }
}

function getApiKey() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured.");
  return apiKey;
}

function getSegmentId() {
  const segmentId = process.env.RESEND_SEGMENT_ID?.trim();
  if (!segmentId) throw new Error("RESEND_SEGMENT_ID is not configured.");
  return segmentId;
}

async function resendRequest<T>(
  endpoint: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(`${RESEND_API_URL}${endpoint}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(options.body === undefined
      ? {}
      : { body: JSON.stringify(options.body) }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      if (response.ok) {
        throw new Error("Resend returned an invalid JSON response.");
      }
    }
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : `Resend request failed with status ${response.status}.`;
    throw new ResendApiError(message, response.status);
  }

  if (typeof payload !== "object" || payload === null) {
    throw new Error("Resend returned an invalid response.");
  }
  return payload as T;
}

async function addContactToSegment(email: string, segmentId: string) {
  try {
    await resendRequest(
      `/contacts/${encodeURIComponent(email)}/segments/${encodeURIComponent(segmentId)}`,
      { method: "POST" },
    );
  } catch (error) {
    if (error instanceof ResendApiError && error.status === 409) return;
    throw error;
  }
}

export async function subscribeToNoticeSegment(email: string) {
  const segmentId = getSegmentId();
  const contactPath = `/contacts/${encodeURIComponent(email)}`;

  let existing: ResendContact | null = null;
  try {
    existing = await resendRequest<ResendContact>(contactPath);
  } catch (error) {
    if (!(error instanceof ResendApiError) || error.status !== 404) throw error;
  }

  if (!existing) {
    try {
      await resendRequest("/contacts", {
        method: "POST",
        body: {
          email,
          unsubscribed: false,
          segments: [{ id: segmentId }],
        },
      });
      return "subscribed" as const;
    } catch (error) {
      if (!(error instanceof ResendApiError) || error.status !== 409) throw error;
    }
  }

  await resendRequest(contactPath, {
    method: "PATCH",
    body: { unsubscribed: false },
  });
  await addContactToSegment(email, segmentId);
  return "subscribed" as const;
}

function escapeEmailBody(value: string) {
  return escapeHtml(value).replace(/\r?\n/g, "<br>");
}

function getPublicAppUrl() {
  const configuredUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || DEFAULT_PUBLIC_APP_URL;
  const appUrl = new URL(configuredUrl);
  if (appUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_APP_URL must use HTTPS for notice emails.");
  }
  return appUrl;
}

function getNoticeLink(noticeId: string) {
  return new URL(
    `/en/notices/${encodeURIComponent(noticeId)}`,
    getPublicAppUrl(),
  ).toString();
}

function renderSchoolEmail(options: {
  preheader: string;
  label: string;
  content: string;
  footer: string;
}) {
  const appUrl = getPublicAppUrl();
  return renderEmail({
    ...options,
    logoUrl: new URL("/kcmsc/email-logo.png", appUrl).toString(),
    siteUrl: appUrl.toString(),
  });
}

function getUnsubscribeToken(email: string) {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret) throw new Error("AUTH_SECRET is not configured.");
  return createHmac("sha256", secret)
    .update(`kcmsc-notice-unsubscribe:${email.toLowerCase()}`)
    .digest("hex");
}

export function verifyNoticeUnsubscribeToken(email: string, token: string) {
  if (!/^[a-f0-9]{64}$/i.test(token)) return false;
  const expected = Buffer.from(getUnsubscribeToken(email), "hex");
  const supplied = Buffer.from(token, "hex");
  return (
    supplied.length === expected.length && timingSafeEqual(supplied, expected)
  );
}

function getUnsubscribeUrl(email: string) {
  const url = new URL("/api/notices/unsubscribe", getPublicAppUrl());
  url.searchParams.set("email", email);
  url.searchParams.set("token", getUnsubscribeToken(email));
  return url.toString();
}

export function buildNoticeEmail(notice: NoticeEmail) {
  const url = getNoticeLink(notice.id);
  const images = notice.imageUrls
    .map((image) => {
      const imageUrl = new URL(getPublicUploadUrl(image));
      if (imageUrl.protocol !== "https:") {
        throw new Error("Notice email images must be publicly available over HTTPS.");
      }
      return `<a href="${escapeHtml(url)}"><img src="${escapeHtml(imageUrl.toString())}" alt="${escapeHtml(notice.titleEn)}" width="540" style="display:block;width:100%;height:auto;margin:24px 0 0;border:1px solid #e4e1d5;border-radius:12px"></a>`;
    })
    .join("");
  const date = notice.noticeAt
    ? notice.noticeAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" })
    : null;

  const html = renderSchoolEmail({
    preheader: notice.bodyEn.replace(/\s+/g, " ").slice(0, 120),
    label: "Official notice · অফিসিয়াল নোটিশ",
    content: [
      date ? emailKicker(date) : "",
      emailHeading(notice.titleEn),
      emailText(escapeEmailBody(notice.bodyEn)),
      emailDivider(),
      emailHeading(notice.titleBn, 24),
      emailText(escapeEmailBody(notice.bodyBn)),
      images,
      emailButton(url, "View full notice / সম্পূর্ণ নোটিশ দেখুন"),
    ].join(""),
    footer: `<p style="margin:0">You are receiving this email because you subscribed to school notices.<br><a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#d9c58a">Unsubscribe from notices</a></p>`,
  });
  const text = [
    notice.titleEn,
    notice.bodyEn,
    notice.titleBn,
    notice.bodyBn,
    `Read the full notice: ${url}`,
    "Unsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}",
  ].join("\n\n");

  return { html, text, url };
}

export function buildSubscriptionConfirmation(email: string) {
  const unsubscribeUrl = getUnsubscribeUrl(email);
  const html = renderSchoolEmail({
    preheader: "You will now receive official school notices by email.",
    label: "Email updates · ইমেইল আপডেট",
    content: [
      emailKicker("Subscription confirmed"),
      emailHeading("You're on the list"),
      emailText("Thank you for subscribing to official school notices. You will receive an email when a new notice is published."),
      emailDivider(),
      emailHeading("সাবস্ক্রিপশন নিশ্চিত হয়েছে", 24),
      emailText("প্রতিষ্ঠানের নোটিশ পেতে সাবস্ক্রাইব করার জন্য ধন্যবাদ। নতুন নোটিশ প্রকাশিত হলে আপনি ইমেইল পাবেন।"),
      emailButton(new URL("/en/notices", getPublicAppUrl()).toString(), "See latest notices"),
    ].join(""),
    footer: `<p style="margin:0">You can unsubscribe from future notices at any time.<br><a href="${escapeHtml(unsubscribeUrl)}" style="color:#d9c58a">Unsubscribe / আনসাবস্ক্রাইব</a></p>`,
  });
  const text = [
    "Subscription confirmed / সাবস্ক্রিপশন নিশ্চিত হয়েছে",
    "Thank you for subscribing to official school notices. You will receive an email when a new notice is published.",
    "প্রতিষ্ঠানের নোটিশ পেতে সাবস্ক্রাইব করার জন্য ধন্যবাদ। নতুন নোটিশ প্রকাশিত হলে আপনি ইমেইল পাবেন।",
    `Unsubscribe from notices: ${unsubscribeUrl}`,
  ].join("\n\n");

  return { html, text, unsubscribeUrl };
}

export async function sendAdminInvitationEmail(
  email: string,
  invitationUrl: string,
  expiresAt: Date,
) {
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!from) throw new Error("RESEND_FROM_EMAIL is not configured.");

  const appUrl = getPublicAppUrl();
  const inviteUrl = new URL(invitationUrl);
  if (inviteUrl.origin !== appUrl.origin || inviteUrl.protocol !== "https:") {
    throw new Error("Administrator invitation URL must use the configured HTTPS application origin.");
  }

  const safeEmail = escapeHtml(email);
  const expiry = expiresAt.toLocaleString("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });
  const html = renderSchoolEmail({
    preheader: "Set your password to join the KCMSC administration team.",
    label: "Administration",
    content: [
      emailKicker("Account invitation"),
      emailHeading("You’re invited to KCMSC Administration"),
      emailText(`An existing administrator has invited <strong>${safeEmail}</strong> to join the K C Model School &amp; College administration team.`),
      emailText("Use the secure link below to choose your name and set a password. This link can only be used once."),
      emailButton(inviteUrl.toString(), "Accept invitation"),
      emailDivider(),
      emailText(`This invitation expires on ${escapeHtml(expiry)} (Bangladesh time). If you were not expecting this email, you can ignore it.`),
    ].join(""),
    footer: "",
  });
  const text = [
    "You’re invited to KCMSC Administration",
    `An administrator invited ${email} to join the K C Model School & College administration team.`,
    `Accept your invitation: ${inviteUrl.toString()}`,
    `This invitation expires on ${expiry} (Bangladesh time).`,
    "If you were not expecting this email, you can ignore it.",
  ].join("\n\n");

  await resendRequest<{ id: string }>("/emails", {
    method: "POST",
    body: {
      from,
      to: [email],
      subject: "Administrator invitation | K C Model School & College",
      html,
      text,
    },
  });
}

export async function sendSubscriptionConfirmation(email: string) {
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!from) throw new Error("RESEND_FROM_EMAIL is not configured.");

  const { html, text, unsubscribeUrl } =
    buildSubscriptionConfirmation(email);
  await resendRequest<{ id: string }>("/emails", {
    method: "POST",
    body: {
      from,
      to: [email],
      subject: "Subscription confirmed | K C Model School & College",
      html,
      text,
      headers: {
        "List-Unsubscribe": `<${unsubscribeUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    },
  });
}

export async function unsubscribeFromNoticeEmails(email: string) {
  await resendRequest(`/contacts/${encodeURIComponent(email)}`, {
    method: "PATCH",
    body: { unsubscribed: true },
  });
}

async function listNoticeBroadcasts(name: string) {
  const matches: ResendBroadcast[] = [];
  let after: string | undefined;

  while (true) {
    const query = new URLSearchParams({ limit: "100" });
    if (after) query.set("after", after);
    const page = await resendRequest<ResendList<ResendBroadcast>>(
      `/broadcasts?${query.toString()}`,
    );
    matches.push(...page.data.filter((broadcast) => broadcast.name === name));

    if (!page.has_more) return matches;
    const lastId = page.data.at(-1)?.id;
    if (!lastId || lastId === after) {
      throw new Error("Resend returned an invalid broadcast pagination cursor.");
    }
    after = lastId;
  }
}

export async function sendNoticeBroadcast(notice: NoticeEmail) {
  const segmentId = getSegmentId();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!from) throw new Error("RESEND_FROM_EMAIL is not configured.");

  const name = `KCMSC_NOTICE_${notice.id}`;
  const existing = await listNoticeBroadcasts(name);
  const alreadySent = existing.find((broadcast) =>
    ["sent", "scheduled", "sending"].includes(broadcast.status),
  );
  if (alreadySent) return "already_sent" as const;

  const draft = existing.find((broadcast) => broadcast.status === "draft");
  if (draft) {
    await resendRequest(`/broadcasts/${encodeURIComponent(draft.id)}/send`, {
      method: "POST",
    });
    return "sent" as const;
  }

  if (existing.length) {
    throw new Error(
      `The Resend broadcast for this notice has status "${existing[0]!.status}". Review it in Resend before retrying.`,
    );
  }

  const { html, text } = buildNoticeEmail(notice);
  const subject = notice.titleEn.replace(/[\r\n]+/g, " ").slice(0, 200);
  await resendRequest("/broadcasts", {
    method: "POST",
    body: {
      segment_id: segmentId,
      from,
      subject,
      name,
      html,
      text,
      send: true,
    },
  });
  return "sent" as const;
}
