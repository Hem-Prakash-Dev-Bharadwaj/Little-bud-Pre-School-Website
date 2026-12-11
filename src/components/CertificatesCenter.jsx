import React, { useState } from 'react';
import {
  FileText,
  Award,
  Briefcase,
  GraduationCap,
  FileCheck2,
  Printer,
  Sparkles,
  ScrollText
} from 'lucide-react';

const DOC_TYPES = [
  { id: 'bonafide', label: 'Bonafide Certificate', icon: FileCheck2, color: 'bg-pink-50 text-[#E91E63] border-pink-200' },
  { id: 'letterhead', label: 'Official Letterhead', icon: FileText, color: 'bg-sky-50 text-[#0288D1] border-sky-200' },
  { id: 'experience', label: 'Experience Letter', icon: Briefcase, color: 'bg-purple-50 text-[#7B1FA2] border-purple-200' },
  { id: 'excellence', label: 'Excellence Certificate', icon: Award, color: 'bg-amber-50 text-[#F57C00] border-amber-200' },
  { id: 'graduation', label: 'Graduation / Promotion', icon: GraduationCap, color: 'bg-green-50 text-[#2E7D32] border-green-200' },
  { id: 'tc', label: 'Leaving / TC Certificate', icon: ScrollText, color: 'bg-indigo-50 text-[#1A237E] border-indigo-200' }
];

export default function CertificatesCenter({ students = [], branches = [] }) {
  const [docType, setDocType] = useState('bonafide');
  const [includeSignSeal, setIncludeSignSeal] = useState(true);
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    refNo: `LBPS/2026/${Math.floor(100 + Math.random() * 900)}`,
    issueDate: today,
    branchName: branches[0]?.name || 'New Naroda',
    signatoryName: 'Hem Prakash Dev Bharadwaj',
    signatoryTitle: '(Chairman & Founder Trustee)',

    // Student fields
    studentName: students[0]?.name || 'Student Full Name',
    parentName: students[0]?.parent_name || 'Parent / Guardian Name',
    uniqueId: students[0]?.unique_id || 'LBPS-2026-001',
    className: students[0]?.class_name || 'Nursery',
    dob: students[0]?.dob || '2021-01-01',
    academicYear: '2026–27',
    purpose: 'Passport / Address Proof / Official Verification',
    conduct: 'Very Good & Cheerful',
    feeStatus: 'All Dues Cleared',

    // Letterhead fields
    letterTo: 'To,\nAll Dear Parents / Concerned Authority',
    letterSubject: 'Important Circular / Notice',
    letterBody:
      'This is to inform you that Little Bud Pre-School is committed to providing joyful, safe, and activity-based early childhood education.\n\nPlease feel free to reach out to the Branch Head or Head Office for any assistance.',

    // Experience letter fields
    staffName: 'Mrs. Sarita Batham',
    staffDesignation: 'Pre-Primary Teacher / Center Head',
    joinDate: '2023-06-01',
    leaveDate: today,
    experienceRemarks:
      'During her tenure with Little Bud Pre-School, she demonstrated exceptional dedication, warmth towards young learners, strong classroom management, and sincere professionalism. We wish her great success in all future endeavors.',

    // Excellence / Graduation fields
    achievementTitle: 'Star Performer — Annual Function & Fancy Dress',
    achievementEvent: 'Annual Cultural & Sports Fest 2026–27',
    promotedTo: 'Grade 1 / Next Higher Wing'
  });

  const handleSelectStudent = (stuId) => {
    const stu = students.find((s) => String(s.id) === String(stuId));
    if (!stu) return;
    setForm((prev) => ({
      ...prev,
      studentName: stu.name,
      parentName: stu.parent_name,
      uniqueId: stu.unique_id,
      className: stu.class_name,
      branchName: stu.branch_name,
      dob: stu.dob,
      feeStatus: stu.pending_fee === 0 ? 'All Dues Cleared' : `Pending ₹${stu.pending_fee}`
    }));
  };

  const handleDocSwitch = (id) => {
    const prefixMap = {
      bonafide: 'BON',
      letterhead: 'LTR',
      experience: 'EXP',
      excellence: 'EXC',
      graduation: 'GRD',
      tc: 'TC'
    };
    setDocType(id);
    setForm((prev) => ({
      ...prev,
      refNo: `LBPS/${prefixMap[id]}/2026/${Math.floor(100 + Math.random() * 900)}`
    }));
  };

  const isFestive = docType === 'excellence' || docType === 'graduation';

  return (
    <div className="space-y-6">
      {/* Document Type Selector */}
      <div className="bg-white rounded-3xl p-5 shadow-md border border-slate-100 space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1A237E]">
              Official Certificates &amp; Letterhead Studio
            </h2>
            <p className="text-xs text-slate-500 font-semibold">
              Fill details (or auto-fill from a registered student) and click Print / Save PDF — works on mobile &amp; laptop!
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E91E63] to-[#F57C00] text-white font-bold text-sm shadow-lg hover:opacity-95 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {DOC_TYPES.map((d) => {
            const Icon = d.icon;
            const active = docType === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => handleDocSwitch(d.id)}
                className={`flex flex-col items-center text-center gap-1.5 p-3 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer ${
                  active ? `${d.color} ring-2 ring-[#FFB300] shadow-sm scale-[1.02]` : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-amber-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{d.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Dynamic Form */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4 no-print">
          <h3 className="font-display text-lg font-bold text-[#1A237E] border-b border-slate-100 pb-2">
            Enter Details
          </h3>

          {/* Auto-fill Student */}
          {docType !== 'letterhead' && docType !== 'experience' && students.length > 0 && (
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
              <label className="block text-[11px] font-extrabold text-[#1A237E]">
                Quick Auto-Fill from Registered Student
              </label>
              <select
                onChange={(e) => handleSelectStudent(e.target.value)}
                defaultValue=""
                className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white text-xs font-bold"
              >
                <option value="">-- Select Student (Optional) --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.unique_id} — {s.name} ({s.class_name}, {s.branch_name})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Ref / Certificate No.</label>
              <input
                type="text"
                value={form.refNo}
                onChange={(e) => setForm({ ...form, refNo: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Issue Date</label>
              <input
                type="date"
                value={form.issueDate}
                onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Branch</label>
            <select
              value={form.branchName}
              onChange={(e) => setForm({ ...form, branchName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white"
            >
              <option value="Head Center (Raghuvir Campus)">Head Center (Raghuvir Campus)</option>
              {branches.map((b) => (
                <option key={b.id} value={b.name}>{b.name}</option>
              ))}
            </select>
          </div>

          {/* Student Certificate Fields */}
          {(docType === 'bonafide' || docType === 'excellence' || docType === 'graduation' || docType === 'tc') && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Student Name</label>
                  <input
                    type="text"
                    value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Parent / Guardian Name</label>
                  <input
                    type="text"
                    value={form.parentName}
                    onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Unique ID</label>
                  <input
                    type="text"
                    value={form.uniqueId}
                    onChange={(e) => setForm({ ...form, uniqueId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Class</label>
                  <select
                    value={form.className}
                    onChange={(e) => setForm({ ...form, className: e.target.value })}
                    className="w-full px-2 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                  >
                    <option value="Play Group">Play Group</option>
                    <option value="Nursery">Nursery</option>
                    <option value="Junior KG">Junior KG</option>
                    <option value="Senior KG">Senior KG</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">DOB</label>
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    className="w-full px-2 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>
              </div>
            </>
          )}

          {docType === 'bonafide' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Academic Year</label>
                <input
                  type="text"
                  value={form.academicYear}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Purpose</label>
                <input
                  type="text"
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
            </div>
          )}

          {docType === 'excellence' && (
            <>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Award / Achievement Title</label>
                <input
                  type="text"
                  value={form.achievementTitle}
                  onChange={(e) => setForm({ ...form, achievementTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Event / Competition Name</label>
                <input
                  type="text"
                  value={form.achievementEvent}
                  onChange={(e) => setForm({ ...form, achievementEvent: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
            </>
          )}

          {docType === 'graduation' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Promoted / Graduated To</label>
              <input
                type="text"
                value={form.promotedTo}
                onChange={(e) => setForm({ ...form, promotedTo: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
          )}

          {docType === 'tc' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Conduct &amp; Behavior</label>
                <input
                  type="text"
                  value={form.conduct}
                  onChange={(e) => setForm({ ...form, conduct: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Fee Status</label>
                <input
                  type="text"
                  value={form.feeStatus}
                  onChange={(e) => setForm({ ...form, feeStatus: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
            </div>
          )}

          {docType === 'letterhead' && (
            <>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">To (Recipient)</label>
                <textarea
                  rows={2}
                  value={form.letterTo}
                  onChange={(e) => setForm({ ...form, letterTo: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Subject</label>
                <input
                  type="text"
                  value={form.letterSubject}
                  onChange={(e) => setForm({ ...form, letterSubject: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Letter Content / Message</label>
                <textarea
                  rows={6}
                  value={form.letterBody}
                  onChange={(e) => setForm({ ...form, letterBody: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
            </>
          )}

          {docType === 'experience' && (
            <>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Teacher / Staff Name</label>
                <input
                  type="text"
                  value={form.staffName}
                  onChange={(e) => setForm({ ...form, staffName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Designation</label>
                <input
                  type="text"
                  value={form.staffDesignation}
                  onChange={(e) => setForm({ ...form, staffDesignation: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Joining Date</label>
                  <input
                    type="date"
                    value={form.joinDate}
                    onChange={(e) => setForm({ ...form, joinDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Relieving / Till Date</label>
                  <input
                    type="date"
                    value={form.leaveDate}
                    onChange={(e) => setForm({ ...form, leaveDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Performance &amp; Conduct Remarks</label>
                <textarea
                  rows={3}
                  value={form.experienceRemarks}
                  onChange={(e) => setForm({ ...form, experienceRemarks: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Signatory Name</label>
              <input
                type="text"
                value={form.signatoryName}
                onChange={(e) => setForm({ ...form, signatoryName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Designation</label>
              <input
                type="text"
                value={form.signatoryTitle}
                onChange={(e) => setForm({ ...form, signatoryTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-[#1A237E] bg-sky-50 px-3 py-2 rounded-xl border border-sky-200 cursor-pointer">
            <input
              type="checkbox"
              checked={includeSignSeal}
              onChange={(e) => setIncludeSignSeal(e.target.checked)}
              className="accent-[#1A237E]"
            />
            <span>Include Digital Signature &amp; Official School Seal</span>
          </label>
        </div>

        {/* RIGHT: Live Printable Full-Page A4 Preview */}
        <div className="lg:col-span-7 print-container">
          <div
            className={`print-sheet bg-white rounded-2xl shadow-xl p-7 sm:p-10 text-slate-800 relative overflow-hidden flex flex-col justify-between ${
              isFestive
                ? 'border-[10px] border-double border-[#FFB300] bg-gradient-to-b from-[#FFFDF7] via-white to-[#FFF8EC]'
                : 'border-[6px] border-double border-[#1A237E]/75'
            }`}
          >
            {/* Decorative Inner Frame & Corner Stars for Festive Preschool Certificates */}
            {isFestive && (
              <>
                <div className="pointer-events-none absolute inset-3 rounded-xl border-2 border-dashed border-[#E91E63]/35" />
                <div className="pointer-events-none absolute top-4 left-4 text-[#FFB300] text-2xl">★</div>
                <div className="pointer-events-none absolute top-4 right-4 text-[#E91E63] text-2xl">★</div>
                <div className="pointer-events-none absolute bottom-4 left-4 text-[#2E7D32] text-2xl">★</div>
                <div className="pointer-events-none absolute bottom-4 right-4 text-[#0288D1] text-2xl">★</div>
              </>
            )}

            {/* Subtle Center Little Bud Logo Watermark */}
            <img
              src="/images/logo-tree.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 object-contain opacity-[0.06]"
            />

            <div className="relative z-10">
              {/* Official Little Bud Header */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b-4 border-[#E91E63]">
                <div className="flex items-center gap-3.5">
                  <img
                    src="/images/logo-tree.png"
                    alt="Little Bud Logo"
                    className="w-16 h-16 rounded-2xl object-contain bg-[#FFFBF2] p-1 border-2 border-[#FFB300]"
                  />
                  <div>
                    <div className="font-display text-2xl sm:text-3xl font-bold leading-none">
                      <span className="text-[#E91E63]">Little Bud</span>{' '}
                      <span className="text-[#1A237E]">Pre-School</span>
                    </div>
                    <div className="text-[11px] font-extrabold text-slate-600 mt-1 leading-snug">
                      <div>Managed by <strong>Devendu-Narayan Trust</strong></div>
                      <div>(Reg. No. E/24227/Ahmedabad)</div>
                    </div>
                    <div className="text-[11px] font-bold text-[#2E7D32]">
                      Gujarat State Pre-Primary Affiliation No: GJ/AHM/U/2025/0462
                    </div>
                  </div>
                </div>
                <div className="text-right text-[10px] font-semibold text-slate-500 leading-relaxed shrink-0">
                  <div>Raghuvir International School Campus,</div>
                  <div>Near Gopal Chowk, Ahmedabad</div>
                  <div className="whitespace-nowrap">Ph: +91 82002 48119 / +91 87992 39064</div>
                  <div>littlebudpreschool@gmail.com</div>
                </div>
              </div>

              {/* Ref & Date Strip */}
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 py-2.5 border-b border-slate-200">
                <span>Ref No: <strong className="text-[#1A237E]">{form.refNo}</strong></span>
                <span>Branch: <strong className="text-[#E91E63]">{form.branchName}</strong></span>
                <span>Date: <strong>{form.issueDate}</strong></span>
              </div>
            </div>

            {/* DOCUMENT BODY */}
            <div className="relative z-10 py-8 flex-1 flex flex-col justify-center space-y-6">
              {docType === 'bonafide' && (
                <>
                  <div className="text-center">
                    <span className="inline-block px-6 py-1.5 rounded-full bg-[#1A237E] text-white font-display text-xl tracking-wide uppercase">
                      Bonafide Certificate
                    </span>
                  </div>
                  <p className="text-base leading-loose text-slate-700 font-semibold text-justify">
                    This is to certify that Master / Kumari{' '}
                    <strong className="text-[#1A237E] underline decoration-[#FFB300] decoration-2">{form.studentName}</strong>,
                    Son / Daughter of <strong className="text-[#1A237E]">{form.parentName}</strong>, bearing Unique Student ID{' '}
                    <strong className="text-[#E91E63]">{form.uniqueId}</strong>, is a bonafide student of{' '}
                    <strong>Little Bud Pre-School ({form.branchName} Branch)</strong> studying in{' '}
                    <strong className="text-[#1A237E]">{form.className}</strong> for the Academic Year{' '}
                    <strong>{form.academicYear}</strong>.
                  </p>
                  <p className="text-base leading-loose text-slate-700 font-semibold">
                    As per our school admission register, his / her Date of Birth is <strong>{form.dob}</strong>.
                  </p>
                  <p className="text-sm text-slate-600 font-semibold">
                    This certificate is issued upon the request of the parent for the purpose of{' '}
                    <strong>{form.purpose}</strong>. We wish the child every success.
                  </p>
                </>
              )}

              {docType === 'letterhead' && (
                <div className="space-y-5">
                  <div className="whitespace-pre-line text-sm font-bold text-slate-700">{form.letterTo}</div>
                  <div className="text-sm font-extrabold text-[#1A237E] bg-amber-50 px-4 py-2 rounded-xl border border-amber-200">
                    Subject: {form.letterSubject}
                  </div>
                  <div className="whitespace-pre-line text-sm leading-loose text-slate-700 font-semibold">
                    {form.letterBody}
                  </div>
                </div>
              )}

              {docType === 'experience' && (
                <>
                  <div className="text-center">
                    <span className="inline-block px-6 py-1.5 rounded-full bg-[#7B1FA2] text-white font-display text-xl tracking-wide uppercase">
                      Experience Certificate
                    </span>
                  </div>
                  <div className="text-center text-xs font-extrabold uppercase tracking-widest text-slate-500">
                    To Whomsoever It May Concern
                  </div>
                  <p className="text-base leading-loose text-slate-700 font-semibold text-justify">
                    This is to certify that <strong className="text-[#1A237E]">{form.staffName}</strong> was associated with{' '}
                    <strong>Little Bud Pre-School ({form.branchName} Branch)</strong> as{' '}
                    <strong className="text-[#E91E63]">{form.staffDesignation}</strong> from{' '}
                    <strong>{form.joinDate}</strong> to <strong>{form.leaveDate}</strong>.
                  </p>
                  <p className="text-base leading-loose text-slate-700 font-semibold text-justify">
                    {form.experienceRemarks}
                  </p>
                </>
              )}

              {docType === 'excellence' && (
                <div className="text-center space-y-5">
                  {/* Gold Trophy & Ribbon Award Crest */}
                  <div className="flex flex-col items-center">
                    <svg viewBox="0 0 120 82" className="w-24 h-16 -mb-2">
                      {/* Ribbon Tails */}
                      <polygon points="38,52 24,80 42,72 52,82 56,52" fill="#E91E63" />
                      <polygon points="82,52 96,80 78,72 68,82 64,52" fill="#E91E63" />
                      {/* Gold Award Medallion */}
                      <circle cx="60" cy="34" r="28" fill="#FFB300" stroke="#F57C00" strokeWidth="3" />
                      <circle cx="60" cy="34" r="22" fill="#FFF8E1" stroke="#FFB300" strokeWidth="1.5" strokeDasharray="3,2" />
                      <text x="60" y="31" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="bold" fill="#E91E63" textAnchor="middle">★</text>
                      <text x="60" y="45" fontFamily="Arial, sans-serif" fontSize="7.5" fontWeight="bold" fill="#1A237E" textAnchor="middle">BEST AWARD</text>
                    </svg>

                    <div className="inline-flex items-center gap-2.5 px-8 py-2.5 rounded-full bg-gradient-to-r from-[#E91E63] via-[#F57C00] to-[#FFB300] text-white font-display text-2xl shadow-lg border-2 border-[#FFF59D]">
                      <Sparkles className="w-6 h-6 text-[#FFF59D]" />
                      <span>Certificate of Excellence</span>
                      <Sparkles className="w-6 h-6 text-[#FFF59D]" />
                    </div>
                  </div>

                  <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#F57C00]">
                    ★ Little Bud Shining Star Award ★
                  </p>

                  {/* Framed Student Name */}
                  <div className="inline-block px-10 py-3 rounded-2xl bg-gradient-to-r from-[#FFF8E1] via-[#FCE4EC] to-[#FFF3E0] border-2 border-[#FFB300] shadow-sm">
                    <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mb-0.5">
                      This Award is Proudly Presented To
                    </div>
                    <div className="font-display text-4xl sm:text-5xl font-bold text-[#1A237E]">
                      {form.studentName}
                    </div>
                  </div>

                  <p className="text-base leading-relaxed text-slate-700 font-semibold max-w-xl mx-auto">
                    Son / Daughter of <strong className="text-[#1A237E]">{form.parentName}</strong>, for remarkable
                    talent, enthusiasm, and joyful spirit at <strong>Little Bud Pre-School ({form.branchName})</strong>.
                  </p>

                  {/* Highlighted Award & Event Card */}
                  <div className="max-w-lg mx-auto rounded-2xl bg-gradient-to-r from-[#1A237E] to-[#7B1FA2] text-white p-4 shadow-md border-2 border-[#FFD54F] space-y-1">
                    <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#FFD54F]">
                      Awarded For Outstanding Achievement
                    </div>
                    <div className="font-display text-xl font-bold">{form.achievementTitle}</div>
                    <div className="text-xs font-semibold text-white/90">{form.achievementEvent}</div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto text-xs font-bold">
                    <div className="bg-pink-50 border border-pink-200 rounded-xl p-2 text-[#E91E63]">
                      <div className="text-[10px] uppercase text-slate-500">Student ID</div>
                      <div>{form.uniqueId}</div>
                    </div>
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-2 text-[#F57C00]">
                      <div className="text-[10px] uppercase text-slate-500">Wing / Class</div>
                      <div>{form.className}</div>
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-xl p-2 text-[#2E7D32]">
                      <div className="text-[10px] uppercase text-slate-500">Session</div>
                      <div>{form.academicYear}</div>
                    </div>
                  </div>
                </div>
              )}

              {docType === 'graduation' && (
                <div className="text-center space-y-5">
                  {/* Colorful Preschool Celebration Bunting */}
                  <div className="w-full overflow-hidden -mt-2">
                    <svg viewBox="0 0 600 34" className="w-full h-7 mx-auto" preserveAspectRatio="none">
                      <path d="M0,2 Q300,14 600,2" fill="none" stroke="#1A237E" strokeWidth="1.5" opacity="0.35" />
                      <polygon points="20,4 55,4 37,28" fill="#E91E63" />
                      <polygon points="75,5 110,5 92,30" fill="#F57C00" />
                      <polygon points="130,6 165,6 147,31" fill="#2E7D32" />
                      <polygon points="185,7 220,7 202,32" fill="#0288D1" />
                      <polygon points="240,7 275,7 257,32" fill="#7B1FA2" />
                      <polygon points="295,7 330,7 312,32" fill="#FFB300" />
                      <polygon points="350,7 385,7 367,32" fill="#E91E63" />
                      <polygon points="405,7 440,7 422,32" fill="#2E7D32" />
                      <polygon points="460,6 495,6 477,31" fill="#0288D1" />
                      <polygon points="515,5 550,5 532,30" fill="#F57C00" />
                      <polygon points="565,4 595,4 580,27" fill="#7B1FA2" />
                    </svg>
                  </div>

                  {/* Gold Ribbon Graduation Title */}
                  <div className="inline-flex items-center gap-3 px-8 py-2.5 rounded-full bg-gradient-to-r from-[#E91E63] via-[#7B1FA2] to-[#0288D1] text-white font-display text-2xl shadow-lg border-2 border-[#FFD54F]">
                    <GraduationCap className="w-7 h-7 text-[#FFD54F]" />
                    <span>Little Bud Graduation Certificate</span>
                    <Sparkles className="w-6 h-6 text-[#FFD54F]" />
                  </div>

                  <div className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#F57C00]">
                    ★ Congratulations, Little Graduate! ★
                  </div>

                  {/* Framed Student Name */}
                  <div className="inline-block px-10 py-3 rounded-2xl bg-gradient-to-r from-[#FFF8E1] via-[#FCE4EC] to-[#E3F2FD] border-2 border-[#FFB300] shadow-sm">
                    <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mb-0.5">
                      Proudly Awarded To
                    </div>
                    <div className="font-display text-4xl sm:text-5xl font-bold text-[#1A237E]">
                      {form.studentName}
                    </div>
                  </div>

                  <p className="text-base leading-relaxed text-slate-700 font-semibold max-w-xl mx-auto">
                    Beloved Son / Daughter of <strong className="text-[#1A237E]">{form.parentName}</strong>, has joyfully
                    graduated from <strong className="text-[#E91E63]">{form.className}</strong> at Little Bud Pre-School
                    ({form.branchName}) and is proudly promoted to{' '}
                    <strong className="text-[#2E7D32]">{form.promotedTo}</strong> for the Academic Session{' '}
                    <strong>{form.academicYear}</strong>.
                  </p>

                  {/* Playful Preschool Milestones Strip */}
                  <div className="grid grid-cols-4 gap-2 max-w-xl mx-auto text-[11px] font-extrabold">
                    <div className="bg-pink-50 border border-pink-200 rounded-xl py-2 px-1 text-[#E91E63]">
                      🎨 Creative Star
                    </div>
                    <div className="bg-orange-50 border border-orange-200 rounded-xl py-2 px-1 text-[#F57C00]">
                      🎵 Joyful Learner
                    </div>
                    <div className="bg-sky-50 border border-sky-200 rounded-xl py-2 px-1 text-[#0288D1]">
                      🌟 Stage Confident
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-xl py-2 px-1 text-[#2E7D32]">
                      🎓 Ready to Shine
                    </div>
                  </div>

                  {/* Student ID & Promotion Summary */}
                  <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto text-xs font-bold">
                    <div className="bg-white border border-sky-200 rounded-xl p-2 text-[#0288D1]">
                      <div className="text-[10px] uppercase text-slate-400">Student ID</div>
                      <div>{form.uniqueId}</div>
                    </div>
                    <div className="bg-white border border-purple-200 rounded-xl p-2 text-[#7B1FA2]">
                      <div className="text-[10px] uppercase text-slate-400">Completed</div>
                      <div>{form.className}</div>
                    </div>
                    <div className="bg-white border border-green-200 rounded-xl p-2 text-[#2E7D32]">
                      <div className="text-[10px] uppercase text-slate-400">Promoted To</div>
                      <div>{form.promotedTo}</div>
                    </div>
                  </div>

                  <div className="text-xs font-bold italic text-[#7B1FA2]">
                    &ldquo;Tiny steps today, big dreams tomorrow — Keep blooming, Little Bud!&rdquo;
                  </div>
                </div>
              )}

              {docType === 'tc' && (
                <>
                  <div className="text-center">
                    <span className="inline-block px-6 py-1.5 rounded-full bg-[#1A237E] text-white font-display text-xl tracking-wide uppercase">
                      School Leaving / Transfer Certificate
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 p-5 rounded-2xl border border-slate-200">
                    <div><span className="text-slate-500 font-semibold">Student Name:</span> <strong>{form.studentName}</strong></div>
                    <div><span className="text-slate-500 font-semibold">Unique ID:</span> <strong>{form.uniqueId}</strong></div>
                    <div><span className="text-slate-500 font-semibold">Parent Name:</span> <strong>{form.parentName}</strong></div>
                    <div><span className="text-slate-500 font-semibold">Date of Birth:</span> <strong>{form.dob}</strong></div>
                    <div><span className="text-slate-500 font-semibold">Last Class Attended:</span> <strong>{form.className}</strong></div>
                    <div><span className="text-slate-500 font-semibold">Branch:</span> <strong>{form.branchName}</strong></div>
                    <div><span className="text-slate-500 font-semibold">Conduct &amp; Behavior:</span> <strong>{form.conduct}</strong></div>
                    <div><span className="text-slate-500 font-semibold">Fee Clearance:</span> <strong>{form.feeStatus}</strong></div>
                  </div>
                  <p className="text-sm text-slate-600 font-semibold">
                    The student has been relieved from Little Bud Pre-School in good standing. We wish him / her a bright educational journey ahead.
                  </p>
                </>
              )}
            </div>

            {/* Official Signature & Seal Footer */}
            <div className="relative z-10 pt-6 mt-4 border-t border-slate-200 flex items-end justify-between gap-4">
              <div className="text-xs font-semibold text-slate-500">
                <div>Place: Ahmedabad, Gujarat</div>
                <div>Issued on: {form.issueDate}</div>
              </div>

              {includeSignSeal ? (
                <img
                  src="/images/school-seal.svg"
                  alt="Official School Seal"
                  className="w-28 h-28 object-contain -rotate-6 opacity-90 shrink-0"
                />
              ) : (
                <div className="w-24 h-24 rounded-full border-2 border-dashed border-[#1A237E]/40 flex flex-col items-center justify-center text-[9px] font-extrabold text-[#1A237E]/60 text-center p-2">
                  <span>OFFICIAL</span>
                  <span>SCHOOL</span>
                  <span>SEAL</span>
                </div>
              )}

              <div className="text-right">
                {includeSignSeal && (
                  <img
                    src="/images/signature-hem.png"
                    alt="Authorized Signature"
                    className="h-14 object-contain ml-auto mb-1 mix-blend-multiply"
                  />
                )}
                <div className="w-52 border-b-2 border-slate-400 mb-1.5 ml-auto" />
                <div className="text-xs font-extrabold text-[#1A237E] leading-snug">
                  <div>{form.signatoryName}</div>
                  <div>{form.signatoryTitle}</div>
                </div>
                <div className="text-[10px] font-bold text-slate-500 mt-0.5">Authorized Signatory • Little Bud Pre-School</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
