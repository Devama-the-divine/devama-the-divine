"use client";

import { useState } from "react";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("");
  const [orderRef, setOrderRef] = useState("");
  const [replyMode, setReplyMode] = useState("Email");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || message.trim().length < 5) {
      setError("Please fill in your name, email, and a short message.");
      return;
    }
    setError(null);
    setSubmitted(true);
    setName("");
    setEmail("");
    setPhone("");
    setTopic("");
    setOrderRef("");
    setMessage("");
  };

  if (submitted) {
    return (
      <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-3xl border border-line bg-white p-8 text-center shadow-[0_8px_28px_-18px_rgba(22,18,16,0.14)]">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/25 text-xl text-maroon">
          ✓
        </span>
        <h3 className="mt-4 font-sans text-2xl font-bold text-ink">
          Message received
        </h3>
        <p className="mt-2 max-w-sm text-sm text-clay">
          Thank you for reaching out to Devama The Divine. Our support team
          typically responds within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 rounded-full bg-coal px-6 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-line/80 bg-white p-6 shadow-[0_8px_28px_-18px_rgba(22,18,16,0.12)] sm:p-8"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[11px] font-medium text-ink">
            Name
          </label>
          <input
            type="text"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl bg-sand/65 px-4 py-2.5 text-xs text-ink outline-none placeholder:text-clay/65 ring-1 ring-transparent transition-all focus:bg-white focus:ring-gold-deep"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-medium text-ink">
            Email
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-sand/65 px-4 py-2.5 text-xs text-ink outline-none placeholder:text-clay/65 ring-1 ring-transparent transition-all focus:bg-white focus:ring-gold-deep"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-medium text-ink">
            Phone Number
          </label>
          <input
            type="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl bg-sand/65 px-4 py-2.5 text-xs text-ink outline-none placeholder:text-clay/65 ring-1 ring-transparent transition-all focus:bg-white focus:ring-gold-deep"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-medium text-ink">
            Select Topic
          </label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full rounded-xl bg-sand/65 px-4 py-2.5 text-xs text-ink outline-none ring-1 ring-transparent transition-all focus:bg-white focus:ring-gold-deep"
          >
            <option value="">Choose a topic…</option>
            <option value="order">Order &amp; Delivery</option>
            <option value="product">Product &amp; Authenticity</option>
            <option value="guidance">Ritual Guidance</option>
            <option value="returns">Returns &amp; Refunds</option>
            <option value="other">Other Enquiry</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-medium text-ink">
            Order Number (optional)
          </label>
          <input
            type="text"
            placeholder="e.g. #1001"
            value={orderRef}
            onChange={(e) => setOrderRef(e.target.value)}
            className="w-full rounded-xl bg-sand/65 px-4 py-2.5 text-xs text-ink outline-none placeholder:text-clay/65 ring-1 ring-transparent transition-all focus:bg-white focus:ring-gold-deep"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-medium text-ink">
            Preferred Reply
          </label>
          <select
            value={replyMode}
            onChange={(e) => setReplyMode(e.target.value)}
            className="w-full rounded-xl bg-sand/65 px-4 py-2.5 text-xs text-ink outline-none ring-1 ring-transparent transition-all focus:bg-white focus:ring-gold-deep"
          >
            <option value="Email">Email</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Phone">Phone Call</option>
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label className="mb-1.5 block text-[11px] font-medium text-ink">
          Message / Special Requests
        </label>
        <textarea
          rows={4}
          placeholder="Anything else we should know?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full resize-none rounded-xl bg-sand/65 px-4 py-3 text-xs text-ink outline-none placeholder:text-clay/65 ring-1 ring-transparent transition-all focus:bg-white focus:ring-gold-deep"
        />
      </div>

      {error && (
        <p className="mt-3 text-xs font-medium text-terracotta">{error}</p>
      )}

      {/* Pill Submit + Matching Circle Arrow */}
      <div className="mt-5 flex items-center gap-2">
        <button
          type="submit"
          className="btn-sheen rounded-full bg-coal px-7 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-maroon"
        >
          Send Message
        </button>
        <button
          type="submit"
          aria-label="Send message"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-coal text-sm text-cream transition-colors hover:bg-maroon"
        >
          ↗
        </button>
      </div>
    </form>
  );
}
