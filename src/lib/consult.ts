/*
  Shared by the consultation form (client) and the API route (server). The server
  result is authoritative; the client runs the same function only to give quick feedback.
  No dependencies.
*/
export type ConsultField = "name" | "contact" | "email" | "phone" | "message" | "consent";
export type FieldErrors = Partial<Record<ConsultField, string>>;

/** `email` and `phone` are empty strings when not given; at least one of them is always set. */
export type ConsultClean = {
  name: string;
  email: string;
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

/*
  Lenient on purpose (D-83): a validator that rejects a real address or number costs us a customer.
  Email: something@something.something, no spaces, no characters that could break a header or
  address list. Phone: ignore spaces, dots, hyphens and brackets (people type them every way),
  then accept 7 to 15 digits with an optional leading + (the E.164 maximum is 15).
*/
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

function phoneDigits(value: string): number {
  const stripped = value.replace(/[\s().-]/g, "");
  return /^\+?[0-9]+$/.test(stripped) ? stripped.replace("+", "").length : 0;
}

export function validate(
  raw: unknown,
): { ok: true; value: ConsultClean } | { ok: false; errors: FieldErrors } {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const name = cleanLine(r["name"], 100);
  if (name.length < 2) errors.name = "Enter your name.";

  const email = cleanLine(r["email"], 254);
  const phone = cleanLine(r["phone"], 30);
  if (email === "" && phone === "") {
    errors.contact = "Give an email address or a phone number so we can reply.";
  } else {
    if (email !== "" && !EMAIL.test(email)) {
      errors.email = "Check the email address. It should look like name@company.com.";
    }
    if (phone !== "") {
      const digits = phoneDigits(phone);
      if (digits < 7 || digits > 15) {
        errors.phone = "Check the phone number. It needs 7 to 15 digits.";
      }
    }
  }

  const message = cleanText(r["message"], 2000);
  if (message.length < 10) errors.message = "Tell us a little more (at least 10 characters).";

  if (r["consent"] !== true) {
    errors.consent = "Tick the box to agree that we may use your details to reply.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, email, phone, message } };
}
