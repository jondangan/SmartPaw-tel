import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Users, FolderLock, Calendar, ShieldAlert, BarChart3,
  Settings as SettingsIcon, Check, X, Star, ExternalLink,
  ShieldCheck, PawPrint, Eye, TrendingUp, DollarSign,
  AlertCircle, CheckCircle2, Clock, XCircle, Heart,
  Hotel, CreditCard, FileText
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import api from '../../services/api';

interface User {
  id: number; fullName: string; email: string;
  contactNumber: string; address: string; role: string;
  isVerified: boolean; createdAt: string;
}
interface Pet {
  id: number; ownerId: number; ownerName?: string; name: string;
  species: string; breed: string; age: number; temperament: string;
  medicalNeeds: string; bloodType: string; isDonor: boolean;
}
interface Booking {
  id: number; transactionId: string; ownerId: number; ownerName: string;
  sitterId: number; sitterName: string; petId: number; petName: string;
  petSpecies: string; serviceType: string; startDate: string; endDate: string;
  status: string; paymentStatus: string; totalPrice: number; notes: string;
  createdAt: string;
}
interface SitterVerification {
  id: number; fullName: string; email: string; contactNumber: string;
  address: string; idDocumentUrl: string; clearanceDocumentUrl: string;
  experienceYears: number; skills: string; dailyRate: number;
}

const STATUS_COLORS: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  'In Progress': 'bg-blue-50 text-blue-700 border border-blue-200',
  Completed: 'bg-violet-50 text-violet-700 border border-violet-200',
  Cancelled: 'bg-red-50 text-red-700 border border-red-200',
  Rejected: 'bg-rose-50 text-rose-700 border border-rose-200',
};
const PAYMENT_COLORS: Record<string, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  Failed: 'bg-red-50 text-red-700 border border-red-200',
};

const PIE_COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444'];

const monthlyBookings = [
  { month: 'Jan', bookings: 3, revenue: 9200 },
  { month: 'Feb', bookings: 5, revenue: 15400 },
  { month: 'Mar', bookings: 4, revenue: 12800 },
  { month: 'Apr', bookings: 7, revenue: 21500 },
  { month: 'May', bookings: 6, revenue: 18700 },
  { month: 'Jun', bookings: 9, revenue: 28300 },
  { month: 'Jul', bookings: 5, revenue: 15900 },
];

const emergencyTrends = [
  { month: 'Jan', requests: 1 }, { month: 'Feb', requests: 0 },
  { month: 'Mar', requests: 2 }, { month: 'Apr', requests: 1 },
  { month: 'May', requests: 3 }, { month: 'Jun', requests: 2 },
];

// Modal Component
function BookingDetailModal({ booking, onClose, onAction }: {
  booking: Booking;
  onClose: () => void;
  onAction: (id: number, status: string) => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Booking Transaction</p>
              <h2 className="text-2xl font-black">{booking.transactionId}</h2>
              <p className="text-slate-400 text-sm mt-1">Booking #{booking.id}</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Pet Owner', value: booking.ownerName },
              { label: 'Assigned Sitter', value: booking.sitterName },
              { label: 'Pet Name', value: booking.petName },
              { label: 'Pet Type', value: booking.petSpecies },
              { label: 'Service Type', value: booking.serviceType },
              { label: 'Total Amount', value: `₱${booking.totalPrice.toLocaleString()}` },
            ].map(item => (
              <div key={item.label} className="bg-slate-50 p-3.5 rounded-2xl">
                <p className="text-xs text-slate-400 font-bold uppercase mb-1">{item.label}</p>
                <p className="text-sm font-bold text-slate-800">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-3.5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Start Date</p>
              <p className="text-sm font-bold text-slate-800">{new Date(booking.startDate).toLocaleDateString('en-PH', { dateStyle: 'medium' })}</p>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold uppercase mb-1">End Date</p>
              <p className="text-sm font-bold text-slate-800">{new Date(booking.endDate).toLocaleDateString('en-PH', { dateStyle: 'medium' })}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-3.5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold uppercase mb-2">Booking Status</p>
              <span className={`px-2.5 py-1 rounded-full text-xs font-black ${STATUS_COLORS[booking.status] || 'bg-slate-100 text-slate-700'}`}>{booking.status}</span>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-2xl">
              <p className="text-xs text-slate-400 font-bold uppercase mb-2">Payment Status</p>
              <span className={`px-2.5 py-1 rounded-full text-xs font-black ${PAYMENT_COLORS[booking.paymentStatus] || 'bg-slate-100 text-slate-700'}`}>{booking.paymentStatus}</span>
            </div>
          </div>

          {booking.notes && (
            <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl">
              <p className="text-xs text-amber-700 font-bold uppercase mb-1">Notes</p>
              <p className="text-sm text-slate-700">{booking.notes}</p>
            </div>
          )}

          <div className="bg-slate-50 p-3.5 rounded-2xl">
            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Created At</p>
            <p className="text-sm font-bold text-slate-800">{new Date(booking.createdAt).toLocaleString('en-PH')}</p>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 flex flex-wrap gap-2 justify-end">
          {booking.status === 'Pending' && <>
            <button onClick={() => onAction(booking.id, 'Approved')} className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl transition-colors">
              <CheckCircle2 size={14} /><span>Approve</span>
            </button>
            <button onClick={() => onAction(booking.id, 'Cancelled')} className="flex items-center space-x-1.5 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition-colors">
              <XCircle size={14} /><span>Reject</span>
            </button>
          </>}
          {booking.status === 'Approved' && (
            <button onClick={() => onAction(booking.id, 'In Progress')} className="flex items-center space-x-1.5 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold rounded-xl transition-colors">
              <Clock size={14} /><span>Mark In Progress</span>
            </button>
          )}
          {booking.status === 'In Progress' && (
            <button onClick={() => onAction(booking.id, 'Completed')} className="flex items-center space-x-1.5 px-4 py-2 bg-violet-500 hover:bg-violet-600 text-white text-xs font-bold rounded-xl transition-colors">
              <CheckCircle2 size={14} /><span>Mark Completed</span>
            </button>
          )}
          {!['Completed', 'Cancelled'].includes(booking.status) && (
            <button onClick={() => onAction(booking.id, 'Cancelled')} className="flex items-center space-x-1.5 px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-xl transition-colors">
              <X size={14} /><span>Cancel Booking</span>
            </button>
          )}
          <button onClick={onClose} className="px-4 py-2 border border-slate-200 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const location = useLocation();
  const currentPath = location.pathname;

  const [users, setUsers] = useState<User[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pendingVerifications, setPendingVerifications] = useState<SitterVerification[]>([]);
  const [emergencyRequests, setEmergencyRequests] = useState<any[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [hotelReservations, setHotelReservations] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [reports, setReports] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('All');

  const [scoringSitterId, setScoringSitterId] = useState<number | null>(null);
  const [scores, setScores] = useState({
    petHandlingScore: 0, feedingScore: 0, groomingScore: 0, medAssistScore: 0,
    emergencyCareScore: 0, interviewExpScore: 0, interviewCommScore: 0,
    interviewRelScore: 0, interviewProfScore: 0
  });

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [usersRes, petsRes, bookingsRes, verifRes, reportsRes, emerRes, hotelsRes, hotelResRes, paymentsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/pets'),
        api.get('/admin/bookings'),
        api.get('/admin/verifications'),
        api.get('/admin/reports'),
        api.get('/matching/emergency-requests'),
        api.get('/hotels'),
        api.get('/hotel-reservations'),
        api.get('/payments'),
      ]);
      setUsers(usersRes.data);
      setPets(petsRes.data);
      setBookings(bookingsRes.data);
      setPendingVerifications(verifRes.data);
      setReports(reportsRes.data);
      setEmergencyRequests(emerRes.data);
      setHotels(hotelsRes.data);
      setHotelReservations(hotelResRes.data);
      setPayments(paymentsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAdminData(); }, [currentPath]);

  const handleVerifySitter = async (sitterId: number, approve: boolean) => {
    try {
      await api.put(`/admin/verifications/${sitterId}`, { approve });
      alert(approve ? 'Sitter approved and verified!' : 'Sitter application rejected.');
      fetchAdminData();
    } catch (err) { console.error(err); alert('Action failed.'); }
  };

  const handleScoreSubmit = async (approve: boolean) => {
    if (!scoringSitterId) return;
    try {
      await api.put(`/admin/verifications/${scoringSitterId}/score`, { ...scores, approve });
      alert('Scores submitted and sitter ' + (approve ? 'approved' : 'rejected') + '!');
      setScoringSitterId(null);
      fetchAdminData();
    } catch (err) {
      console.error(err);
      alert('Failed to submit scores');
    }
  };

  const handleResolveRequest = async (id: number) => {
    try {
      await api.put(`/matching/emergency-requests/${id}/resolve`);
      fetchAdminData();
    } catch (err) { console.error(err); }
  };

  const handleBookingAction = async (bookingId: number, newStatus: string) => {
    try {
      await api.put(`/booking/${bookingId}/status`, { status: newStatus });
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
      setSelectedBooking(prev => prev ? { ...prev, status: newStatus } : prev);
    } catch (err) { console.error(err); }
  };

  // Derived stats for Transaction Dashboard
  const txStats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'Pending').length,
    approved: bookings.filter(b => b.status === 'Approved').length,
    inProgress: bookings.filter(b => b.status === 'In Progress').length,
    completed: bookings.filter(b => b.status === 'Completed').length,
    cancelled: bookings.filter(b => b.status === 'Cancelled').length,
    emergency: emergencyRequests.length,
    revenue: bookings.filter(b => b.status === 'Completed').reduce((acc, b) => acc + b.totalPrice, 0),
  };

  const pieData = [
    { name: 'Pending', value: txStats.pending },
    { name: 'Approved', value: txStats.approved },
    { name: 'In Progress', value: txStats.inProgress },
    { name: 'Completed', value: txStats.completed },
    { name: 'Cancelled', value: txStats.cancelled },
  ];

  const filteredBookings = bookings
    .filter(b => bookingStatusFilter === 'All' || b.status === bookingStatusFilter)
    .filter(b =>
      b.transactionId.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.ownerName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.petName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.sitterName.toLowerCase().includes(bookingSearch.toLowerCase())
    );

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-amber-500 border-t-transparent"></div>
    </div>
  );

  return (
    <div className="space-y-6">

      {/* ── OVERVIEW DASHBOARD ── */}
      {currentPath === '/admin/dashboard' && reports && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: reports.totalUsers, color: 'bg-purple-100 text-purple-600', icon: <Users size={22}/> },
              { label: 'Total Pets', value: reports.totalPets, color: 'bg-amber-100 text-amber-600', icon: <PawPrint size={22}/> },
              { label: 'Total Sitters', value: reports.totalSitters, color: 'bg-blue-100 text-blue-600', icon: <Users size={22}/> },
              { label: 'Total Bookings', value: reports.totalBookings, color: 'bg-emerald-100 text-emerald-600', icon: <Calendar size={22}/> },
            ].map(card => (
              <div key={card.label} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-4">
                <div className={`${card.color} p-3.5 rounded-2xl`}>{card.icon}</div>
                <div><p className="text-xs text-slate-500 font-semibold">{card.label}</p><h3 className="text-2xl font-black text-slate-800">{card.value}</h3></div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-4">Pending Verifications</h3>
              {pendingVerifications.length === 0
                ? <p className="text-center py-8 text-slate-400 text-sm">No pending verification requests.</p>
                : <div className="divide-y divide-slate-100">
                  {pendingVerifications.slice(0, 3).map(s => (
                    <div key={s.id} className="py-3.5 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{s.fullName}</p>
                        <p className="text-xs text-slate-400">{s.experienceYears} yrs exp • ₱{s.dailyRate}/day</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button onClick={() => handleVerifySitter(s.id, true)} className="bg-emerald-500 hover:bg-emerald-600 text-white p-1.5 rounded-lg"><Check size={15}/></button>
                        <button onClick={() => handleVerifySitter(s.id, false)} className="bg-rose-500 hover:bg-rose-600 text-white p-1.5 rounded-lg"><X size={15}/></button>
                      </div>
                    </div>
                  ))}
                </div>
              }
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-4">Active Emergency Requests</h3>
              {emergencyRequests.filter(r => r.status === 'Pending').length === 0
                ? <p className="text-center py-8 text-slate-400 text-sm">No active emergency requests.</p>
                : <div className="divide-y divide-slate-100">
                  {emergencyRequests.filter(r => r.status === 'Pending').slice(0, 3).map(r => (
                    <div key={r.id} className="py-3.5 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{r.neededBloodType} needed for {r.petName}</p>
                        <p className="text-xs text-slate-400">{r.location}</p>
                      </div>
                      <button onClick={() => handleResolveRequest(r.id)} className="bg-rose-100 text-rose-700 text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-rose-200">Resolve</button>
                    </div>
                  ))}
                </div>
              }
            </div>
          </div>
        </>
      )}

      {/* ── PET OWNERS ── */}
      {currentPath === '/admin/owners' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-800">Pet Owners</h3>
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                <tr>{['Full Name','Email','Contact','Address'].map(h => <th key={h} className="px-6 py-4">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {users.filter(u => u.role === 'Owner').map(u => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-bold text-slate-800">{u.fullName}</td>
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4">{u.contactNumber}</td>
                    <td className="px-6 py-4">{u.address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── PET SITTERS ── */}
      {currentPath === '/admin/sitters' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-800">Pet Sitters</h3>
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                <tr>{['Full Name','Email','Contact','Address','Verification'].map(h => <th key={h} className="px-6 py-4">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {users.filter(u => u.role === 'Sitter').map(u => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-bold text-slate-800">{u.fullName}</td>
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4">{u.contactNumber}</td>
                    <td className="px-6 py-4">{u.address}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${u.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {u.isVerified ? <ShieldCheck size={12}/> : null}{u.isVerified ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── PETS ── */}
      {currentPath === '/admin/pets' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-800">All Registered Pets</h3>
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                <tr>{['Pet Name','Species','Breed','Age','Owner','Temperament','Medical Needs','Blood Donor'].map(h=><th key={h} className="px-5 py-4">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {pets.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-bold text-slate-800 flex items-center gap-2"><PawPrint size={14} className="text-amber-500"/>{p.name}</td>
                    <td className="px-5 py-4">{p.species}</td>
                    <td className="px-5 py-4">{p.breed}</td>
                    <td className="px-5 py-4">{p.age} yr{p.age !== 1 ? 's' : ''}</td>
                    <td className="px-5 py-4">{p.ownerName}</td>
                    <td className="px-5 py-4">{p.temperament}</td>
                    <td className="px-5 py-4 text-xs">{p.medicalNeeds || '—'}</td>
                    <td className="px-5 py-4">
                      {p.isDonor
                        ? <span className="bg-red-100 text-red-700 font-bold text-xs px-2.5 py-1 rounded-full">Donor • {p.bloodType}</span>
                        : <span className="text-slate-300 text-xs">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── BLOOD DONORS ── */}
      {currentPath === '/admin/blood-donors' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-800">Blood Donor Registry</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-x-auto">
              <div className="p-6 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase">Registered Donors</p>
                <h3 className="text-2xl font-black text-slate-800 mt-1">{pets.filter(p=>p.isDonor).length} Pets</h3>
              </div>
              <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                  <tr>{['Pet','Breed','Blood Type','Owner'].map(h=><th key={h} className="px-5 py-4">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pets.filter(p=>p.isDonor).map(p => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-bold text-slate-800">{p.name} <span className="font-normal text-slate-400 text-xs">({p.species})</span></td>
                      <td className="px-5 py-4 text-sm text-slate-600">{p.breed}</td>
                      <td className="px-5 py-4"><span className="bg-red-100 text-red-700 font-black text-xs px-2.5 py-1 rounded-full">{p.bloodType}</span></td>
                      <td className="px-5 py-4 text-sm text-slate-600">{p.ownerName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800">Active Emergency Requests</h3>
              <div className="divide-y divide-slate-100">
                {emergencyRequests.map(r => (
                  <div key={r.id} className="py-4 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-slate-800"><span className="text-red-600">{r.neededBloodType}</span> needed for {r.petName}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{r.location} • {r.contactNumber}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${r.status === 'Resolved' ? 'bg-slate-100 text-slate-500' : 'bg-red-100 text-red-700 animate-pulse'}`}>{r.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── PET HOTELS ── */}
      {currentPath === '/admin/hotels' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-800">Pet Hotel Partners</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map(h => (
              <div key={h.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
                <div>
                  {/* Prototype Image Addition for Pet Hotel */}
                  <div className="w-full h-32 mb-4 rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center relative">
                      <img 
                          src={`https://loremflickr.com/320/240/hotel,building?random=${h.id}`} 
                          alt={`Hotel ${h.name}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x200?text=Hotel';
                          }}
                      />
                      <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1 shadow-sm text-amber-600">
                        {h.rating} <Star size={12} className="fill-amber-500 text-amber-500"/>
                      </div>
                  </div>

                  <h4 className="text-base font-black text-slate-800">{h.name}</h4>
                  <p className="text-xs text-slate-500 mt-1">{h.address}</p>
                  <p className="text-xs text-slate-600 mt-1 font-semibold">{h.contactNumber}</p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-black ${h.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>{h.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── VERIFICATION REQUESTS ── */}
      {currentPath === '/admin/verifications' && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Verification Requests Queue</h3>
          
          {/* Metrics Visualization */}
          {reports && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <h4 className="text-sm font-bold text-slate-800 mb-4">Sitter Verification Breakdown</h4>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie 
                      data={[
                        { name: 'Fully Verified', value: reports.sitterVerificationStats.fullyVerified },
                        { name: 'Verified', value: reports.sitterVerificationStats.verified },
                        { name: 'Conditional', value: reports.sitterVerificationStats.conditional },
                        { name: 'Not Verified', value: reports.sitterVerificationStats.notVerified }
                      ]} 
                      cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`} labelLine={false} fontSize={11}
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#3b82f6" />
                      <Cell fill="#f59e0b" />
                      <Cell fill="#ef4444" />
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <h4 className="text-sm font-bold text-slate-800 mb-4">Compliance Metrics</h4>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={[
                    { name: 'Care Reporting', score: reports.careReportingComplianceRate },
                    { name: 'Update Response', score: reports.updateResponseCompliance },
                    { name: 'AI Match', score: reports.aiMatchSuccessRate }
                  ]} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', fontSize: 12 }} />
                    <Bar dataKey="score" fill="#8b5cf6" radius={[0, 6, 6, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {pendingVerifications.length === 0
            ? <div className="bg-white p-8 rounded-3xl border border-slate-100 text-center text-slate-400"><FolderLock size={48} className="mx-auto mb-2 text-slate-300"/><p className="text-sm">No pending verification requests.</p></div>
            : <div className="space-y-4">
              {pendingVerifications.map(s => (
                <div key={s.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                  <div className="flex flex-wrap gap-3 justify-between items-start">
                    <div>
                      <h4 className="text-base font-black text-slate-800">{s.fullName}</h4>
                      <p className="text-xs text-slate-400">{s.email} • {s.contactNumber} • {s.address}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button onClick={() => setScoringSitterId(scoringSitterId === s.id ? null : s.id)} className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer">Review & Score Documents</button>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="block text-slate-400 font-bold uppercase mb-1">Government ID</span>
                      {s.idDocumentUrl ? <a href={s.idDocumentUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-amber-500 hover:underline font-bold">View File <ExternalLink size={12}/></a> : <span className="text-slate-400">Not provided</span>}
                    </div>
                    <div>
                      <span className="block text-slate-400 font-bold uppercase mb-1">Police Clearance</span>
                      {s.clearanceDocumentUrl ? <a href={s.clearanceDocumentUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-amber-500 hover:underline font-bold">View File <ExternalLink size={12}/></a> : <span className="text-slate-400">Not provided</span>}
                    </div>
                  </div>

                  {scoringSitterId === s.id && (
                    <div className="mt-4 p-5 bg-white border border-amber-200 rounded-2xl shadow-sm animate-zoom-in">
                      <h5 className="font-bold text-sm text-slate-800 mb-4">Document Scoring & SVS Assignment</h5>
                      
                      <div className="grid grid-cols-2 gap-6 mb-4">
                        <div className="space-y-3">
                          <h6 className="text-xs font-bold text-slate-500 uppercase">Competency (1-100)</h6>
                          {[
                            { id: 'petHandlingScore', label: 'Pet Handling' },
                            { id: 'feedingScore', label: 'Feeding' },
                            { id: 'groomingScore', label: 'Grooming' },
                            { id: 'medAssistScore', label: 'Medical Assistance' },
                            { id: 'emergencyCareScore', label: 'Emergency Care' }
                          ].map(f => (
                            <div key={f.id} className="flex justify-between items-center text-sm">
                              <label className="text-slate-600 font-medium">{f.label}</label>
                              <input 
                                type="number" min="0" max="100" 
                                value={(scores as any)[f.id]} 
                                onChange={(e) => setScores({...scores, [f.id]: Number(e.target.value)})}
                                className="w-20 border border-slate-200 rounded-lg px-2 py-1 text-right focus:outline-none focus:ring-1 focus:ring-amber-500" 
                              />
                            </div>
                          ))}
                        </div>
                        <div className="space-y-3">
                          <h6 className="text-xs font-bold text-slate-500 uppercase">Interview (1-100)</h6>
                          {[
                            { id: 'interviewExpScore', label: 'Experience' },
                            { id: 'interviewCommScore', label: 'Communication' },
                            { id: 'interviewRelScore', label: 'Reliability' },
                            { id: 'interviewProfScore', label: 'Professionalism' }
                          ].map(f => (
                            <div key={f.id} className="flex justify-between items-center text-sm">
                              <label className="text-slate-600 font-medium">{f.label}</label>
                              <input 
                                type="number" min="0" max="100" 
                                value={(scores as any)[f.id]} 
                                onChange={(e) => setScores({...scores, [f.id]: Number(e.target.value)})}
                                className="w-20 border border-slate-200 rounded-lg px-2 py-1 text-right focus:outline-none focus:ring-1 focus:ring-amber-500" 
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end items-center gap-3 pt-4 border-t border-slate-100">
                        <button onClick={() => setScoringSitterId(null)} className="px-4 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 font-bold text-xs rounded-xl cursor-pointer">Cancel</button>
                        <button onClick={() => handleScoreSubmit(false)} className="px-4 py-2 border border-slate-200 text-rose-500 hover:bg-rose-50 font-bold text-xs rounded-xl cursor-pointer">Reject</button>
                        <button onClick={() => handleScoreSubmit(true)} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer">Submit Scores & Approve</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          }
        </div>
      )}

      {/* ── TRANSACTION DASHBOARD ── */}
      {currentPath === '/admin/transactions-dashboard' && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Transaction Dashboard</h3>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
            {[
              { label: 'Total', value: txStats.total, color: 'from-slate-700 to-slate-800', textColor: 'text-white', icon: <FileText size={18}/> },
              { label: 'Pending', value: txStats.pending, color: 'from-amber-400 to-amber-500', textColor: 'text-white', icon: <Clock size={18}/> },
              { label: 'Approved', value: txStats.approved, color: 'from-emerald-400 to-emerald-500', textColor: 'text-white', icon: <CheckCircle2 size={18}/> },
              { label: 'In Progress', value: txStats.inProgress, color: 'from-blue-400 to-blue-500', textColor: 'text-white', icon: <TrendingUp size={18}/> },
              { label: 'Completed', value: txStats.completed, color: 'from-violet-400 to-violet-500', textColor: 'text-white', icon: <CheckCircle2 size={18}/> },
              { label: 'Cancelled', value: txStats.cancelled, color: 'from-rose-400 to-rose-500', textColor: 'text-white', icon: <XCircle size={18}/> },
              { label: 'Emergency', value: txStats.emergency, color: 'from-red-600 to-red-700', textColor: 'text-white', icon: <AlertCircle size={18}/> },
            ].map(card => (
              <div key={card.label} className={`bg-gradient-to-br ${card.color} p-4 rounded-2xl shadow-sm`}>
                <div className={`${card.textColor} flex items-center justify-between mb-2`}>
                  {card.icon}
                </div>
                <h3 className={`text-2xl font-black ${card.textColor}`}>{card.value}</h3>
                <p className={`text-xs font-bold mt-1 ${card.textColor} opacity-80`}>{card.label}</p>
              </div>
            ))}
          </div>

          {/* Revenue Card */}
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6 rounded-3xl shadow-sm text-white flex items-center justify-between">
            <div>
              <p className="text-sm font-bold opacity-80">Total Revenue (Completed Bookings)</p>
              <h2 className="text-4xl font-black mt-1">₱{txStats.revenue.toLocaleString()}</h2>
            </div>
            <DollarSign size={56} className="opacity-20" />
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h4 className="text-sm font-bold text-slate-800 mb-4">Monthly Bookings & Revenue</h4>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={monthlyBookings} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="bookings" fill="#f59e0b" radius={[6, 6, 0, 0]} name="Bookings" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h4 className="text-sm font-bold text-slate-800 mb-4">Booking Status Distribution</h4>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false} fontSize={11}>
                    {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h4 className="text-sm font-bold text-slate-800 mb-4">Emergency Request Trends</h4>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={emergencyTrends} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="emergGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', fontSize: 12 }} />
                  <Area type="monotone" dataKey="requests" stroke="#ef4444" strokeWidth={2.5} fill="url(#emergGrad)" name="Requests" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h4 className="text-sm font-bold text-slate-800 mb-4">Monthly Revenue Trend</h4>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={monthlyBookings} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', fontSize: 12 }} formatter={(v: any) => `₱${v.toLocaleString()}`} />
                  <Line type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={3} dot={{ fill: '#f59e0b', r: 4 }} name="Revenue" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ── BOOKING TRANSACTIONS ── */}
      {currentPath === '/admin/bookings' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-xl font-bold text-slate-800">Booking Transactions</h3>
            <div className="flex flex-wrap gap-2">
              {['All', 'Pending', 'Approved', 'In Progress', 'Completed', 'Cancelled'].map(s => (
                <button key={s} onClick={() => setBookingStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${bookingStatusFilter === s ? 'bg-amber-500 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            placeholder="Search by Transaction ID, Owner, Pet, or Sitter..."
            value={bookingSearch}
            onChange={e => setBookingSearch(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 placeholder-slate-400"
          />

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                <tr>
                  {['Txn ID','Booking','Owner','Pet','Type','Sitter','Dates','Amount','Payment','Status','Actions'].map(h => (
                    <th key={h} className="px-4 py-4 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredBookings.length === 0 && (
                  <tr><td colSpan={11} className="px-6 py-12 text-center text-slate-400 text-sm">No bookings found.</td></tr>
                )}
                {filteredBookings.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-4 font-mono font-bold text-xs text-slate-800 whitespace-nowrap">{b.transactionId}</td>
                    <td className="px-4 py-4 font-mono text-slate-400 text-xs">#{b.id}</td>
                    <td className="px-4 py-4 font-semibold whitespace-nowrap">{b.ownerName}</td>
                    <td className="px-4 py-4 whitespace-nowrap">{b.petName}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-slate-500">{b.petSpecies}</td>
                    <td className="px-4 py-4 whitespace-nowrap">{b.sitterName}</td>
                    <td className="px-4 py-4 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(b.startDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })} – {new Date(b.endDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: '2-digit' })}
                    </td>
                    <td className="px-4 py-4 font-bold whitespace-nowrap">₱{b.totalPrice.toLocaleString()}</td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${PAYMENT_COLORS[b.paymentStatus] || 'bg-slate-100 text-slate-600'}`}>{b.paymentStatus}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-black whitespace-nowrap ${STATUS_COLORS[b.status] || 'bg-slate-100 text-slate-600'}`}>{b.status}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5 flex-nowrap">
                        <button onClick={() => setSelectedBooking(b)} title="View Details" className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"><Eye size={15}/></button>
                        {b.status === 'Pending' && <>
                          <button onClick={() => handleBookingAction(b.id, 'Approved')} title="Approve" className="p-1.5 text-emerald-500 hover:bg-emerald-50 rounded-lg"><CheckCircle2 size={15}/></button>
                          <button onClick={() => handleBookingAction(b.id, 'Cancelled')} title="Reject" className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"><XCircle size={15}/></button>
                        </>}
                        {b.status === 'Approved' && <button onClick={() => handleBookingAction(b.id, 'In Progress')} title="Mark In Progress" className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg"><Clock size={15}/></button>}
                        {b.status === 'In Progress' && <button onClick={() => handleBookingAction(b.id, 'Completed')} title="Mark Completed" className="p-1.5 text-violet-500 hover:bg-violet-50 rounded-lg"><Check size={15}/></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-slate-400 text-right">Showing {filteredBookings.length} of {bookings.length} transactions</p>
        </div>
      )}

      {/* ── PAYMENTS ── */}
      {currentPath === '/admin/payments' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-800">Payment Records</h3>
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                <tr>{['Txn ID','Payer','Amount','Date','Method','Status'].map(h=><th key={h} className="px-6 py-4">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {payments.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono font-bold text-xs text-slate-800">{p.transactionId}</td>
                    <td className="px-6 py-4 font-semibold">{p.payerName}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">₱{p.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-xs text-slate-400">{new Date(p.date).toLocaleString('en-PH')}</td>
                    <td className="px-6 py-4 text-xs"><span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-bold"><CreditCard size={10} className="inline mr-1"/>{p.method}</span></td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black ${p.status === 'Successful' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>{p.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── EMERGENCY REQUESTS ── */}
      {currentPath === '/admin/emergency' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-800">Emergency Requests</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <h4 className="text-sm font-bold text-slate-800">Blood Donor Registry</h4>
              <div className="divide-y divide-slate-100">
                {pets.filter(p => p.isDonor).map(p => (
                  <div key={p.id} className="py-3.5 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-slate-800">{p.name} <span className="font-normal text-slate-400">({p.species})</span></p>
                      <p className="text-xs text-slate-400">{p.breed} • {p.ownerName}</p>
                    </div>
                    <span className="bg-red-100 text-red-700 font-black text-xs px-2.5 py-1 rounded-full">{p.bloodType}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <h4 className="text-sm font-bold text-slate-800">All Emergency Requests</h4>
              <div className="divide-y divide-slate-100">
                {emergencyRequests.map(r => (
                  <div key={r.id} className="py-4 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-slate-800"><span className="text-red-600">{r.neededBloodType}</span> for {r.petName} ({r.species})</p>
                      <p className="text-xs text-slate-400 mt-0.5">{r.location} • {r.contactNumber}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{new Date(r.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${r.status === 'Resolved' ? 'bg-slate-100 text-slate-500' : 'bg-red-100 text-red-700 animate-pulse'}`}>{r.status}</span>
                      {r.status === 'Pending' && <button onClick={() => handleResolveRequest(r.id)} className="text-xs text-amber-500 hover:text-amber-600 font-bold">Resolve</button>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── HOTEL RESERVATIONS ── */}
      {currentPath === '/admin/hotel-reservations' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-800">Hotel Reservations</h3>
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                <tr>{['Hotel','Owner','Pet','Check-In','Check-Out','Amount','Status'].map(h=><th key={h} className="px-6 py-4">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {hotelReservations.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-bold text-slate-800 flex items-center gap-2"><Hotel size={14} className="text-amber-500"/>{r.hotelName}</td>
                    <td className="px-6 py-4">{r.ownerName}</td>
                    <td className="px-6 py-4">{r.petName}</td>
                    <td className="px-6 py-4 text-xs">{new Date(r.checkIn).toLocaleDateString('en-PH', { dateStyle: 'medium' })}</td>
                    <td className="px-6 py-4 text-xs">{new Date(r.checkOut).toLocaleDateString('en-PH', { dateStyle: 'medium' })}</td>
                    <td className="px-6 py-4 font-bold">₱{r.totalAmount.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black ${r.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'}`}>{r.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── BOOKING REPORTS ── */}
      {currentPath === '/admin/reports/bookings' && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Booking Reports</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Bookings', value: txStats.total, color: 'bg-slate-800 text-white' },
              { label: 'Completed', value: txStats.completed, color: 'bg-violet-500 text-white' },
              { label: 'In Progress', value: txStats.inProgress, color: 'bg-blue-500 text-white' },
              { label: 'Pending', value: txStats.pending, color: 'bg-amber-500 text-white' },
            ].map(c => (
              <div key={c.label} className={`${c.color} p-5 rounded-2xl shadow-sm`}>
                <h3 className="text-3xl font-black">{c.value}</h3>
                <p className="text-xs font-bold mt-1 opacity-80">{c.label}</p>
              </div>
            ))}
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 mb-4">Monthly Booking Volume</h4>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyBookings} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', fontSize: 12 }} />
                <Bar dataKey="bookings" fill="#f59e0b" radius={[6, 6, 0, 0]} name="Bookings" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── REVENUE REPORTS ── */}
      {currentPath === '/admin/reports/revenue' && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Revenue Reports</h3>
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6 rounded-3xl text-white flex items-center justify-between shadow-lg">
            <div>
              <p className="text-sm font-bold opacity-80">Total Revenue Collected</p>
              <h2 className="text-5xl font-black mt-1">₱{txStats.revenue.toLocaleString()}</h2>
              <p className="text-xs mt-2 opacity-70">From {txStats.completed} completed bookings</p>
            </div>
            <DollarSign size={72} className="opacity-20"/>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 mb-4">Monthly Revenue</h4>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthlyBookings} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', fontSize: 12 }} formatter={(v: any) => `₱${v.toLocaleString()}`} />
                <Line type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={3} dot={{ fill: '#f59e0b', strokeWidth: 2, r: 5 }} name="Revenue"/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── EMERGENCY REPORTS ── */}
      {currentPath === '/admin/reports/emergency' && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Emergency Reports</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Total Requests', value: emergencyRequests.length, color: 'bg-red-600 text-white', icon: <AlertCircle size={22}/> },
              { label: 'Pending', value: emergencyRequests.filter(r=>r.status==='Pending').length, color: 'bg-amber-500 text-white', icon: <Clock size={22}/> },
              { label: 'Resolved', value: emergencyRequests.filter(r=>r.status==='Resolved').length, color: 'bg-emerald-500 text-white', icon: <CheckCircle2 size={22}/> },
            ].map(c => (
              <div key={c.label} className={`${c.color} p-6 rounded-2xl flex items-center gap-4 shadow-sm`}>
                {c.icon}<div><h3 className="text-3xl font-black">{c.value}</h3><p className="text-xs font-bold opacity-80 mt-1">{c.label}</p></div>
              </div>
            ))}
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 mb-4">Emergency Request Trends</h4>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={emergencyTrends} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="emergGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', fontSize: 12 }} />
                <Area type="monotone" dataKey="requests" stroke="#ef4444" strokeWidth={2.5} fill="url(#emergGrad2)" name="Requests" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                <tr>{['Blood Type Needed','Pet','Species','Location','Contact','Date','Status'].map(h=><th key={h} className="px-6 py-4">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {emergencyRequests.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4"><span className="bg-red-100 text-red-700 font-black text-xs px-2.5 py-1 rounded-full">{r.neededBloodType}</span></td>
                    <td className="px-6 py-4 font-bold text-slate-800">{r.petName}</td>
                    <td className="px-6 py-4">{r.species}</td>
                    <td className="px-6 py-4">{r.location}</td>
                    <td className="px-6 py-4">{r.contactNumber}</td>
                    <td className="px-6 py-4 text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString('en-PH')}</td>
                    <td className="px-6 py-4"><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${r.status==='Resolved' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── SETTINGS ── */}
      {currentPath === '/admin/settings' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm max-w-md space-y-4">
          <h3 className="text-lg font-black text-slate-800 flex items-center space-x-2">
            <SettingsIcon size={22} className="text-slate-600" /><span>Admin Settings</span>
          </h3>
          <p className="text-sm text-slate-500">Global settings for the SmartPaw-tel platform.</p>
          <div className="space-y-3.5 pt-2 text-sm">
            {[['HQ Address', 'Davao City, Philippines'], ['Developer Build', 'v2.0.0-PRO'], ['Frontend Mode', 'Mock API Layer']].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2 border-b border-slate-50">
                <span className="text-slate-400 font-semibold">{k}</span>
                <span className="font-bold text-slate-800">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── BOOKING DETAIL MODAL ── */}
      {selectedBooking && (
        <BookingDetailModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onAction={(id, status) => { handleBookingAction(id, status); }}
        />
      )}

    </div>
  );
}
