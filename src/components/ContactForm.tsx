"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

const INPUT_CLS =
  "w-full rounded-xl border border-white/10 bg-[#09090B] px-4 py-3 text-sm text-[#F4F4F5] placeholder-[#71717A] outline-none transition focus:border-[#8B5CF6]";
const LABEL_CLS =
  "mb-1.5 block text-[11px] font-semibold tracking-[0.14em] text-[#A1A1AA] uppercase";

export default function ContactForm({ fallbackEmail }: { fallbackEmail: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    budget: "",
    message: "",
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setFeedback("");

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; message?: string };

      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Something went wrong. Please email directly.");
        return;
      }

      setStatus("sent");
      setFeedback(data.message || "Your inquiry has been sent. We'll reply soon.");
      setForm({ name: "", email: "", company: "", budget: "", message: "" });
    } catch {
      setStatus("error");
      setFeedback(`Network error. Email directly at ${fallbackEmail}`);
    }
  };

  if (status === "sent") {
    return (
      <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-[24px] border border-white/[0.08] bg-[#121216] p-10 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#8B5CF6]/20 text-[#A78BFA]">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <h3 className="mt-4 font-display text-xl font-bold text-[#F4F4F5]">Message Sent</h3>
        <p className="mt-2 max-w-sm text-xs text-[#A1A1AA]">{feedback}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="btn-neon-cyan mt-6 px-5 py-2.5 text-xs"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-[24px] border border-white/[0.08] bg-[#121216] p-6 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={LABEL_CLS}>
            Name *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className={INPUT_CLS}
          />
        </div>

        <div>
          <label htmlFor="contact-email" className={LABEL_CLS}>
            Email *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            placeholder="you@brand.com"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-company" className={LABEL_CLS}>
            Brand / Agency
          </label>
          <input
            id="contact-company"
            type="text"
            placeholder="Optional"
            value={form.company}
            onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
            className={INPUT_CLS}
          />
        </div>

        <div>
          <label htmlFor="contact-budget" className={LABEL_CLS}>
            Budget
          </label>
          <select
            id="contact-budget"
            value={form.budget}
            onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
            className={INPUT_CLS}
          >
            <option value="">Select range...</option>
            <option value="Under $500">Under $500</option>
            <option value="$500 - $1,500">$500 - $1,500</option>
            <option value="$1,500 - $5,000">$1,500 - $5,000</option>
            <option value="$5,000+">$5,000+</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className={LABEL_CLS}>
          Message *
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          placeholder="Tell us about your campaign, video integration, or collaboration..."
          value={form.message}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          className={`${INPUT_CLS} resize-y`}
        />
      </div>

      {status === "error" && (
        <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {feedback}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="btn-neon-primary w-full py-3.5 text-sm disabled:opacity-60"
      >
        {status === "sending" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send Inquiry
          </>
        )}
      </button>
    </form>
  );
}
