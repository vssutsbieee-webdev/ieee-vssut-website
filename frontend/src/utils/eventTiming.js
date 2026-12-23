const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

export function parseIstDateTime(dateStr, timeStr = "00:00", seconds = "00") {
  if (!DATE_RE.test(String(dateStr || "").trim())) return null;
  const cleanTime = TIME_RE.test(String(timeStr || "").trim())
    ? String(timeStr).trim()
    : "00:00";
  const ms = Date.parse(`${dateStr.trim()}T${cleanTime}:${seconds}+05:30`);
  return Number.isNaN(ms) ? null : ms;
}

export function parseIstDeadline(deadlineStr) {
  const raw = String(deadlineStr || "").trim();
  if (!raw) return null;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) {
    const ms = Date.parse(`${raw}:00+05:30`);
    return Number.isNaN(ms) ? null : ms;
  }
  const ms = Date.parse(raw);
  return Number.isNaN(ms) ? null : ms;
}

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

export function isRegistrationClosed(event, now = new Date()) {
  if (!event) return true;
  if (event.registrationClosed === true) return true;
  const status = computeEventStatus(event, now);
  if (status === "past" || event.registrationEnabled === false) return true;
  const deadlineMs = parseIstDeadline(event.registrationDeadline);
  if (deadlineMs !== null && now.getTime() > deadlineMs) return true;
  return false;
}

export function formatIstDeadline(deadlineStr) {
  const ms = parseIstDeadline(deadlineStr);
  if (ms === null) return "";
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(ms)) + " IST"
  );
}

export function formatIstDateLabel(dateStr) {
  const ms = parseIstDateTime(dateStr, "12:00", "00");
  if (ms === null) return "";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(ms));
}

export function formatTime12h(timeStr) {
  if (!TIME_RE.test(String(timeStr || "").trim())) return "";
  const [hStr, mStr] = timeStr.split(":");
  let h = Number(hStr);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${mStr} ${ampm}`;
}
