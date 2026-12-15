"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { privacy } from "@/content/privacy";
import { site } from "@/content/site";
import {
  PUPIL_RANGES,
  validate,
  type ConsultField,
  type ConsultKind,
  type FieldErrors,
} from "@/lib/consult";

/*
  Consultation form (D-40 to D-42, shortened in D-82, reworked from research in D-83). One screen,
  one column, labels above the fields. Name, then how to reach you (an email address, a phone
  number, or both: institutions use email, small businesses use phone), then what you need, then
  the consent box. Controls are 48px tall with 16px text (no iOS zoom). Errors appear on submit,
  not while typing; the first problem gets focus; an error clears as soon as the field is fixed;
  what the visitor typed is never lost. The server re-validates everything.
*/

type Values = {
  name: string;
  school: string;
  pupils: string;
  email: string;
  phone: string;
  message: string;
  consent: boolean;
};

const EMPTY: Values = {
  name: "",
  school: "",
  pupils: "",
  email: "",
  phone: "",
  message: "",
  consent: false,
};

// Where the cursor goes when a request fails: the first problem, in page order. A problem with the
// pair (neither given) lands on the email box.
const FOCUS_ORDER: ConsultField[] = [
  "name",
  "school",
  "contact",
  "email",
  "phone",
  "pupils",
  "message",
  "consent",
];
const FIELD_ID: Record<ConsultField, string> = {
  name: "consult-name",
  school: "consult-school",
  pupils: "consult-pupils",
  contact: "consult-email",
  email: "consult-email",
  phone: "consult-phone",
  message: "consult-message",
  consent: "consult-consent",
};

const inputClass =
  "mt-2 min-h-12 w-full rounded-control border border-ink bg-paper px-4 text-body";
const optionClass =
  "flex min-h-11 cursor-pointer items-center gap-4 border-t border-rule py-2 text-body";
const hintClass = "mt-1 max-w-[var(--measure)] text-small text-ink-muted";
const buttonPrimary =
  "inline-flex min-h-11 items-center rounded-control bg-orange px-6 text-body font-medium text-ink disabled:opacity-60";

export function ConsultForm({ kind = "general" }: { kind?: ConsultKind }) {
  const erp = kind === "school-erp";
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "done">("idle");
  const [notice, setNotice] = useState("");
  // Once a first attempt has failed, an error clears as soon as its field is fixed.
  const [attempted, setAttempted] = useState(false);
  const [trap, setTrap] = useState("");
  const startedAt = useRef(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // When the thank-you message replaces the form, move focus to it so screen readers announce it.
  useEffect(() => {
    if (status === "done") headingRef.current?.focus();
  }, [status]);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (!attempted) return;
    // Keep only the errors already on screen that are still wrong: fixing a field clears its
    // message at once, and typing in one field never makes a new error appear in another.
    const result = validate({ ...next, kind });
    setErrors((shown) => {
      if (result.ok) return {};
      const still: FieldErrors = {};
      for (const field of Object.keys(shown) as ConsultField[]) {
        const message = result.errors[field];
        if (message) still[field] = message;
      }
      return still;
    });
  };

  function showErrors(found: FieldErrors) {
    setErrors(found);
    const first = FOCUS_ORDER.find((field) => found[field]);
    if (first) document.getElementById(FIELD_ID[first])?.focus();
  }

  async function send() {
    const result = validate({ ...values, kind });
    if (!result.ok) {
      setAttempted(true);
      showErrors(result.errors);
      return;
    }
    setErrors({});
    setStatus("sending");
    setNotice("");
    try {
      const response = await fetch("/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          kind,
          website: trap,
          elapsedMs: Date.now() - startedAt.current,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        fields?: FieldErrors;
      };
      if (response.ok && data.ok) {
        setStatus("done");
        return;
      }
      if (response.status === 422 && data.fields) {
        setAttempted(true);
        showErrors(data.fields);
        setStatus("idle");
        return;
      }
      setNotice(
        response.status === 429
          ? "Too many requests from this connection. Please try again later, or use the contact details in the Menu."
          : "We could not send your request. What you typed is still here. Please try again, or use the contact details in the Menu.",
      );
      setStatus("error");
    } catch {
      setNotice(
        "We could not reach the server. What you typed is still here. Check your connection and try again, or use the contact details in the Menu.",
      );
      setStatus("error");
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    void send();
  }

  // The registered name is the same as the trading name, so only say "trading as" when they differ.
  const entity =
    privacy.legalEntity && privacy.legalEntity !== site.name
      ? `${privacy.legalEntity}, trading as ${site.name}`
      : site.name;
  const retention = privacy.retentionEnquiries ?? "for no longer than we need to deal with your request";

  if (status === "done") {
    const email = values.email.trim();
    const phone = values.phone.trim();
    const how =
      email && phone ? `by email to ${email} or on ${phone}` : email ? `by email to ${email}` : `on ${phone}`;
    return (
      <div role="status" className="border-t border-ink pt-8">
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-title font-semibold focus:outline-none"
        >
          Thank you{values.name ? `, ${values.name.split(" ")[0]}` : ""}.
        </h3>
        <p className="mt-4 max-w-[var(--measure)] text-body">
          We have your request. We will reply within {site.consultReply}, {how}, to agree a time to{" "}
          {erp ? "show you the School ERP" : "talk"}. If you do not hear from us by then, use the contact details in the Menu.
        </p>
      </div>
    );
  }

  const fieldError = (field: ConsultField) =>
    errors[field] ? (
      <p id={`err-${field}`} role="alert" className="mt-2 text-small font-medium">
        Problem: {errors[field]}
      </p>
    ) : null;
  const invalid = (field: ConsultField) => (errors[field] ? "border-2" : "");
  const describedBy = (...ids: Array<string | false | undefined>) =>
    ids.filter(Boolean).join(" ") || undefined;
  const pairInvalid = errors.contact ? true : undefined;

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Consultation request">
      {/* Honeypot: hidden from people, tempting to scripts. */}
      <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={trap}
            onChange={(e) => setTrap(e.target.value)}
          />
        </label>
      </div>

      <div>
        <label htmlFor="consult-name" className="text-body font-medium">
          Your name
        </label>
        <input
          id="consult-name"
          type="text"
          autoComplete="name"
          required
          maxLength={100}
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describedBy(errors.name && "err-name")}
          className={`${inputClass} ${invalid("name")}`}
        />
        {fieldError("name")}
      </div>

      {erp ? (
        <div className="mt-6">
          <label htmlFor="consult-school" className="text-body font-medium">
            Your school
          </label>
          <input
            id="consult-school"
            type="text"
            autoComplete="organization"
            required
            maxLength={120}
            value={values.school}
            onChange={(e) => set("school", e.target.value)}
            aria-invalid={errors.school ? true : undefined}
            aria-describedby={describedBy(errors.school && "err-school")}
            className={`${inputClass} ${invalid("school")}`}
          />
          {fieldError("school")}
        </div>
      ) : null}

      <fieldset className="m-0 mt-6 min-w-0 border-0 p-0">
        <legend className="p-0 text-body font-medium">How can we reach you?</legend>
        <p id="hint-contact" className={hintClass}>
          Give an email address, a phone number, or both.
        </p>
        {fieldError("contact")}

        <div className="mt-4">
          <label htmlFor="consult-email" className="text-body">
            Email address
          </label>
          <input
            id="consult-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={errors.email || pairInvalid ? true : undefined}
            aria-describedby={describedBy(
              "hint-contact",
              errors.contact && "err-contact",
              errors.email && "err-email",
            )}
            className={`${inputClass} ${invalid("email")}`}
          />
          {fieldError("email")}
        </div>

        <div className="mt-4">
          <label htmlFor="consult-phone" className="text-body">
            Phone number <span className="text-ink-muted">(calls and WhatsApp)</span>
          </label>
          <input
            id="consult-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={30}
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
            aria-invalid={errors.phone || pairInvalid ? true : undefined}
            aria-describedby={describedBy(
              "hint-contact",
              errors.contact && "err-contact",
              errors.phone && "err-phone",
            )}
            className={`${inputClass} ${invalid("phone")}`}
          />
          {fieldError("phone")}
        </div>
      </fieldset>

      {erp ? (
        <div className="mt-6">
          <label htmlFor="consult-pupils" className="text-body font-medium">
            How many pupils? <span className="font-normal text-ink-muted">(optional)</span>
          </label>
          <select
            id="consult-pupils"
            value={values.pupils}
            onChange={(e) => set("pupils", e.target.value)}
            aria-invalid={errors.pupils ? true : undefined}
            aria-describedby={describedBy(errors.pupils && "err-pupils")}
            className={`${inputClass} ${invalid("pupils")}`}
          >
            <option value="">Choose one</option>
            {PUPIL_RANGES.map((range) => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </select>
          {fieldError("pupils")}
        </div>
      ) : null}

      <div className="mt-6">
        <label htmlFor="consult-message" className="text-body font-medium">
          {erp ? "What should it fix first?" : "What do you need?"}
          {erp ? <span className="font-normal text-ink-muted"> (optional)</span> : null}
        </label>
        <p id="hint-message" className={hintClass}>
          {erp
            ? "For example fees, results or admissions. A sentence is enough."
            : "A few sentences is enough: who you are, what you need and when."}
        </p>
        <textarea
          id="consult-message"
          rows={erp ? 3 : 4}
          required={!erp}
          maxLength={2000}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describedBy("hint-message", errors.message && "err-message")}
          className={`${inputClass} py-3 ${invalid("message")}`}
        />
        {fieldError("message")}
      </div>

      <p className="mt-8 max-w-[var(--measure)] text-small text-ink-muted">
        {entity} uses your details only to reply to this request, and keeps them {retention}. Our
        email and hosting providers process them for us, some outside Malawi. Your rights and how to
        complain are in the{" "}
        <a
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-cobalt underline underline-offset-4"
        >
          Privacy Notice (opens in a new tab)
        </a>
        .
      </p>

      <label className={`${optionClass} mt-4 border-b`}>
        <input
          id="consult-consent"
          type="checkbox"
          className="h-6 w-6 shrink-0 accent-ink"
          checked={values.consent}
          onChange={(e) => set("consent", e.target.checked)}
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={errors.consent ? "err-consent" : undefined}
        />
        <span>I agree that {site.name} may use my details to reply to this request.</span>
      </label>
      {fieldError("consent")}

      {status === "error" ? (
        <p role="alert" className="mt-6 max-w-[var(--measure)] text-body font-medium">
          {notice}
        </p>
      ) : null}

      <div className="mt-8">
        <button type="submit" className={buttonPrimary} disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Send request"}
        </button>
        <p className="mt-4 max-w-[var(--measure)] text-small text-ink-muted">
          What happens next: we read your request and reply within {site.consultReply} to agree a
          time to {erp ? "show you the School ERP" : "talk"}.
        </p>
      </div>
    </form>
  );
}
