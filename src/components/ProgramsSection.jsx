import React from 'react';
import { BookOpen, Clock, Palette, Music, Brain, Smile, CheckCircle2, ArrowRight } from 'lucide-react';

const DETAILED_PROGRAMS = [
  {
    name: 'Play Group',
    age: '2 – 3 Years',
    ratio: '1 : 8 Teacher Ratio',
    timing: '8:30 AM – 1:00 PM',
    gradient: 'from-[#F57C00] to-[#FFB300]',
    lightBg: 'bg-orange-50 border-orange-200',
    highlights: [
      'Sensory & tactile play with colors, clay, and sand',
      'Action rhymes, music & rhythm circle time',
      'Fine & gross motor skill development',
      'Gentle separation & social sharing habits'
    ]
  },
  {
    name: 'Nursery',
    age: '3 – 4 Years',
    ratio: '1 : 10 Teacher Ratio',
    timing: '8:30 AM – 1:00 PM',
    gradient: 'from-[#2E7D32] to-[#66BB6A]',
    lightBg: 'bg-green-50 border-green-200',
    highlights: [
      'Pre-writing strokes, alphabet & number recognition',
      'Interactive storytelling & picture vocabulary',
      'Finger painting, paper tearing & creative craft',
      'Good manners, hygiene & nature exploration'
    ]
  },
  {
    name: 'Junior KG',
    age: '4 – 5 Years',
    ratio: '1 : 12 Teacher Ratio',
    timing: '8:30 AM – 1:00 PM',
    gradient: 'from-[#0288D1] to-[#29B6F6]',
    lightBg: 'bg-sky-50 border-sky-200',
    highlights: [
      'Phonics sound blending & 3-letter word reading',
      'Numbers 1–100, shapes, patterns & logical puzzles',
      'Environmental awareness (seasons, helpers, animals)',
      'Show & tell sessions to build stage confidence'
    ]
  },
  {
    name: 'Senior KG',
    age: '5 – 6 Years',
    ratio: '1 : 12 Teacher Ratio',
    timing: '8:30 AM – 1:00 PM',
    gradient: 'from-[#7B1FA2] to-[#BA68C8]',
    lightBg: 'bg-purple-50 border-purple-200',
    highlights: [
      'Fluent short-sentence reading & neat handwriting',
      'Addition, subtraction, time & money basics',
      'Science curiosity experiments & EVS projects',
      'Complete Grade 1 school-readiness assessment'
    ]
  }
];

const DAILY_ROUTINE = [
  { time: '8:30 AM', title: 'Warm Welcome & Free Play', icon: Smile, color: 'text-[#E91E63] bg-pink-50' },
  { time: '9:15 AM', title: 'Morning Prayer & Action Rhymes', icon: Music, color: 'text-[#F57C00] bg-orange-50' },
  { time: '9:45 AM', title: 'Concept & Phonics Time', icon: Brain, color: 'text-[#0288D1] bg-sky-50' },
  { time: '10:45 AM', title: 'Nutritious Tiffin & Hygiene', icon: Clock, color: 'text-[#2E7D32] bg-green-50' },
  { time: '11:30 AM', title: 'Art, Craft & Outdoor Play', icon: Palette, color: 'text-[#7B1FA2] bg-purple-50' }
];

export default function ProgramsSection({ setActiveTab }) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-14">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="px-3.5 py-1 rounded-full bg-orange-100 text-[#F57C00] text-xs font-extrabold uppercase tracking-wider">
          NEP-Aligned Early Childhood Curriculum
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1A237E]">
          Our 4 Joyful Learning Programs
        </h1>
        <p className="text-slate-600 text-lg">
          Structured age-appropriate milestones from Play Group to Senior KG, blending Montessori tools with playful discovery.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {DETAILED_PROGRAMS.map((p) => (
          <div key={p.name} className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden flex flex-col">
            <div className={`bg-gradient-to-r ${p.gradient} p-6 text-white`}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-3xl font-bold">{p.name}</h2>
                <BookOpen className="w-8 h-8 opacity-85" />
              </div>
              <div className="flex flex-wrap gap-2 mt-3 text-xs font-bold">
                <span className="px-3 py-1 rounded-full bg-white/25">Age: {p.age}</span>
                <span className="px-3 py-1 rounded-full bg-white/25">{p.ratio}</span>
                <span className="px-3 py-1 rounded-full bg-white/25">{p.timing}</span>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
              <ul className="space-y-3">
                {p.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-slate-700 text-sm font-semibold">
                    <CheckCircle2 className="w-5 h-5 text-[#2E7D32] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => setActiveTab('contact')}
                className="w-full py-3 rounded-2xl bg-[#FFFBF2] hover:bg-amber-100 text-[#1A237E] font-bold border border-amber-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Enquire for {p.name}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Daily Routine */}
      <div className="bg-white rounded-3xl p-8 shadow-md border border-amber-100">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A237E] text-center mb-8">
          A Day at Little Bud Pre-School
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {DAILY_ROUTINE.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.time} className="rounded-2xl p-4 bg-[#FFFBF2] border border-amber-100 text-center space-y-2">
                <div className={`w-11 h-11 rounded-xl mx-auto flex items-center justify-center ${step.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="text-xs font-extrabold text-[#E91E63]">{step.time}</div>
                <div className="font-bold text-sm text-[#1A237E]">{step.title}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
