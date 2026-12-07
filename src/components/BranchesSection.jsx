import React, { useState } from 'react';
import { MapPin, Phone, Clock, UserCheck, Search, ArrowRight, Building2 } from 'lucide-react';

export default function BranchesSection({ branches = [], onEnquireBranch }) {
  const [search, setSearch] = useState('');

  const filtered = branches.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="px-3.5 py-1 rounded-full bg-green-100 text-[#2E7D32] text-xs font-extrabold uppercase tracking-wider">
          No-1 Pre-School Chain Ahmedabad
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1A237E]">
          Our {branches.length} Ahmedabad Branches
        </h1>
        <p className="text-slate-600 text-lg">
          Find your nearest Little Bud Pre-School campus across Ahmedabad — all equipped with CCTV safety, colorful play zones, and caring teachers.
        </p>

        {/* Search box */}
        <div className="max-w-md mx-auto pt-3 relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-6.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search branch (e.g. Naroda, Nikol, Motera...)"
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border-2 border-amber-200 focus:border-[#E91E63] focus:outline-none shadow-sm font-semibold text-sm"
          />
        </div>
      </div>

      {/* Branches Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((b, idx) => (
          <div
            key={b.id}
            className="bg-white rounded-3xl shadow-md hover:shadow-xl transition-all border border-slate-100 overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div
                className="p-5 text-white flex items-center justify-between"
                style={{ backgroundColor: b.color || '#1A237E' }}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center font-display font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold">{b.name}</h3>
                    <span className="text-xs font-bold opacity-90">Branch Code: {b.code}</span>
                  </div>
                </div>
                <Building2 className="w-6 h-6 opacity-80" />
              </div>

              <div className="p-5 space-y-3 text-sm text-slate-700">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#E91E63] shrink-0 mt-0.5" />
                  <span className="font-semibold">{b.address}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <UserCheck className="w-4 h-4 text-[#2E7D32] shrink-0" />
                  <span>
                    <strong>Branch Head:</strong> {b.head_name}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#0288D1] shrink-0" />
                  <span className="font-bold">{b.phone}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#F57C00] shrink-0" />
                  <span>{b.timings}</span>
                </div>
              </div>
            </div>

            <div className="px-5 pb-5">
              <button
                onClick={() => onEnquireBranch(b.name)}
                className="w-full py-2.5 rounded-xl bg-[#FFFBF2] hover:bg-amber-100 text-[#1A237E] font-bold text-sm border border-amber-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Enquire for {b.name}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
