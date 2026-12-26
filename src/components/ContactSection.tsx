import React, {useState} from 'react';
import {AlertCircle, Check, Copy, Send} from 'lucide-react';

interface ContactSectionProps {
  emailAddress: string;
}

const INQUIRY_TOPICS = [
  'Music Collaboration',
  'Booking & Events',
  'App & Web Project',
  'General Inquiry',
];

const fieldClass =
  'w-full rounded-xl border border-[rgba(255,255,255,0.14)] bg-[#0D0D0D] px-4 py-3 text-sm text-[#F2F2F2] placeholder:text-[#707070]/70 transition-colors focus:border-[#F2F2F2] focus:outline-none';

export const ContactSection: React.FC<ContactSectionProps> = ({emailAddress}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(INQUIRY_TOPICS[0]);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const [receiptId, setReceiptId] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${emailAddress}`;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, email, topic, message}),
      });
      const data = (await response.json()) as {
        success?: boolean;
        receiptId?: string;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.success) {
        setStatus('error');
        setFeedback(data.error ?? 'Unable to send inquiry. Please try again.');
        return;
      }

      setStatus('success');
      setFeedback(data.message ?? 'Your message has been received.');
      setReceiptId(data.receiptId ?? '');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback('Connection issue while sending. Please email directly.');
    }
  };

  return (
    <section
      id="contact"
      className="border-t border-[rgba(255,255,255,0.09)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col lg:col-span-5">
            <p className="eyebrow">
              <span className="text-[#F2F2F2]">04</span> / Contact
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[0.98] text-[#F2F2F2]">
              Collaborations &amp; Inquiries
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A8A8A8] sm:text-base">
              Reach out directly for music collaborations, licensing, visual sound design, or software inquiries.
            </p>

            <div className="mt-9 border-t border-[rgba(255,255,255,0.09)] pt-6">
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow">Direct Gmail</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#707070] transition-colors hover:text-[#F2F2F2]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={`mailto:${emailAddress}`}
                className="mt-3 block break-all text-lg font-medium text-[#F2F2F2] transition-colors hover:text-[#F2F2F2]"
              >
                {emailAddress}
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="surface-panel space-y-5 rounded-2xl p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="eyebrow mb-2 block">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Mercer"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="eyebrow mb-2 block">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={fieldClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-topic" className="eyebrow mb-2 block">
                  Inquiry topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className={fieldClass}
                >
                  {INQUIRY_TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="eyebrow mb-2 block">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about your track, event, or project"
                  className={`${fieldClass} resize-y`}
                />
              </div>

              {status === 'error' && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[rgba(229,72,77,0.4)] bg-[rgba(229,72,77,0.08)] px-4 py-3 text-xs text-[#F2F2F2]"
                >
                  <AlertCircle className="mt-0.5 w-4 h-4 shrink-0 text-[#E5484D]" />
                  <span>{feedback}</span>
                </div>
              )}

              {status === 'success' && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-[rgba(255,255,255,0.4)] bg-[rgba(255,255,255,0.08)] px-4 py-3 text-xs text-[#F2F2F2]"
                >
                  <Check className="mt-0.5 w-4 h-4 shrink-0 text-[#F2F2F2]" />
                  <div>
                    <span>{feedback}</span>
                    {receiptId && (
                      <span className="mt-1 block font-mono text-[11px] text-[#F2F2F2] tabular-nums">
                        Reference: {receiptId}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="btn-pill btn-pill--primary disabled:opacity-60"
                >
                  <span>{status === 'submitting' ? 'Sending...' : 'Send message'}</span>
                  <span className="arrow-disc">
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
