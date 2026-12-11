import React from 'react';
import { Award, MapPin, Phone, Mail } from 'lucide-react';

export default function Footer({ setActiveTab, branches = [] }) {
  return (
    <footer className="bg-[#1A237E] text-white pt-12 pb-8 px-4 border-t-4 border-[#FFB300] no-print">
      <div className="max-w-7xl mx-auto grid md:grid-cols-12 gap-8 pb-8 border-b border-white/15">
        <div className="md:col-span-4 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-tree.png"
              alt="Little Bud Logo"
              className="w-12 h-12 rounded-xl object-contain bg-[#FFFBF2] p-1 border-2 border-[#FFB300]"
            />
            <div>
              <div className="font-display text-2xl font-bold">
                <span className="text-[#FF80AB]">Little Bud</span> Pre-School
              </div>
              <div className="text-xs text-[#FFD54F] font-bold">No-1 Pre-School Chain Ahmedabad</div>
            </div>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">
            Nurturing joyful early learning across Play Group, Nursery, Junior KG &amp; Senior KG with love, safety, and creativity.
          </p>
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold text-[#FFD54F]">
              <Award className="w-4 h-4 shrink-0" />
              <span>Affiliation No: GJ/AHM/U/2025/0462</span>
            </div>
            <div className="text-xs font-semibold text-white/85 leading-snug">
              <div>Managed by <strong>Devendu-Narayan Trust</strong></div>
              <div className="text-[#FFD54F]">(Reg. No. E/24227/Ahmedabad)</div>
            </div>
          </div>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <h4 className="font-display text-lg font-bold text-[#FFD54F]">Quick Links</h4>
          <ul className="space-y-1.5 text-sm font-semibold text-white/85">
            {[
              ['home', 'Home'],
              ['programs', 'Programs (PG to Sr. KG)'],
              ['activities', 'Activity & Day Celebration'],
              ['branches', `Our ${branches.length || 10} Branches`],
              ['leadership', 'Trustees & Management'],
              ['contact', 'Contact & Enquiry'],
              ['student', 'Student Portal'],
              ['admin', 'Admin Panel']
            ].map(([id, label]) => (
              <li key={id}>
                <button
                  onClick={() => {
                    setActiveTab(id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#FFD54F] transition-colors cursor-pointer"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-5 space-y-3">
          <h4 className="font-display text-lg font-bold text-[#FFD54F]">Our {branches.length || 10} Ahmedabad Branches</h4>
          <div className="flex flex-wrap gap-1.5">
            {branches.map((b) => (
              <span
                key={b.id}
                className="px-2.5 py-1 rounded-lg bg-white/10 text-xs font-semibold text-white/90"
              >
                {b.name}
              </span>
            ))}
          </div>
          <div className="pt-2 space-y-1 text-xs text-white/85 font-semibold">
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#FFD54F]" /> +91 82002 48119 / +91 87992 39064
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#FFD54F]" /> littlebudpreschool@gmail.com
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#FFD54F]" /> Raghuvir International School Campus, Near Gopal Chowk, Ahmedabad
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/70 font-semibold">
        <span>© {new Date().getFullYear()} Little Bud Pre-School. All Rights Reserved.</span>
        <span>Gujarat State Pre-Primary Affiliation Number: GJ/AHM/U/2025/0462</span>
      </div>
    </footer>
  );
}
