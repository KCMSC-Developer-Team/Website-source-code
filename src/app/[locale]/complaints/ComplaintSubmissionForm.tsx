"use client";

import { useEffect, useRef, useState } from "react";
import {
  CATEGORY_LABELS,
  COMPLAINT_CATEGORIES,
} from "@/lib/complaint-config";

const fieldClass = "h2-input";

const STEPS = ["Read the rules", "Write your complaint", "Save your reference ID"];

type Errors = Partial<Record<"category" | "subject" | "description", string>>;

function Steps({ current }: { current: number }) {
  return (
    <ol className="h2-steps" aria-label="Progress">
      {STEPS.map((label, index) => (
        <li key={label} aria-current={index === current ? "step" : undefined} className={index < current ? "is-done" : undefined}>
          <span>{index < current ? "✓" : index + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}

function scrollToForm() {
  // Wait for the next step to render before measuring where to scroll.
  requestAnimationFrame(() => document.getElementById("complaint-form")?.scrollIntoView({ behavior: "smooth" }));
}

export function ComplaintSubmissionForm({ locale }: { locale: "en" | "bn" }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [referenceId, setReferenceId] = useState("");
  const [started, setStarted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [length, setLength] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [copied, setCopied] = useState(false);

  // Nothing is saved on the device (it may be shared), so warn before typed text is lost.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function validate(form: HTMLFormElement) {
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const next: Errors = {};
    if (!text("category")) next.category = "Choose a category.";
    if (text("subject").length < 5) next.subject = "Write a subject of at least 5 characters.";
    if (text("description").length < 20) next.description = "Describe what happened in at least 20 characters.";
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return !first;
  }

  function clearError(name: keyof Errors) {
    setErrors((current) => (current[name] ? { ...current, [name]: undefined } : current));
  }

  function reset() {
    setErrors({});
    setLength(0);
    setDirty(false);
    setError("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setReferenceId("");

    const form = event.currentTarget;
    if (!validate(form)) return;

    setBusy(true);
    try {
      const response = await fetch("/api/complaints", {
        method: "POST",
        body: new FormData(form),
      });
      const result = (await response.json()) as { referenceId?: string; error?: string };
      if (!response.ok || !result.referenceId) {
        throw new Error(result.error || "Unable to submit your complaint.");
      }
      setReferenceId(result.referenceId);
      formRef.current?.reset();
      reset();
      setCopied(false);
      scrollToForm();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to submit your complaint.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (referenceId) {
    return (
      <section aria-live="polite">
        <Steps current={2} />
        <div className="h2-card h2-panel">
        <p className="h2-kicker">
          Submission complete
        </p>
        <h2>
          Thank You for Sharing Your Concern
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#4f5952]">
          Your complaint has been successfully submitted for administrative review.
          We appreciate you taking the time to bring this matter to our attention.
        </p>
        <div className="mt-6 border-l-4 border-[#176b45] bg-white px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#69716b]">
            Complaint reference ID
          </p>
          <p className="h2-ref select-all">
            {referenceId}
          </p>
          <p className="mt-2 text-xs leading-5 text-[#69716b]">
            Please keep this reference ID for your records. It does not reveal your identity.
          </p>
          <button
            type="button"
            className="h2-link"
            onClick={() => navigator.clipboard?.writeText(referenceId).then(() => setCopied(true), () => {})}
          >
            {copied ? "Copied ✓" : "Copy ID"}
          </button>
          <p className="mt-2 text-xs leading-5 text-[#69716b]">It is not shown again after you leave this page.</p>
        </div>
        <button
          type="button"
          onClick={() => setReferenceId("")}
          className="h2-pill mt-6"
        >
          Submit another complaint
        </button>
        </div>
      </section>
    );
  }

  // The form stays mounted while the rules are re-read, so typed text is kept.
  const rules = !started && (
      <section aria-labelledby="complaint-terms-heading">
        <Steps current={0} />
        <div className="h2-card h2-panel">
          <p className="h2-kicker">
            Review before continuing
          </p>
          <h2 id="complaint-terms-heading">
            Reporting Rules and Terms
          </h2>
          <ul>
            <li>Describe what happened clearly, factually, and in your own words.</li>
            <li>Include the date, location, and relevant roles when you know them.</li>
            <li>Clearly distinguish your personal experience from information you heard from others.</li>
            <li>Do not include unsupported accusations, insults, offensive language, or unnecessary personal information.</li>
            <li>Formal language and supporting evidence are not required.</li>
            <li>Do not submit a complaint on behalf of someone else without clearly stating that fact.</li>
          </ul>
        </div>

        <div className="h2-card h2-panel">
          <h3>Privacy and submission terms</h3>
          <p>
            This form does not request your name, phone number, email address,
            account identity, student ID, or registration ID. Complaint records
            are available only to authorized administrators. Standard hosting and
            security systems may process technical request data to protect the
            service, but that data is not added to the complaint record. Absolute
            anonymity cannot be guaranteed across every external network or device.
          </p>
          <p>
            By continuing, you confirm that the information you provide is accurate
            to the best of your knowledge and that you will avoid unnecessary
            personal information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setStarted(true);
            scrollToForm();
          }}
          className="h2-pill w-full sm:w-auto"
        >
          I Understand — Start Anonymous Complaint
        </button>
      </section>
  );

  return (
    <>
    {rules}
    <div hidden={!started}>
    <Steps current={1} />
    <form ref={formRef} onSubmit={submit} onInput={() => setDirty(true)} className="h2-card h2-panel space-y-5 sm:space-y-6" noValidate>
      <div className="h2-form-top">
        <p>Fields marked <span className="text-[#9a2f24]">*</span> are required.</p>
        <button type="button" className="h2-link" onClick={() => { setStarted(false); scrollToForm(); }}>
          ← Read the rules again
        </button>
      </div>
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        <label className="text-sm font-medium text-[#303830]">
          Complaint Category <span className="text-[#9a2f24]">*</span>
          <select name="category" required defaultValue="" className={fieldClass} aria-invalid={!!errors.category} onChange={() => clearError("category")}>
            <option value="" disabled>Select a category</option>
            {COMPLAINT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
          {errors.category && <span role="alert" className="h2-error">{errors.category}</span>}
        </label>

        <label className="text-sm font-medium text-[#303830]">
          Complaint Subject <span className="text-[#9a2f24]">*</span>
          <input name="subject" required minLength={5} maxLength={160} placeholder="A short title" className={fieldClass} aria-invalid={!!errors.subject} onChange={() => clearError("subject")} />
          {errors.subject && <span role="alert" className="h2-error">{errors.subject}</span>}
        </label>
      </div>

      <label className="block text-sm font-medium text-[#303830]">
        Detailed Description <span className="text-[#9a2f24]">*</span>
        <textarea
          name="description"
          required
          minLength={20}
          maxLength={5000}
          rows={7}
          placeholder="What happened, when and where?"
          className={fieldClass}
          aria-invalid={!!errors.description}
          onChange={(event) => {
            setLength(event.target.value.trim().length);
            if (event.target.value.trim().length >= 20) clearError("description");
          }}
          aria-describedby="description-help"
        />
        <span id="description-help" className="mt-2 block text-xs font-normal leading-5 text-[#69716b]">
          Describe the incident factually. A minimum of 20 characters is required.
          <span className="float-right">
            {length < 20 ? `${20 - length} more needed` : `${length} / 5000`}
          </span>
        </span>
        {errors.description && <span role="alert" className="h2-error">{errors.description}</span>}
      </label>

      <details className="h2-optional">
        <summary>
          Add more details <span>Optional: place, date, people involved</span>
        </summary>
        <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        <label className="text-sm font-medium text-[#303830]">
          Location / Department
          <input name="locationDepartment" maxLength={180} className={fieldClass} />
        </label>
        <label className="text-sm font-medium text-[#303830]">
          Date of Incident
          <input
            name="incidentDate"
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            className={fieldClass}
          />
        </label>
      </div>

      <label className="block text-sm font-medium text-[#303830]">
        Relevant People or Positions Involved
        <textarea name="involvedPeople" maxLength={1000} rows={3} className={fieldClass} />
      </label>

      <label className="block text-sm font-medium text-[#303830]">
        Additional Information
        <textarea name="additionalInfo" maxLength={2000} rows={4} className={fieldClass} />
      </label>
        </div>
      </details>

      {error ? (
        <p role="alert" className="rounded-lg border border-[#e5bcb5] bg-[#fff7f5] px-4 py-3 text-sm text-[#82291f]">
          {error}
        </p>
      ) : null}

      <div className="border-t border-[#d9d8cf] pt-5 sm:pt-6">
        <button
          type="submit"
          disabled={busy}
          className="h2-pill w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {busy ? "Submitting securely…" : "Submit Anonymous Complaint"}
        </button>
        <p className="mt-3 text-xs leading-5 text-[#69716b]">
          No account or contact information is required. Please avoid including unnecessary personal information.
        </p>
      </div>
    </form>
    </div>
    </>
  );
}
