const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

/**
 * Parses a date string (`YYYY-MM-DD`) and optional time (`HH:mm`) in IST (+05:30).
 */
export function parseIstDateTime(dateStr, timeStr = "00:00", seconds = "00") {
  if (!DATE_RE.test(String(dateStr || "").trim())) return null;
  const cleanTime = TIME_RE.test(String(timeStr || "").trim())
    ? String(timeStr).trim()
    : "00:00";
  const ms = Date.parse(`${dateStr.trim()}T${cleanTime}:${seconds}+05:30`);
  return Number.isNaN(ms) ? null : ms;
}

/**
 * Parses `registrationDeadline` (`YYYY-MM-DDTHH:mm` in IST, or full ISO string).
 */
export function parseIstDeadline(deadlineStr) {
  const raw = String(deadlineStr || "").trim();
  if (!raw) return null;
  // datetime-local format: YYYY-MM-DDTHH:mm
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) {
    const ms = Date.parse(`${raw}:00+05:30`);
    return Number.isNaN(ms) ? null : ms;
  }
  const ms = Date.parse(raw);
  return Number.isNaN(ms) ? null : ms;
}

/**
 * Computes effective event status ("upcoming" | "live" | "past") in IST.
 * Falls back to stored `event.status` when no structured `eventDate` is present.
 */
export function computeEventStatus(event, now = new Date()) {
  if (!event) return "upcoming";
  if (!DATE_RE.test(String(event.eventDate || "").trim())) {
    return event.status || "upcoming";
  }

  const startMs = parseIstDateTime(
    event.eventDate,
    event.startTime || "00:00",
    "00"
  );
  const endDate = DATE_RE.test(String(event.eventEndDate || "").trim())
    ? event.eventEndDate
    : event.eventDate;
  const endMs = parseIstDateTime(endDate, event.endTime || "23:59", "59");

  if (startMs === null || endMs === null) {
    return event.status || "upcoming";
  }

  const nowMs = now instanceof Date ? now.getTime() : Number(now);
  if (nowMs < startMs) return "upcoming";
  if (nowMs <= endMs) return "live";
  return "past";
}

/**
 * Checks whether registration is closed based on status, toggle, and IST deadline.
 */
export function getRegistrationWindow(event, now = new Date()) {
  if (!event) return { closed: true, reason: "Event not found", deadlineMs: null };
  const effectiveStatus = computeEventStatus(event, now);
  const deadlineMs = parseIstDeadline(event.registrationDeadline);
  const nowMs = now instanceof Date ? now.getTime() : Number(now);

  if (effectiveStatus === "past") {
    return {
      closed: true,
      reason: "Registration is closed because this event has ended.",
      deadlineMs,
    };
  }
  if (event.registrationEnabled === false) {
    return {
      closed: true,
      reason: "Registration is currently disabled for this event.",
      deadlineMs,
    };
  }
  if (deadlineMs !== null && nowMs > deadlineMs) {
    return {
      closed: true,
      reason: "Registration window has closed (deadline passed).",
      deadlineMs,
    };
  }
  return { closed: false, reason: "", deadlineMs };
}

export function enrichEventWithTiming(event, now = new Date()) {
  if (!event) return event;
  const effectiveStatus = computeEventStatus(event, now);
  const regWindow = getRegistrationWindow(event, now);
  return {
    ...event,
    status: effectiveStatus,
    registrationClosed: regWindow.closed,
    registrationClosedReason: regWindow.reason,
  };
}
