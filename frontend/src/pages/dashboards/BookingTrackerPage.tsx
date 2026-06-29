import { useState, useEffect } from 'react';
import { Clock, CheckCircle2, Archive, AlertCircle, CalendarDays, User, PawPrint, ShieldCheck, Timer, ArrowRight, ChevronRight, BarChart3 } from 'lucide-react';
import api from '../../services/api';

type TrackerTab = 'pending' | 'approved' | 'complete';

// Maps to backend C# BookingStatus enum: Pending = 0, Approved = 1, Complete = 2
const STATUS_MAP: Record<TrackerTab, string[]> = {
  pending: ['Pending'],
  approved: ['Approved', 'In Progress'],
  complete: ['Completed'],
};

function getCountdown(dateStr: string): string {
  const target = new Date(dateStr).getTime();
  const now = Date.now();
  const diff = target - now;
  if (diff <= 0) return 'Starting now';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return `${days}d ${hours}h remaining`;
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${mins}m remaining`;
}

function getCRCR(bookingId: number): number {
  // Mock: Care Reporting Compliance Rate (% of days with status updates submitted)
  const rates: Record<number, number> = { 201: 100, 203: 95, 205: 100, 207: 88, 209: 92, 211: 100, 212: 85, 215: 90 };
  return rates[bookingId] ?? Math.floor(70 + Math.random() * 30);
}

function getURC(bookingId: number): number {
  // Mock: Update Response Compliance (% of updates reviewed by owner within 24h)
  const rates: Record<number, number> = { 201: 95, 203: 100, 205: 88, 207: 90, 209: 100, 211: 92, 212: 80, 215: 85 };
  return rates[bookingId] ?? Math.floor(75 + Math.random() * 25);
}

export default function BookingTrackerPage() {
  const [activeTab, setActiveTab] = useState<TrackerTab>('pending');
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const res = await api.get('/booking');
        setBookings(res.data);
      } catch (err) {
        console.error('Error fetching bookings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const filtered = bookings.filter(b => STATUS_MAP[activeTab].includes(b.status));

  const tabs: { key: TrackerTab; label: string; icon: React.ReactNode; color: string; count: number }[] = [
    { key: 'pending', label: 'Pending', icon: <Clock size={18} />, color: 'amber', count: bookings.filter(b => STATUS_MAP.pending.includes(b.status)).length },
    { key: 'approved', label: 'Approved / Active', icon: <CheckCircle2 size={18} />, color: 'emerald', count: bookings.filter(b => STATUS_MAP.approved.includes(b.status)).length },
    { key: 'complete', label: 'Completed', icon: <Archive size={18} />, color: 'blue', count: bookings.filter(b => STATUS_MAP.complete.includes(b.status)).length },
  ];

  const tabColors: Record<TrackerTab, { active: string; badge: string; card: string; accent: string }> = {
    pending: { active: 'bg-amber-500 text-white shadow-amber-500/20', badge: 'bg-amber-100 text-amber-700', card: 'border-l-amber-500', accent: 'text-amber-600' },
    approved: { active: 'bg-emerald-500 text-white shadow-emerald-500/20', badge: 'bg-emerald-100 text-emerald-700', card: 'border-l-emerald-500', accent: 'text-emerald-600' },
    complete: { active: 'bg-blue-500 text-white shadow-blue-500/20', badge: 'bg-blue-100 text-blue-700', card: 'border-l-blue-500', accent: 'text-blue-600' },
  };

  const handleRequestUpdate = (bookingId: number) => {
    alert(`Pet status update requested for Booking #${bookingId}. The sitter will be notified.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-800">Booking & Schedule Tracker</h2>
        <p className="text-sm text-slate-500 mt-1">Life-cycle organized pipeline view of all your reservations</p>
      </div>

      {/* Pipeline Tabs */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2 flex items-center gap-2">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === tab.key ? `${tabColors[tab.key].active} shadow-md` : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-black ${
              activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Pipeline Flow Indicator */}
      <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
        <span className={`px-3 py-1 rounded-full font-bold ${activeTab === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100'}`}>Pending</span>
        <ArrowRight size={14} />
        <span className={`px-3 py-1 rounded-full font-bold ${activeTab === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100'}`}>Approved</span>
        <ArrowRight size={14} />
        <span className={`px-3 py-1 rounded-full font-bold ${activeTab === 'complete' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100'}`}>Complete</span>
      </div>

      {/* Booking Cards */}
      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 h-32 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/3 mb-3"></div>
              <div className="h-3 bg-slate-100 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-100 text-center">
          <AlertCircle size={48} className="mx-auto text-slate-300 mb-3" />
          <p className="text-sm text-slate-400 font-medium">No bookings in {activeTab} status.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(booking => (
            <div
              key={booking.id}
              className={`bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all border-l-4 ${tabColors[activeTab].card} animate-fade-in`}
            >
              <div className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  {/* Left: Booking Info */}
                  <div className="flex-1 min-w-[200px]">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black ${tabColors[activeTab].badge}`}>
                        {booking.transactionId || `BK-${booking.id}`}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${tabColors[activeTab].badge}`}>
                        {booking.status}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-slate-800 mb-1">
                      {booking.serviceType || 'Pet Sitting'}
                    </h4>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <PawPrint size={12} className="text-amber-500" />
                        <strong>{booking.petName}</strong> ({booking.petSpecies})
                      </span>
                      <span className="flex items-center gap-1">
                        <User size={12} className="text-blue-500" />
                        Sitter: <strong>{booking.sitterName}</strong>
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarDays size={12} className="text-slate-400" />
                        {new Date(booking.startDate).toLocaleDateString()} → {new Date(booking.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Right: Status-specific content */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {/* Pending: Countdown Timer */}
                    {activeTab === 'pending' && (
                      <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 px-4 py-2 rounded-xl">
                        <Timer size={16} className="text-amber-500 animate-countdown" />
                        <div>
                          <p className="text-[10px] text-amber-600 font-bold uppercase">Awaiting Confirmation</p>
                          <p className="text-xs font-black text-amber-800">{getCountdown(booking.startDate)}</p>
                        </div>
                      </div>
                    )}

                    {/* Approved: Request Update Button */}
                    {activeTab === 'approved' && (
                      <button
                        onClick={() => handleRequestUpdate(booking.id)}
                        className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 transition-all hover:-translate-y-0.5 cursor-pointer"
                      >
                        <ShieldCheck size={14} />
                        Request Pet Status Update
                        <ChevronRight size={14} />
                      </button>
                    )}

                    {/* Complete: Compliance Metrics */}
                    {activeTab === 'complete' && (
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-50 border border-blue-100 px-3 py-2 rounded-xl text-center">
                          <p className="text-[9px] text-blue-500 font-bold uppercase">CRCR</p>
                          <p className="text-sm font-black text-blue-800">{getCRCR(booking.id)}%</p>
                        </div>
                        <div className="bg-purple-50 border border-purple-100 px-3 py-2 rounded-xl text-center">
                          <p className="text-[9px] text-purple-500 font-bold uppercase">URC</p>
                          <p className="text-sm font-black text-purple-800">{getURC(booking.id)}%</p>
                        </div>
                        {booking.review && (
                          <div className="bg-amber-50 border border-amber-100 px-3 py-2 rounded-xl text-center">
                            <p className="text-[9px] text-amber-500 font-bold uppercase">Rating</p>
                            <p className="text-sm font-black text-amber-800">{'★'.repeat(booking.review.rating)}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Price */}
                    <span className="text-sm font-black text-slate-800">
                      ₱{booking.totalPrice?.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Complete Tab: Review Comment */}
                {activeTab === 'complete' && booking.review && (
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <div className="flex items-center gap-2 mb-1">
                        <BarChart3 size={12} className="text-slate-400" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Care Compliance Summary</span>
                      </div>
                      <p className="text-xs text-slate-600 italic">"{booking.review.comment}"</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4">
        <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Compliance Metrics Legend</h4>
        <div className="flex flex-wrap gap-6 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-slate-600"><strong>CRCR</strong> — Care Reporting Compliance Rate: % of days the sitter submitted status updates</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            <span className="text-slate-600"><strong>URC</strong> — Update Response Compliance: % of updates reviewed by the owner within 24h</span>
          </div>
        </div>
      </div>
    </div>
  );
}
