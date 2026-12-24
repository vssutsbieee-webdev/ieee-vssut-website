import assert from "node:assert/strict";
import http from "node:http";
import { after, before, describe, test } from "node:test";
import { escapeCsvCell } from "../controllers/registrationController.js";
import {
  isSocietyAllowed,
  requirePermission,
  requireRole,
} from "../middleware/auth.js";
import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";
import { app } from "../server.js";
import { sendEmail } from "../services/emailService.js";
import {
  computeEventStatus,
  getRegistrationWindow,
} from "../utils/eventTiming.js";

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe("HTTP API smoke & security checks", () => {
  let server;
  let baseUrl;

  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  test("GET /api/health returns telemetry & security headers", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.equal(res.headers.get("x-powered-by"), null);

    const data = await res.json();
    assert.equal(data.status, "ok");
    assert.equal(data.service, "ieee-vssut-backend");
    assert.equal(typeof data.uptimeSeconds, "number");
    assert.equal(typeof data.timestamp, "string");
    assert.equal(typeof data.db, "string");
    assert.equal(typeof data.emailConfigured, "boolean");
  });

  test("protected routes reject unauthenticated requests with 401", async () => {
    const checks = [
      ["GET", "/api/auth/me"],
      ["GET", "/api/admin/users"],
      ["POST", "/api/admin/cleanup"],
      ["POST", "/api/events"],
      ["DELETE", "/api/events/sample/registrations"],
      ["GET", "/api/events/sample/registrations"],
      ["GET", "/api/events/sample/registrations/export"],
      ["POST", "/api/uploads/image"],
      ["GET", "/api/contact/messages"],
    ];

    for (const [method, path] of checks) {
      const res = await fetch(`${baseUrl}${path}`, { method });
      assert.equal(
        res.status,
        401,
        `Expected 401 for ${method} ${path}, got ${res.status}`
      );
    }
  });

  test("POST /api/contact/messages validates required fields and email", async () => {
    const missingRes = await fetch(`${baseUrl}/api/contact/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test" }),
    });
    assert.equal(missingRes.status, 400);

    const badEmailRes = await fetch(`${baseUrl}/api/contact/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User",
        email: "not-an-email",
        subject: "Hello",
        message: "This is a valid length message.",
      }),
    });
    assert.equal(badEmailRes.status, 400);

    const shortMsgRes = await fetch(`${baseUrl}/api/contact/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User",
        email: "test@example.com",
        subject: "Hello",
        message: "Short",
      }),
    });
    assert.equal(shortMsgRes.status, 400);
  });
});

describe("RBAC middleware unit checks", () => {
  test("requireRole blocks editors/members from admin-only endpoints", () => {
    const guard = requireRole("superadmin", "admin");

    for (const role of ["member", "editor"]) {
      let called = false;
      const res = createMockRes();
      guard({ user: { role } }, res, () => {
        called = true;
      });
      assert.equal(called, false);
      assert.equal(res.statusCode, 403);
    }

    for (const role of ["admin", "superadmin"]) {
      let called = false;
      const res = createMockRes();
      guard({ user: { role } }, res, () => {
        called = true;
      });
      assert.equal(called, true);
    }
  });

  test("requirePermission enforces granular per-section access", () => {
    const guard = requirePermission("events");

    let called = false;
    const deniedRes = createMockRes();
    guard(
      { user: { role: "editor", permissions: { events: false, gallery: true } } },
      deniedRes,
      () => {
        called = true;
      }
    );
    assert.equal(called, false);
    assert.equal(deniedRes.statusCode, 403);

    called = false;
    guard(
      { user: { role: "editor", permissions: { events: true } } },
      createMockRes(),
      () => {
        called = true;
      }
    );
    assert.equal(called, true);

    called = false;
    guard(
      { user: { role: "superadmin", permissions: {} } },
      createMockRes(),
      () => {
        called = true;
      }
    );
    assert.equal(called, true);
  });

  test("isSocietyAllowed enforces optional society scoping", () => {
    assert.equal(
      isSocietyAllowed({ role: "superadmin", allowedSocieties: ["CASS"] }, ["CS"]),
      true
    );
    assert.equal(
      isSocietyAllowed({ role: "editor", allowedSocieties: [] }, ["CS"]),
      true
    );
    assert.equal(
      isSocietyAllowed({ role: "editor", allowedSocieties: ["CASS", "CS"] }, ["CS"]),
      true
    );
    assert.equal(
      isSocietyAllowed({ role: "editor", allowedSocieties: ["CASS"] }, ["IES"]),
      false
    );
  });
});

describe("CSV escaping, schema integrity & email fallback", () => {
  test("escapeCsvCell handles commas, quotes, newlines, booleans & formula injection", () => {
    assert.equal(escapeCsvCell("plain"), "plain");
    assert.equal(escapeCsvCell(true), "Yes");
    assert.equal(escapeCsvCell(false), "No");
    assert.equal(escapeCsvCell("hello, world"), '"hello, world"');
    assert.equal(escapeCsvCell('He said "hi"'), '"He said ""hi"""');
    assert.equal(escapeCsvCell("line1\nline2"), '"line1\nline2"');
    assert.equal(escapeCsvCell("=SUM(A1:A2)"), "'=SUM(A1:A2)");
    assert.equal(escapeCsvCell("+123456"), "'+123456");
    assert.equal(escapeCsvCell("@evil"), "'@evil");
  });

  test("Event.meetingLink is hidden from default public queries", () => {
    assert.equal(Event.schema.path("meetingLink").options.select, false);
  });

  test("EventRegistration enforces unique compound index on { eventId, userId }", () => {
    const indexes = EventRegistration.schema.indexes();
    const hasUniquePair = indexes.some(
      ([fields, opts]) =>
        fields.eventId === 1 && fields.userId === 1 && opts?.unique === true
    );
    assert.equal(hasUniquePair, true);
  });

  test("sendEmail skips cleanly when SMTP and Resend are unconfigured", async () => {
    const prevResend = process.env.RESEND_API_KEY;
    const prevHost = process.env.SMTP_HOST;
    delete process.env.RESEND_API_KEY;
    delete process.env.SMTP_HOST;

    const result = await sendEmail({
      to: "student@example.com",
      subject: "Test",
      text: "Hello",
    });
    assert.equal(result.sent, false);
    assert.equal(result.reason, "not_configured");

    if (prevResend) process.env.RESEND_API_KEY = prevResend;
    if (prevHost) process.env.SMTP_HOST = prevHost;
  });

  test("computeEventStatus switches upcoming -> live -> past using IST dates & times", () => {
    const ev = {
      status: "upcoming",
      eventDate: "2026-12-24",
      startTime: "10:00",
      endTime: "17:00",
    };
    // Before 10:00 IST on 24 Dec 2026
    assert.equal(
      computeEventStatus(ev, new Date("2026-12-24T09:59:00+05:30")),
      "upcoming"
    );
    // During event (10:30 IST on 24 Dec 2026) -> automatically "live"
    assert.equal(
      computeEventStatus(ev, new Date("2026-12-24T10:30:00+05:30")),
      "live"
    );
    // After 17:00 IST on 24 Dec 2026 -> "past"
    assert.equal(
      computeEventStatus(ev, new Date("2026-12-24T17:05:00+05:30")),
      "past"
    );
  });

  test("getRegistrationWindow closes automatically after IST registrationDeadline", () => {
    const ev = {
      status: "upcoming",
      eventDate: "2026-12-30",
      registrationEnabled: true,
      registrationDeadline: "2026-12-28T18:00",
    };
    // Before deadline (28 Dec 17:59 IST)
    assert.equal(
      getRegistrationWindow(ev, new Date("2026-12-28T17:59:00+05:30")).closed,
      false
    );
    // After deadline (28 Dec 18:01 IST)
    assert.equal(
      getRegistrationWindow(ev, new Date("2026-12-28T18:01:00+05:30")).closed,
      true
    );
  });
});


describe("Extended features: teams, certificates, newsletter, secondary email, logs & community", () => {
  let extServer;
  let extBaseUrl;

  before(async () => {
    extServer = http.createServer(app);
    await new Promise((resolve) => extServer.listen(0, "127.0.0.1", resolve));
    const { port } = extServer.address();
    extBaseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => extServer.close(resolve));
  });

  test("protected new endpoints reject unauthenticated requests with 401", async () => {
    const protectedEndpoints = [
      ["POST", "/api/teams"],
      ["POST", "/api/registrations/check-in"],
      ["GET", "/api/certificates/my"],
      ["POST", "/api/newsletter/notify"],
      ["POST", "/api/auth/secondary-email"],
      ["GET", "/api/admin/activity-logs"],
      ["GET", "/api/join-team"],
    ];

    for (const [method, path] of protectedEndpoints) {
      const res = await fetch(`${extBaseUrl}${path}`, { method });
      assert.equal(
        res.status,
        401,
        `Expected 401 for unauthenticated ${method} ${path}, got ${res.status}`
      );
    }
  });

  test("POST /api/newsletter/subscribe validates email format", async () => {
    const res = await fetch(`${extBaseUrl}/api/newsletter/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "invalid-email" }),
    });
    assert.equal(res.status, 400);
  });

  test("POST /api/join-team validates required fields", async () => {
    const res = await fetch(`${extBaseUrl}/api/join-team`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test" }),
    });
    assert.equal(res.status, 400);
  });

  test("User.secondaryEmailToken is hidden from default queries", async () => {
    const { default: User } = await import("../models/User.js");
    const tokenPath = User.schema.path("secondaryEmailToken");
    assert.equal(tokenPath.options.select, false);
  });
});
