import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { sendOtpEmail } from "./email.js";

const configKeys = [
  "CLIENT_ID1",
  "CLIENT_SECRET1",
  "REFRESH_TOKEN",
  "EMAIL_USER",
];
const originalEnv = Object.fromEntries(
  configKeys.map((key) => [key, process.env[key]]),
);
const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const key of configKeys) {
    if (originalEnv[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = originalEnv[key];
    }
  }
});

function configureEmail() {
  process.env.CLIENT_ID1 = "test-client-id";
  process.env.CLIENT_SECRET1 = "test-client-secret";
  process.env.REFRESH_TOKEN = "test-refresh-token";
  process.env.EMAIL_USER = "sender@example.com";
}

test("sends an OTP through Gmail API using an OAuth refresh token", async () => {
  configureEmail();
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url) === "https://oauth2.googleapis.com/token") {
      return {
        ok: true,
        json: async () => ({ access_token: "test-access-token" }),
      };
    }
    return {
      ok: true,
      json: async () => ({ id: "gmail-message-id" }),
    };
  };

  const result = await sendOtpEmail(
    "recipient@example.com",
    "123456",
    "password-reset",
  );

  assert.equal(result.id, "gmail-message-id");
  assert.equal(requests.length, 2);
  assert.equal(requests[0].url, "https://oauth2.googleapis.com/token");
  assert.equal(
    new URLSearchParams(requests[0].options.body).get("grant_type"),
    "refresh_token",
  );
  assert.equal(
    requests[1].url,
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
  );
  assert.equal(
    requests[1].options.headers.Authorization,
    "Bearer test-access-token",
  );
  const raw = JSON.parse(requests[1].options.body).raw;
  const message = Buffer.from(raw, "base64url").toString("utf8");
  assert.match(message, /To: recipient@example\.com/);
  assert.match(message, /YoCodes password reset code/);
  const boundary = message.match(/boundary="([^"]+)"/)[1];
  const textPart = message.split(`--${boundary}`)[1];
  const encodedText = textPart
    .split("\r\n\r\n")[1]
    .replace(/\r\n/g, "")
    .trim();
  assert.match(Buffer.from(encodedText, "base64").toString("utf8"), /123456/);
});

test("reports OAuth token errors instead of hiding them", async () => {
  configureEmail();
  let requests = 0;
  globalThis.fetch = async () => {
    requests += 1;
    return {
      ok: false,
      status: 400,
      json: async () => ({
        error: "invalid_grant",
        error_description: "Refresh token expired.",
      }),
    };
  };

  await assert.rejects(
    sendOtpEmail("recipient@example.com", "123456", "password-reset"),
    /Refresh token expired\./,
  );
  assert.equal(requests, 1);
});
