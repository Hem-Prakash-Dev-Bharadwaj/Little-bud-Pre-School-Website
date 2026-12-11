import React, { useState, useEffect } from 'react';
import {
  Camera,
  Sparkles,
  Trophy,
  Bus,
  Palette,
  Music,
  Heart,
  Calendar,
  MapPin,
  X,
  PartyPopper,
  Sun
} from 'lucide-react';

const PRESCHOOL_ACTIVITIES = [
  {
    icon: PartyPopper,
    title: 'Annual Function (Stage Fest)',
    desc: 'Dance, action rhymes, fancy dress, skits, and prize distribution to build stage confidence.',
    color: 'from-[#E91E63] to-[#F06292]',
    badge: 'Mega Event'
  },
  {
    icon: Trophy,
    title: 'Sports Day & Fun Races',
    desc: 'Lemon-spoon race, sack race, frog jump, cone relays, and medal ceremonies on open grounds.',
    color: 'from-[#F57C00] to-[#FFB300]',
    badge: 'Fitness & Team'
  },
  {
    icon: Bus,
    title: 'Educational Picnic & Field Trips',
    desc: 'Supervised visits to botanical gardens, zoo, fire station, post office, and nature parks.',
    color: 'from-[#2E7D32] to-[#66BB6A]',
    badge: 'Outdoor Fun'
  },
  {
    icon: Sparkles,
    title: 'Festival Celebrations',
    desc: 'Navratri Garba, Diwali Diya Making, Janmashtami Matki Phod, Raksha Bandhan & Independence Day.',
    color: 'from-[#7B1FA2] to-[#BA68C8]',
    badge: 'Culture & Values'
  },
  {
    icon: Sun,
    title: 'Color Days & Fruit/Veg Day',
    desc: 'Red Day, Yellow Day, Green Day, Rainbow Day, and healthy nutrition awareness activities.',
    color: 'from-[#0288D1] to-[#29B6F6]',
    badge: 'Theme Days'
  },
  {
    icon: Palette,
    title: 'Art, Craft & Clay Modeling',
    desc: 'Finger painting, origami, thumb printing, collage making, and sensory sand/clay play.',
    color: 'from-[#D81B60] to-[#FF8A65]',
    badge: 'Creativity'
  },
  {
    icon: Music,
    title: 'Yoga, Music & Dance',
    desc: 'Daily morning prayer, kid-friendly yoga stretches, action songs, and rhythm games.',
    color: 'from-[#00897B] to-[#4DB6AC]',
    badge: 'Daily Joy'
  },
  {
    icon: Heart,
    title: 'Grandparents & Mother’s Day',
    desc: 'Special family bonding mornings with handmade greeting cards, games, and storytelling.',
    color: 'from-[#1A237E] to-[#5C6BC0]',
    badge: 'Family Bond'
  }
];

const CATEGORIES = ['All', 'Annual Function', 'Sports Day', 'Picnic', 'Festival Celebration', 'Art & Craft', 'Color Day'];

export default function ActivitiesGallerySection({ branches = [] }) {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [branchFilter, setBranchFilter] = useState('All');
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    fetch('/api/gallery')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setItems(data);
      })
      .catch(console.error);
  }, []);

  const filtered = items.filter((item) => {
    if (category !== 'All' && item.category !== category) return false;
    if (branchFilter !== 'All' && item.branch_name !== branchFilter && item.branch_name !== 'All Branches') return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-14">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#E91E63] via-[#F57C00] to-[#FFB300] rounded-3xl p-8 sm:p-10 text-white shadow-xl text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/20 text-xs font-extrabold uppercase tracking-wider">
          <Camera className="w-4 h-4" />
          <span>Little Bud Moments &amp; Celebrations</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Activity &amp; Day Celebration
        </h1>
        <p className="text-white/95 text-base sm:text-lg max-w-3xl mx-auto">
          From Annual Functions and Sports Day to Picnics, Festivals, and Creative Art Days — explore every joyful memory at <strong>Little Bud Pre-School</strong>!
        </p>
      </div>

      {/* Complete Preschool Activities List */}
      <section className="space-y-7">
        <div className="text-center max-w-2xl mx-auto">
          <span className="px-3.5 py-1 rounded-full bg-pink-100 text-[#E91E63] text-xs font-extrabold uppercase tracking-wider">
            Co-Curricular Calendar
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A237E] mt-2">
            What We Do at Little Bud Pre-School
          </h2>
          <p className="text-slate-600 mt-1 text-sm sm:text-base">
            Every month brings exciting hands-on activities, outdoor trips, and cultural celebrations.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PRESCHOOL_ACTIVITIES.map((act) => {
            const Icon = act.icon;
            return (
              <div
                key={act.title}
                className="bg-white rounded-3xl shadow-md hover:shadow-xl transition-all border border-slate-100 overflow-hidden flex flex-col"
              >
                <div className={`bg-gradient-to-r ${act.color} p-4 text-white flex items-center justify-between`}>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/25 text-[11px] font-extrabold">
                    {act.badge}
                  </span>
                  <Icon className="w-6 h-6 opacity-90" />
                </div>
                <div className="p-5 space-y-2 flex-1">
                  <h3 className="font-display text-lg font-bold text-[#1A237E]">{act.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-semibold">{act.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Personalized Little Bud Photo Gallery */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="px-3 py-1 rounded-full bg-sky-100 text-[#0288D1] text-xs font-extrabold uppercase tracking-wider">
              Live Campus Gallery
            </span>
            <h2 className="font-display text-3xl font-bold text-[#1A237E] mt-1">
              Celebration Photo Gallery
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-[#1A237E]"
            >
              <option value="All">All Branches</option>
              {branches.map((b) => (
                <option key={b.id} value={b.name}>{b.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer border ${
                category === cat
                  ? 'bg-[#1A237E] text-white border-[#1A237E] shadow'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 text-slate-500 font-semibold">
            No photos found in this category yet. Teachers &amp; Center Heads can upload celebration photos from the Admin Panel!
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => setLightbox(item)}
                className="group bg-white rounded-3xl shadow-md hover:shadow-2xl transition-all border border-slate-100 overflow-hidden cursor-pointer flex flex-col"
              >
                <div className="relative h-56 bg-[#FFFBF2] overflow-hidden">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Personalized Little Bud Logo Watermark Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow border border-amber-200">
                    <img src="/images/logo-tree.png" alt="LB" className="w-4 h-4 rounded-full object-contain" />
                    <span className="text-[10px] font-extrabold text-[#1A237E]">Little Bud</span>
                  </div>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#E91E63] text-white text-[10px] font-extrabold shadow">
                    {item.category}
                  </span>
                </div>

                <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#1A237E]">{item.title}</h3>
                    {item.description && (
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed font-semibold">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
                    <span className="flex items-center gap-1 text-[#2E7D32]">
                      <MapPin className="w-3.5 h-3.5" /> {item.branch_name}
                    </span>
                    {item.event_date && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#F57C00]" /> {item.event_date}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl"
          >
            <div className="relative bg-[#FFFBF2]">
              <img src={lightbox.image_url} alt={lightbox.title} className="w-full max-h-[65vh] object-contain" />
              <button
                onClick={() => setLightbox(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-[#1A237E] flex items-center justify-center shadow cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-0.5 rounded-full bg-[#E91E63] text-white text-xs font-extrabold">
                  {lightbox.category}
                </span>
                <span className="px-3 py-0.5 rounded-full bg-green-100 text-[#2E7D32] text-xs font-bold">
                  {lightbox.branch_name}
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#1A237E]">{lightbox.title}</h3>
              <p className="text-sm text-slate-600 font-semibold">{lightbox.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
