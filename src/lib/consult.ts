/*
  Shared by the consultation form (client) and the API route (server). The server
  result is authoritative; the client runs the same function only to give quick feedback.
  No dependencies.
*/
export type ConsultField = "name" | "phone" | "message" | "consent";
export type FieldErrors = Partial<Record<ConsultField, string>>;

export type ConsultClean = {
  name: string;
  phone: string;
  message: string;
};

/** One line of text: control characters and line breaks become spaces. */
export function cleanLine(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

/** Multi-line text: keeps line breaks, removes other control characters. */
export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

const PHONE = /^\+?[0-9][0-9\s()-]{5,28}$/;

export function validate(
  raw: unknown,
): { ok: true; value: ConsultClean } | { ok: false; errors: FieldErrors } {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const name = cleanLine(r["name"], 100);
  if (name.length < 2) errors.name = "Enter your name.";

  const phone = cleanLine(r["phone"], 30);
  if (!PHONE.test(phone)) {
    errors.phone = "Enter a phone number we can call or message on WhatsApp (digits, spaces and a leading + only).";
  }

  const message = cleanText(r["message"], 2000);
  if (message.length < 10) errors.message = "Tell us a little more (at least 10 characters).";

  if (r["consent"] !== true) {
    errors.consent = "Tick the box to confirm you have read the Privacy Notice.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, phone, message } };
}
