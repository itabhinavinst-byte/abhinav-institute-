import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useContent } from '../store/contentStore';
import { MagneticButton } from './Effects';
import type { EnquiryType } from '../types/content';

const ENQUIRY_TYPES: EnquiryType[] = [
  'Apprenticeship',
  'Skill Development',
  'CSR',
  'Corporate Partnership',
  'Other',
];

export const EnquiryForm: React.FC<{
  defaultType?: EnquiryType;
  defaultSubject?: string;
  sourcePage?: string;
  compact?: boolean;
}> = ({ defaultType = 'Apprenticeship', defaultSubject = '', sourcePage = 'Contact', compact = false }) => {
  const { submitEnquiry, showToast } = useContent();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    mobile_number: '',
    city: '',
    enquiry_type: defaultType,
    subject: defaultSubject,
    message: '',
    consent: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.full_name.trim() || form.full_name.trim().length < 2) {
      next.full_name = 'Enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!/^[0-9+\-\s]{10,15}$/.test(form.mobile_number.trim())) {
      next.mobile_number = 'Enter a valid 10-digit mobile number.';
    }
    if (!form.message.trim() || form.message.trim().length < 8) {
      next.message = 'Provide a brief description of your inquiry.';
    }
    if (!form.consent) {
      next.consent = 'Please confirm consent so AITM can respond to your inquiry.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await submitEnquiry({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        mobile_number: form.mobile_number.trim(),
        city: form.city.trim(),
        enquiry_type: form.enquiry_type,
        subject: form.subject.trim() || `${form.enquiry_type} Inquiry`,
        message: form.message.trim(),
        sourcePage,
      });
      setSubmitted(true);
      showToast('Enquiry submitted. Our team will contact you shortly.', 'success');
      setForm({
        full_name: '',
        email: '',
        mobile_number: '',
        city: '',
        enquiry_type: defaultType,
        subject: defaultSubject,
        message: '',
        consent: false,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-[#F8F7F5] border border-[#1A2545]/15 p-8 rounded-[3px] text-center space-y-4">
        <CheckCircle2 className="w-10 h-10 text-[#E1601C] mx-auto" />
        <h3 className="font-display text-2xl font-bold text-[#1A2545]">ENQUIRY RECORDED</h3>
        <p className="text-sm text-[#1C1C1A] max-w-md mx-auto">
          Thank you for contacting Abhinav Institute of Technology & Management. Our counselling and corporate team will respond during working hours.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="inline-flex items-center px-5 py-2.5 border border-[#1A2545] text-[#1A2545] text-xs font-medium uppercase tracking-[0.12em] rounded-[3px] hover:bg-[#1A2545] hover:text-white transition-colors"
        >
          Submit Another Inquiry
        </button>
      </div>
    );
  }

  const inputBase =
    'w-full px-3.5 py-3 bg-white border border-[#1A2545]/20 rounded-[3px] text-sm text-[#1C1C1A] placeholder:text-[#6B7080]/70 focus:border-[#E1601C] focus:outline-none transition-colors';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}>
        <div>
          <label htmlFor="full_name" className="block text-xs font-medium uppercase tracking-[0.12em] text-[#1A2545] mb-1.5">
            Full Name *
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            placeholder="Sameer Patil"
            className={inputBase}
            required
          />
          {errors.full_name && (
            <p className="mt-1 text-xs text-[#E1601C] flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errors.full_name}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="mobile_number" className="block text-xs font-medium uppercase tracking-[0.12em] text-[#1A2545] mb-1.5">
            Mobile Number *
          </label>
          <input
            id="mobile_number"
            name="mobile_number"
            type="tel"
            value={form.mobile_number}
            onChange={(e) => setForm({ ...form, mobile_number: e.target.value })}
            placeholder="9*********"
            className={inputBase}
            required
          />
          {errors.mobile_number && (
            <p className="mt-1 text-xs text-[#E1601C] flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errors.mobile_number}</span>
            </p>
          )}
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}>
        <div>
          <label htmlFor="email" className="block text-xs font-medium uppercase tracking-[0.12em] text-[#1A2545] mb-1.5">
            Email Address *
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="sameer.patil@example.com"
            className={inputBase}
            required
          />
          {errors.email && (
            <p className="mt-1 text-xs text-[#E1601C] flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="city" className="block text-xs font-medium uppercase tracking-[0.12em] text-[#1A2545] mb-1.5">
            City
          </label>
          <input
            id="city"
            name="city"
            type="text"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="Thane / Pune / Mumbai"
            className={inputBase}
          />
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}>
        <div>
          <label htmlFor="enquiry_type" className="block text-xs font-medium uppercase tracking-[0.12em] text-[#1A2545] mb-1.5">
            Enquiry Type *
          </label>
          <select
            id="enquiry_type"
            name="enquiry_type"
            value={form.enquiry_type}
            onChange={(e) => setForm({ ...form, enquiry_type: e.target.value as EnquiryType })}
            className={inputBase}
          >
            {ENQUIRY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="subject" className="block text-xs font-medium uppercase tracking-[0.12em] text-[#1A2545] mb-1.5">
            Subject
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="General Inquiry"
            className={inputBase}
          />
        </div>
      </div>

      <div>
        <label htmlFor="message" className="block text-xs font-medium uppercase tracking-[0.12em] text-[#1A2545] mb-1.5">
          Message *
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="How can we help you?"
          className={inputBase}
          required
        />
        {errors.message && (
          <p className="mt-1 text-xs text-[#E1601C] flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errors.message}</span>
          </p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#6B7080]">
          <input
            type="checkbox"
            checked={form.consent}
            onChange={(e) => setForm({ ...form, consent: e.target.checked })}
            className="mt-0.5 accent-[#E1601C] w-4 h-4 shrink-0"
          />
          <span>
            I authorize Abhinav Institute of Technology & Management (AITM) to contact me via phone, email or WhatsApp regarding my inquiry.
          </span>
        </label>
        {errors.consent && (
          <p className="mt-1 text-xs text-[#E1601C] flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errors.consent}</span>
          </p>
        )}
      </div>

      <div className="pt-2">
        <MagneticButton type="submit" variant="primary" disabled={submitting}>
          {submitting ? 'Sending...' : 'Send Message'}
        </MagneticButton>
      </div>
    </form>
  );
};
