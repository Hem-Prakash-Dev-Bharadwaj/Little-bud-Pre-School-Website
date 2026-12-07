import React from 'react';
import { Award, Users, Mail, Phone, Quote, ShieldCheck, Heart, BookOpen, GraduationCap } from 'lucide-react';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Safe & Nurturing Campuses',
    desc: '100% CCTV-monitored classrooms, child-safe furniture, and trained female staff across every branch.',
    color: 'text-[#2E7D32] bg-green-50 border-green-200'
  },
  {
    icon: BookOpen,
    title: 'Play-Way & NEP Curriculum',
    desc: 'Structured Play Group, Nursery, Junior KG & Senior KG milestones blending Montessori & phonics.',
    color: 'text-[#E91E63] bg-pink-50 border-pink-200'
  },
  {
    icon: Heart,
    title: 'Transparent Parent Partnership',
    desc: 'Live Student Portal for marks, daily attendance, and fee transparency backed by our Board of Trustees.',
    color: 'text-[#0288D1] bg-sky-50 border-sky-200'
  }
];

function LeadershipCard({ person }) {
  const initials = person.name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('');

  return (
    <div className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all border border-slate-100 overflow-hidden flex flex-col">
      {/* Top Portrait & Role Header */}
      <div className="relative bg-gradient-to-br from-[#FFF8EC] to-[#FCE4EC] pt-6 px-6 pb-5 border-b border-amber-100">
        <div
          className="h-1.5 w-full absolute top-0 left-0"
          style={{ backgroundColor: person.accent_color || '#1A237E' }}
        />

        <div className="flex flex-col items-center text-center">
          <div
            className="w-36 h-40 rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-white mb-4 shrink-0"
            style={{ boxShadow: `0 12px 28px -8px ${(person.accent_color || '#1A237E')}40` }}
          >
            {person.photo_url ? (
              <img
                src={person.photo_url}
                alt={person.name}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-white font-display text-4xl font-bold"
                style={{ backgroundColor: person.accent_color || '#1A237E' }}
              >
                {initials}
              </div>
            )}
          </div>

          <span
            className="px-3.5 py-1 rounded-full text-white text-xs font-extrabold uppercase tracking-wider shadow-sm"
            style={{ backgroundColor: person.accent_color || '#1A237E' }}
          >
            {person.role}
          </span>

          <h3 className="font-display text-2xl font-bold text-[#1A237E] mt-3 leading-snug">
            {person.name}
          </h3>

          {person.qualification && (
            <div className="mt-2 inline-flex items-start gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 border border-amber-200 text-xs font-bold text-slate-700 leading-relaxed">
              <GraduationCap className="w-4 h-4 text-[#E91E63] shrink-0 mt-0.5" />
              <span>{person.qualification}</span>
            </div>
          )}
        </div>
      </div>

      {/* Message & Contact */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
        <div className="relative bg-[#FFFBF2] rounded-2xl p-4 border border-amber-100">
          <Quote className="w-5 h-5 text-[#FFB300] mb-1.5" />
          <p className="text-sm text-slate-700 leading-relaxed font-semibold italic">
            {person.bio}
          </p>
        </div>

        {(person.phone || person.email) && (
          <div className="space-y-2 pt-3 border-t border-slate-100 text-xs font-bold text-slate-600">
            {person.phone && (
              <a
                href={`tel:${person.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 text-[#1A237E] hover:text-[#E91E63] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#E91E63] shrink-0" />
                <span>{person.phone}</span>
              </a>
            )}
            {person.email && (
              <a
                href={`mailto:${person.email}`}
                className="flex items-center gap-2 text-slate-600 hover:text-[#0288D1] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#0288D1] shrink-0" />
                <span>{person.email}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LeadershipSection({ trustees = [], management = [] }) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-14">
      {/* Executive Header Banner */}
      <div className="bg-gradient-to-r from-[#1A237E] via-[#283593] to-[#E91E63] rounded-3xl p-8 sm:p-10 text-white shadow-xl text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/15 text-[#FFD54F] text-xs font-extrabold uppercase tracking-wider">
          <Award className="w-4 h-4" />
          <span>Leadership &amp; Governance</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Board of Trustees &amp; Management
        </h1>
        <p className="text-white/90 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
          Guided by visionary educators and dedicated trustees committed to nurturing happy, confident, and curious young learners across Ahmedabad.
        </p>
      </div>

      {/* Parent Trust Banner: Devendu-Narayan Trust */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-lg border-2 border-amber-200 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <div className="w-44 sm:w-52 rounded-2xl overflow-hidden border border-slate-200 bg-white p-2 shadow-sm shrink-0">
            <img
              src="/images/trust-logo.jpg"
              alt="Devendu-Narayan Trust"
              className="w-full h-auto object-contain"
            />
          </div>
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-extrabold uppercase tracking-wider">
              Parent Trust • Managed &amp; Run By
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A237E]">
              Devendu-Narayan Trust
            </h2>
            <p className="text-sm font-bold text-[#0288D1] italic">
              &ldquo;Charity — The Ultimate Religion&rdquo;
            </p>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold max-w-xl">
              Little Bud Pre-School operates under the aegis of <strong>Devendu-Narayan Trust</strong>, dedicated to value-based early childhood education and community welfare.
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#1A237E] to-[#283593] text-white rounded-2xl px-6 py-4 text-center shadow-md shrink-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#FFD54F]">
            Trust Registration No.
          </div>
          <div className="font-display text-xl font-bold mt-1">
            E/24227/Ahmedabad
          </div>
        </div>
      </section>

      {/* Board of Trustees */}
      <section className="space-y-7">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-pink-100 text-[#E91E63] flex items-center justify-center shadow-sm">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold text-[#1A237E]">Board of Trustees</h2>
            <p className="text-sm text-slate-500 font-semibold">Founders &amp; Guiding Pillars of Little Bud Pre-School</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-7">
          {trustees.map((t) => (
            <LeadershipCard key={t.id} person={t} />
          ))}
        </div>
      </section>

      {/* Management Team (shown only if additional management profiles exist) */}
      {management.length > 0 && (
        <section className="space-y-7">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-[#0288D1] flex items-center justify-center shadow-sm">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-3xl font-bold text-[#1A237E]">Management Team</h2>
              <p className="text-sm text-slate-500 font-semibold">Curriculum, Safety &amp; Campus Excellence Team</p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-7">
            {management.map((m) => (
              <LeadershipCard key={m.id} person={m} />
            ))}
          </div>
        </section>
      )}

      {/* Core Institutional Pillars */}
      <section className="grid md:grid-cols-3 gap-6">
        {PILLARS.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${p.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#1A237E]">{p.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{p.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
