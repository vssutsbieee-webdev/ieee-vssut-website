/**
 * Google Form feedback links keyed by event ID or slug.
 * Add entries like:
 *   "vibe-2-vision-2026": "https://docs.google.com/forms/d/e/.../viewform"
 */
export const EVENT_FEEDBACK_LINKS = {};

export function getEventFeedbackUrl(event) {
  if (!event) return "";
  const candidates = [event._id, event.id, event.slug].filter(Boolean);
  for (const key of candidates) {
    if (EVENT_FEEDBACK_LINKS[key]) {
      return EVENT_FEEDBACK_LINKS[key];
    }
  }
  return "";
}
