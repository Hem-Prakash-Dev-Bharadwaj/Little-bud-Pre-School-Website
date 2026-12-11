import React, { useState } from 'react';
import {
  Home,
  BookOpen,
  MapPin,
  Users,
  PhoneCall,
  GraduationCap,
  ShieldCheck,
  Menu,
  X,
  Award,
  Sparkles,
  Camera
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home, color: 'text-[#E91E63] bg-pink-50 border-pink-200' },
  { id: 'programs', label: 'Programs', icon: BookOpen, color: 'text-[#F57C00] bg-orange-50 border-orange-200' },
  { id: 'activities', label: 'Activity & Celebration', icon: Camera, color: 'text-[#D81B60] bg-rose-50 border-rose-200' },
  { id: 'branches', label: 'Our Branches', icon: MapPin, color: 'text-[#2E7D32] bg-green-50 border-green-200' },
  { id: 'leadership', label: 'Trustees & Mgmt', icon: Users, color: 'text-[#7B1FA2] bg-purple-50 border-purple-200' },
  { id: 'contact', label: 'Contact & Enquiry', icon: PhoneCall, color: 'text-[#0288D1] bg-sky-50 border-sky-200' },
  { id: 'student', label: 'Student Portal', icon: GraduationCap, color: 'text-white bg-gradient-to-r from-[#0288D1] to-[#1A237E] border-transparent shadow-sm' },
  { id: 'admin', label: 'Admin Panel', icon: ShieldCheck, color: 'text-white bg-gradient-to-r from-[#E91E63] to-[#F57C00] border-transparent shadow-sm' }
];

export default function Navbar({ activeTab, setActiveTab, siteInfo }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-md border-b-4 border-[#FFB300] no-print">
      {/* Top Affiliation & Helpline Strip */}
      <div className="bg-gradient-to-r from-[#1A237E] via-[#283593] to-[#E91E63] text-white text-xs sm:text-sm py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <Award className="w-4 h-4 text-[#FFD54F] shrink-0" />
            <span>{siteInfo?.affiliationTitle || 'Gujarat State Pre-Primary Affiliation Number: GJ/AHM/U/2025/0462'}</span>
          </div>
          <div className="hidden md:flex items-center gap-4 font-semibold">
            <span className="flex items-center gap-1 text-[#FFD54F]">
              <Sparkles className="w-3.5 h-3.5" /> No-1 Pre-School Chain Ahmedabad
            </span>
            <span className="bg-white/15 px-2.5 py-0.5 rounded-full">Admissions Open 2026–27</span>
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        {/* Left Brand Logo + Name + Reg Badge */}
        <button
          onClick={() => handleSelect('home')}
          className="flex items-center gap-3 text-left group cursor-pointer shrink-0"
        >
          <div className="w-13 h-13 sm:w-15 sm:h-15 rounded-2xl overflow-hidden border-2 border-[#FFB300] shadow-md bg-[#FFFBF2] p-0.5 group-hover:scale-105 transition-transform">
            <img
              src="/images/logo-tree.png"
              alt="Little Bud Pre-School Logo"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
          <div>
            <div className="font-display text-xl sm:text-2xl font-bold leading-tight tracking-tight">
              <span className="text-[#E91E63]">Little Bud</span>{' '}
              <span className="text-[#1A237E]">Pre-School</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F57C00] text-white">Play Group</span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#2E7D32] text-white">Nursery</span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0288D1] text-white">Jr. KG</span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#7B1FA2] text-white">Sr. KG</span>
            </div>
          </div>
        </button>

        {/* Desktop Nav Tabs */}
        <nav className="hidden xl:flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isSpecial = item.id === 'student' || item.id === 'admin';
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer border ${
                  isSpecial
                    ? `${item.color} ${isActive ? 'ring-2 ring-offset-2 ring-[#FFB300] scale-105' : 'hover:opacity-95 hover:scale-105'}`
                    : isActive
                    ? `${item.color} scale-105 shadow-sm`
                    : 'text-slate-700 border-transparent hover:bg-amber-50 hover:text-[#1A237E]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Mobile/Tablet Menu Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="xl:hidden p-2.5 rounded-xl bg-amber-50 text-[#1A237E] border border-amber-200 cursor-pointer"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="xl:hidden bg-white border-t border-amber-100 px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-2 shadow-lg">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold border cursor-pointer ${
                  isActive || item.id === 'student' || item.id === 'admin'
                    ? item.color
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
