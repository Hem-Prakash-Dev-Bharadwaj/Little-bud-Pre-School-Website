import React, { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, Award } from 'lucide-react';

const REASONS = [
  'New Admission Enquiry',
  'Fee Structure & Timings',
  'Schedule Campus Visit',
  'Transport / Safety Query',
  'Parent-Teacher Meeting',
  'General Query'
];

export default function ContactSection({ branches = [], preselectedBranch = '' }) {
  const [form, setForm] = useState({
    parent_name: '',
    child_name: '',
    child_age: '',
    program: 'Play Group',
    branch_name: preselectedBranch || (branches[0]?.name || 'Naroda'),
    reason: 'New Admission Enquiry',
    phone: '',
    email: '',
    message: ''
  });
  const [status, setStatus] = useState({ loading: false, success: '', error: '' });

  const [submittedMailto, setSubmittedMailto] = useState('');

  useEffect(() => {
    if (preselectedBranch) {
      setForm((prev) => ({ ...prev, branch_name: preselectedBranch }));
    }
  }, [preselectedBranch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: '', error: '' });
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit enquiry');

      const subject = encodeURIComponent(`Little Bud Enquiry (${form.reason}) - ${form.branch_name} Branch`);
      const body = encodeURIComponent(
        `Parent Name: ${form.parent_name}\nChild Name: ${form.child_name} (Age: ${form.child_age || 'N/A'})\nProgram: ${form.program}\nBranch: ${form.branch_name}\nReason: ${form.reason}\nPhone: ${form.phone}\nEmail: ${form.email || 'N/A'}\nMessage: ${form.message || '-'}`
      );
      setSubmittedMailto(`mailto:littlebudpreschool@gmail.com?subject=${subject}&body=${body}`);

      setStatus({
        loading: false,
        success: 'Thank you! Your enquiry has been saved for littlebudpreschool@gmail.com & our Admin Panel. Our team will contact you shortly.',
        error: ''
      });
      setForm({
        parent_name: '',
        child_name: '',
        child_age: '',
        program: 'Play Group',
        branch_name: preselectedBranch || (branches[0]?.name || 'Naroda'),
        reason: 'New Admission Enquiry',
        phone: '',
        email: '',
        message: ''
      });
    } catch (err) {
      setStatus({ loading: false, success: '', error: err.message });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="px-3.5 py-1 rounded-full bg-sky-100 text-[#0288D1] text-xs font-extrabold uppercase tracking-wider">
          Connect With Us
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1A237E]">
          Contact &amp; Admission Enquiry
        </h1>
        <p className="text-slate-600 text-lg">
          Select your preferred Ahmedabad branch and reason for contacting us — we&apos;d love to welcome your family!
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Info Cards */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-gradient-to-br from-[#1A237E] to-[#3949AB] text-white rounded-3xl p-7 shadow-xl space-y-5">
            <h2 className="font-display text-2xl font-bold">Head Office &amp; Central Helpline</h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#FFD54F] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Little Bud Pre-School Head Center</div>
                  <div className="text-white/90">Raghuvir International School Campus, Near Gopal Chowk, Ahmedabad, Gujarat</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#FFD54F] shrink-0" />
                <div>
                  <div className="font-bold">+91 82002 48119 / +91 87992 39064</div>
                  <div className="text-white/80 text-xs">Admissions &amp; Parent Support</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#FFD54F] shrink-0" />
                <a href="mailto:littlebudpreschool@gmail.com" className="hover:text-[#FFD54F] underline">
                  littlebudpreschool@gmail.com
                </a>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#FFD54F] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">School &amp; Office Timing: 7:30 AM to 1:00 PM</div>
                  <div className="text-white/80 text-xs">Pre-School Classes: 8:30 AM to 1:00 PM (Mon – Sat)</div>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t border-white/15">
                <Award className="w-5 h-5 text-[#FFD54F] shrink-0" />
                <div className="text-xs font-bold">
                  Gujarat State Pre-Primary Affiliation No: GJ/AHM/U/2025/0462
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-amber-100 shadow-sm space-y-3">
            <h3 className="font-display text-xl font-bold text-[#1A237E]">Documents for Admission</h3>
            <ul className="space-y-2 text-sm text-slate-600 font-semibold">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" /> Child&apos;s Birth Certificate (Copy)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" /> 2 Passport Size Photos (Child &amp; Parents)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" /> Parent ID &amp; Address Proof
              </li>
            </ul>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-7 sm:p-8 shadow-lg border border-slate-100">
          <h2 className="font-display text-2xl font-bold text-[#1A237E] mb-6">Send an Enquiry</h2>

          {status.success && (
            <div className="mb-6 p-4 rounded-2xl bg-green-50 border border-green-200 text-green-800 font-bold text-sm space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{status.success}</span>
              </div>
              {submittedMailto && (
                <a
                  href={submittedMailto}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A237E] text-white text-xs font-bold hover:opacity-90"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Also Send Directly to littlebudpreschool@gmail.com</span>
                </a>
              )}
            </div>
          )}
          {status.error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 font-bold text-sm">
              {status.error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Parent Name *</label>
              <input
                type="text"
                required
                value={form.parent_name}
                onChange={(e) => setForm({ ...form, parent_name: e.target.value })}
                placeholder="e.g. Kiranbhai Patel"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#E91E63] focus:outline-none text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Child Name *</label>
              <input
                type="text"
                required
                value={form.child_name}
                onChange={(e) => setForm({ ...form, child_name: e.target.value })}
                placeholder="e.g. Aarav"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#E91E63] focus:outline-none text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Phone / WhatsApp *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98XXX XXXXX"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#E91E63] focus:outline-none text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Email (Optional)</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="parent@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#E91E63] focus:outline-none text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Preferred Branch / Region *</label>
              <select
                value={form.branch_name}
                onChange={(e) => setForm({ ...form, branch_name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#E91E63] focus:outline-none text-sm font-semibold bg-white"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Reason for Contact *</label>
              <select
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#E91E63] focus:outline-none text-sm font-semibold bg-white"
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Program</label>
              <select
                value={form.program}
                onChange={(e) => setForm({ ...form, program: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#E91E63] focus:outline-none text-sm font-semibold bg-white"
              >
                <option value="Play Group">Play Group</option>
                <option value="Nursery">Nursery</option>
                <option value="Junior KG">Junior KG</option>
                <option value="Senior KG">Senior KG</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Child&apos;s Age</label>
              <input
                type="text"
                value={form.child_age}
                onChange={(e) => setForm({ ...form, child_age: e.target.value })}
                placeholder="e.g. 3 Years"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#E91E63] focus:outline-none text-sm font-semibold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">Message / Questions</label>
              <textarea
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us anything specific you'd like to know..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#E91E63] focus:outline-none text-sm font-semibold"
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={status.loading}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#E91E63] to-[#F57C00] text-white font-bold shadow-lg hover:opacity-95 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-5 h-5" />
                <span>{status.loading ? 'Submitting...' : 'Submit Enquiry'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
