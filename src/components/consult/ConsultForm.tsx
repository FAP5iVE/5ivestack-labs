"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { privacy } from "@/content/privacy";
import { site } from "@/content/site";
import { validate, type ConsultField, type FieldErrors } from "@/lib/consult";

/*
  Consultation form (decisions D-40 to D-42, shortened in D-82): one screen, three questions
  (name, phone, what you need) and the consent box. We reply by phone or WhatsApp, so no email
  address is asked for. Plain controls at 44px or more, 16px or larger text (no iOS zoom), errors
  stated in words (not colour alone). The server re-validates everything; this component only
  gives quick feedback.
*/

type Values = {
  name: string;
  phone: string;
  message: string;
  consent: boolean;
};

const EMPTY: Values = { name: "", phone: "", message: "", consent: false };

const inputClass =
  "mt-2 min-h-12 w-full rounded-control border border-ink bg-paper px-4 text-body";
const optionClass =
  "flex min-h-11 cursor-pointer items-center gap-4 border-t border-rule py-2 text-body";
const buttonPrimary =
  "inline-flex min-h-11 items-center rounded-control bg-orange px-6 text-body font-medium text-ink disabled:opacity-60";

export function ConsultForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "done">("idle");
  const [notice, setNotice] = useState("");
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

  const set = <K extends keyof Values>(key: K, value: Values[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  async function send() {
    const result = validate(values);
    if (!result.ok) {
      setErrors(result.errors);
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
        setErrors(data.fields);
        setStatus("idle");
        return;
      }
      setNotice(
        response.status === 429
          ? "Too many requests from this connection. Please try again later, or use the contact details in the Menu."
          : "We could not send your request. Please try again, or use the contact details in the Menu.",
      );
      setStatus("error");
    } catch {
      setNotice(
        "We could not reach the server. Check your connection and try again, or use the contact details in the Menu.",
      );
      setStatus("error");
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    void send();
  }

  const entity = privacy.legalEntity
    ? `${privacy.legalEntity}, trading as ${site.name}`
    : site.name;
  const retention = privacy.retentionEnquiries ?? "for no longer than we need to deal with your request";

  if (status === "done") {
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
          We have your request and will call or message you on {values.phone}. If you do not hear
          from us within a working day, use the contact details in the Menu.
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
          aria-describedby={errors.name ? "err-name" : undefined}
          className={`${inputClass} ${invalid("name")}`}
        />
        {fieldError("name")}
      </div>

      <div className="mt-6">
        <label htmlFor="consult-phone" className="text-body font-medium">
          Phone number{" "}
          <span className="font-normal text-ink-muted">(we call or message you on WhatsApp)</span>
        </label>
        <input
          id="consult-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          maxLength={30}
          value={values.phone}
          onChange={(e) => set("phone", e.target.value)}
          aria-invalid={errors.phone ? true : undefined}
          aria-describedby={errors.phone ? "err-phone" : undefined}
          className={`${inputClass} ${invalid("phone")}`}
        />
        {fieldError("phone")}
      </div>

      <div className="mt-6">
        <label htmlFor="consult-message" className="text-body font-medium">
          What do you need? A few sentences is enough.
        </label>
        <textarea
          id="consult-message"
          rows={5}
          required
          maxLength={2000}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "err-message" : undefined}
          className={`${inputClass} py-3 ${invalid("message")}`}
        />
        {fieldError("message")}
      </div>

      <p className="mt-8 max-w-[var(--measure)] text-small text-ink-muted">
        <strong className="font-medium text-ink">How we use your details.</strong> {entity} will
        use what you enter only to reply to your request. Our lawful basis is your request and
        your consent. We keep your details {retention}. Our hosting and email providers process
        them for us, some outside Malawi. You can access, correct or delete your data, withdraw
        consent at any time, and complain to the Malawi Communications Regulatory Authority. Read
        the full{" "}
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
          type="checkbox"
          className="h-6 w-6 shrink-0 accent-ink"
          checked={values.consent}
          onChange={(e) => set("consent", e.target.checked)}
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={errors.consent ? "err-consent" : undefined}
        />
        <span>
          I have read the Privacy Notice and agree that {site.name} may use my details to reply to
          this request.
        </span>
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
      </div>
    </form>
  );
}
