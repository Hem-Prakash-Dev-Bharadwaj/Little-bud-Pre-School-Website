import React from 'react';
import {
  Sparkles,
  MapPin,
  GraduationCap,
  ShieldCheck,
  Heart,
  Palette,
  Music,
  BookOpen,
  Award,
  ArrowRight,
  CheckCircle2,
  PhoneCall
} from 'lucide-react';

const PROGRAMS = [
  {
    name: 'Play Group',
    age: '2 – 3 Years',
    color: 'from-[#F57C00] to-[#FFB300]',
    badge: 'bg-orange-100 text-orange-800',
    desc: 'Sensory play, joyful rhymes, motor skills, and gentle social bonding in a colorful, caring space.'
  },
  {
    name: 'Nursery',
    age: '3 – 4 Years',
    color: 'from-[#2E7D32] to-[#66BB6A]',
    badge: 'bg-green-100 text-green-800',
    desc: 'Alphabet & number recognition, storytelling, finger painting, and playful curiosity building.'
  },
  {
    name: 'Junior KG',
    age: '4 – 5 Years',
    color: 'from-[#0288D1] to-[#29B6F6]',
    badge: 'bg-sky-100 text-sky-800',
    desc: 'Phonics reading, early math logic, creative craft, environmental awareness, and confidence.'
  },
  {
    name: 'Senior KG',
    age: '5 – 6 Years',
    color: 'from-[#7B1FA2] to-[#BA68C8]',
    badge: 'bg-purple-100 text-purple-800',
    desc: 'Primary school readiness with fluent reading, addition/subtraction, stage speaking, and projects.'
  }
];

const HIGHLIGHTS = [
  {
    icon: Palette,
    title: 'Play-Way & Montessori',
    desc: 'Activity-based learning that sparks creativity, curiosity, and joyful discovery every day.',
    bg: 'bg-pink-50 border-pink-200 text-[#E91E63]'
  },
  {
    icon: ShieldCheck,
    title: '100% CCTV Safe Campuses',
    desc: 'Child-friendly furniture, sanitized classrooms, verified female staff, and secure pick-up/drop.',
    bg: 'bg-green-50 border-green-200 text-[#2E7D32]'
  },
  {
    icon: GraduationCap,
    title: 'Live Student & Fee Portal',
    desc: 'Every child gets a Unique Student ID to view marks, progress report cards, and fee status online.',
    bg: 'bg-sky-50 border-sky-200 text-[#0288D1]'
  },
  {
    icon: Music,
    title: 'Co-Curricular & Celebrations',
    desc: 'Music, dance, yoga, festival celebrations, fancy dress, and annual stage performances.',
    bg: 'bg-orange-50 border-orange-200 text-[#F57C00]'
  },
  {
    icon: Heart,
    title: 'Caring & Certified Teachers',
    desc: 'Warm, trained educators with a healthy student-teacher ratio for personal attention.',
    bg: 'bg-purple-50 border-purple-200 text-[#7B1FA2]'
  },
  {
    icon: MapPin,
    title: '12 Ahmedabad Branches',
    desc: 'Convenient neighborhood campuses across Naroda, Nikol, Motera, Kathwada, New Naroda & more.',
    bg: 'bg-amber-50 border-amber-200 text-amber-700'
  }
];

export default function HomeSection({ setActiveTab, siteInfo }) {
  const branches = siteInfo?.branches || [];

  return (
    <div className="space-y-16 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FFF3E0] via-[#FCE4EC] to-[#E3F2FD] pt-10 pb-16 px-4 border-b-4 border-[#FFB300]">
        {/* Decorative floating circles */}
        <div className="absolute -top-10 -left-10 w-44 h-44 rounded-full bg-[#FFB300]/25 blur-xl pointer-events-none" />
        <div className="absolute top-12 right-10 w-56 h-56 rounded-full bg-[#E91E63]/15 blur-xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-48 h-48 rounded-full bg-[#0288D1]/15 blur-xl pointer-events-none" />

        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-center relative z-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white shadow-sm border border-pink-200 text-sm font-bold text-[#E91E63]">
              <Sparkles className="w-4 h-4 text-[#FFB300]" />
              <span>No-1 Pre-School Chain Ahmedabad • {branches.length || 10} Branches</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-[#1A237E]">
              Where Every{' '}
              <span className="text-[#E91E63]">Little Bud</span>{' '}
              Blooms with{' '}
              <span className="text-[#F57C00]">Joy & Confidence!</span>
            </h1>

            <p className="text-lg text-slate-700 leading-relaxed max-w-2xl">
              Welcome to <strong>Little Bud Pre-School</strong> — Ahmedabad&apos;s trusted early learning chain
              offering <strong>Play Group, Nursery, Junior KG &amp; Senior KG</strong> with colorful classrooms,
              NEP-aligned activities, and a dedicated <strong>Online Student &amp; Fee Portal</strong> for every child.
            </p>

            {/* Registration Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1A237E] text-white text-xs sm:text-sm font-bold shadow">
              <Award className="w-4 h-4 text-[#FFD54F] shrink-0" />
              <span>Gujarat State Pre-Primary Affiliation No: GJ/AHM/U/2025/0462</span>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => setActiveTab('contact')}
                className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#E91E63] to-[#F57C00] text-white font-bold shadow-lg hover:scale-105 transition-transform cursor-pointer"
              >
                <span>Apply for Admission</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => setActiveTab('student')}
                className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#1A237E] text-white font-bold shadow-lg hover:bg-[#283593] hover:scale-105 transition-transform cursor-pointer"
              >
                <GraduationCap className="w-5 h-5 text-[#FFD54F]" />
                <span>Student Portal (Marks &amp; Fees)</span>
              </button>
              <button
                onClick={() => setActiveTab('branches')}
                className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white text-[#1A237E] border-2 border-[#1A237E]/20 font-bold shadow-sm hover:bg-amber-50 cursor-pointer"
              >
                <MapPin className="w-5 h-5 text-[#2E7D32]" />
                <span>{branches.length || 10} Branches</span>
              </button>
            </div>
          </div>

          {/* Right Brand Showcase Card */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl p-5 shadow-2xl border-4 border-white relative animate-float-slow">
              <div className="rounded-2xl overflow-hidden bg-[#FFFBF2] border border-amber-100 p-4 flex flex-col items-center text-center">
                <img
                  src="/images/logo-tree.jpg"
                  alt="Little Bud Colorful Tree Logo"
                  className="w-52 h-52 object-cover rounded-2xl shadow-md mb-4"
                />
                <img
                  src="/images/brand-banner.jpg"
                  alt="Little Bud Pre-School Programs & Affiliation"
                  className="w-full rounded-xl border border-slate-100 shadow-sm"
                />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="bg-pink-50 rounded-xl p-2.5">
                  <div className="font-display text-2xl font-bold text-[#E91E63]">{branches.length || 10}</div>
                  <div className="text-xs font-bold text-slate-600">Branches</div>
                </div>
                <div className="bg-green-50 rounded-xl p-2.5">
                  <div className="font-display text-2xl font-bold text-[#2E7D32]">4</div>
                  <div className="text-xs font-bold text-slate-600">Programs</div>
                </div>
                <div className="bg-sky-50 rounded-xl p-2.5">
                  <div className="font-display text-2xl font-bold text-[#0288D1]">100%</div>
                  <div className="text-xs font-bold text-slate-600">Safe &amp; Fun</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 PROGRAMS STRIP */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="px-3 py-1 rounded-full bg-orange-100 text-[#F57C00] text-xs font-extrabold uppercase tracking-wider">
            Our Learning Wings
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A237E] mt-2">
            Colorful Programs for Every Stage
          </h2>
          <p className="text-slate-600 mt-2">
            Designed for little learners aged 2 to 6 years with love, play, and structured growth.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PROGRAMS.map((prog) => (
            <div
              key={prog.name}
              onClick={() => setActiveTab('programs')}
              className="group bg-white rounded-3xl shadow-md hover:shadow-xl transition-all border border-slate-100 overflow-hidden cursor-pointer hover:-translate-y-1"
            >
              <div className={`bg-gradient-to-r ${prog.color} p-5 text-white`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-bold">{prog.name}</h3>
                  <BookOpen className="w-6 h-6 opacity-85" />
                </div>
                <span className="inline-block mt-2 px-3 py-0.5 rounded-full bg-white/25 text-xs font-bold">
                  Age: {prog.age}
                </span>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-sm text-slate-600 leading-relaxed">{prog.desc}</p>
                <div className="flex items-center gap-1 text-sm font-bold text-[#1A237E] group-hover:text-[#E91E63]">
                  <span>View Curriculum</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="px-3 py-1 rounded-full bg-pink-100 text-[#E91E63] text-xs font-extrabold uppercase tracking-wider">
            Why Little Bud?
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A237E] mt-2">
            A Happy Second Home for Your Child
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-3xl p-6 shadow-sm hover:shadow-lg transition-shadow border border-slate-100"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${item.bg} mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#1A237E] mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 12 BRANCHES PREVIEW */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-r from-[#1A237E] via-[#283593] to-[#3949AB] rounded-3xl p-8 sm:p-10 text-white shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-[#FFD54F] text-xs font-extrabold uppercase tracking-wider">
                Across Ahmedabad
              </span>
              <h2 className="font-display text-3xl font-bold mt-1">
                Our {branches.length || 10} Ahmedabad Branches
              </h2>
            </div>
            <button
              onClick={() => setActiveTab('branches')}
              className="self-start md:self-auto px-5 py-2.5 rounded-xl bg-[#FFB300] text-[#1A237E] font-bold hover:bg-[#FFD54F] transition-colors cursor-pointer flex items-center gap-2"
            >
              <span>View All Branch Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {branches.map((b) => (
              <button
                key={b.id}
                onClick={() => setActiveTab('branches')}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition-colors rounded-xl px-4 py-3 text-left font-bold text-sm cursor-pointer border border-white/10"
              >
                <CheckCircle2 className="w-4 h-4 text-[#FFD54F] shrink-0" />
                <span>{b.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ADMISSION CTA */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-r from-[#E91E63] via-[#F57C00] to-[#FFB300] rounded-3xl p-8 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="font-display text-3xl font-bold">Ready to Enroll Your Little Bud?</h2>
            <p className="text-white/95 max-w-xl">
              Book a campus tour at your nearest Ahmedabad branch or check your child&apos;s live marks and fee status in the Student Portal.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => setActiveTab('contact')}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-[#E91E63] font-bold shadow hover:scale-105 transition-transform cursor-pointer"
            >
              <PhoneCall className="w-5 h-5" />
              <span>Enquire Now</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
