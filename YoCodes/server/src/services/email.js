import { randomUUID } from "node:crypto";

function encodeBase64(value) {
  return Buffer.from(value, "utf8").toString("base64").match(/.{1,76}/g)?.join("\r\n") || "";
}

function createRawEmail({ from, to, subject, text, html }) {
  if (/[\r\n]/.test(from) || /[\r\n]/.test(to)) {
    throw new Error("Email addresses must not contain line breaks.");
  }

  const boundary = `yocodes-${randomUUID()}`;
  const raw = [
    `From: YoCodes <${from}>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    encodeBase64(text),
    `--${boundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    encodeBase64(html),
    `--${boundary}--`,
    "",
  ].join("\r\n");

  return Buffer.from(raw, "utf8").toString("base64url");
}

async function getAccessToken({ clientId, clientSecret, refreshToken }) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const result = await response.json();

  if (!response.ok || !result.access_token) {
    throw new Error(
      result.error_description ||
        result.error ||
        `Google OAuth token request failed (${response.status}).`,
    );
  }

  return result.access_token;
}

export async function sendOtpEmail(email, code, purpose) {
  const clientId = process.env.CLIENT_ID1?.trim();
  const clientSecret = process.env.CLIENT_SECRET1?.trim();
  const refreshToken = process.env.REFRESH_TOKEN?.trim();
  const senderEmail = process.env.EMAIL_USER?.trim();
  if (!clientId || !clientSecret || !refreshToken || !senderEmail) {
    throw new Error(
      "CLIENT_ID1, CLIENT_SECRET1, REFRESH_TOKEN, and EMAIL_USER must be configured for Gmail OAuth.",
    );
  }

  const passwordReset = purpose === "password-reset";
  const subject = passwordReset
    ? "YoCodes password reset code"
    : "Your YoCodes sign-in code";
  const action = passwordReset ? "reset your password" : "sign in";
  const text = `Use this code to ${action}: ${code}\n\nThis code expires in 10 minutes. If you did not request it, you can ignore this email.`;
  const html = `<p>Use this code to ${action}:</p><p style="font-size:24px;font-weight:bold;letter-spacing:4px">${code}</p><p>This code expires in 10 minutes. If you did not request it, you can ignore this email.</p>`;
  const accessToken = await getAccessToken({
    clientId,
    clientSecret,
    refreshToken,
  });
  const raw = createRawEmail({
    from: senderEmail,
    to: email,
    subject,
    text,
    html,
  });

  const response = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    },
  );
  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message ||
        `Gmail API email request failed (${response.status}).`,
    );
  }

  return result;
}
