import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarDays, CheckSquare, PawPrint, MessageSquare, Star,
  Settings as SettingsIcon, Send, ShieldAlert, ShieldCheck,
  Check, X, Phone, MapPin, Mail, Briefcase, DollarSign,
  FileText, Award, Clock, TrendingUp, Heart, ExternalLink,
  AlertTriangle, CheckCircle2
} from 'lucide-react';
import api from '../../services/api';
import { signalRService } from '../../services/signalrService';

interface Booking {
  id: number; transactionId?: string;
  ownerId: number; ownerName: string;
  sitterId: number; sitterName: string;
  petId: number; petName: string; petSpecies: string;
  serviceType?: string; startDate: string; endDate: string;
  status: string; paymentStatus?: string; totalPrice: number;
  notes?: string; createdAt: string;
  review?: { rating: number; comment: string };
}

const STATUS_COLORS: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  'In Progress': 'bg-blue-50 text-blue-700 border border-blue-200',
  Completed: 'bg-violet-50 text-violet-700 border border-violet-200',
  Cancelled: 'bg-red-50 text-red-700 border border-red-200',
};

export default function SitterDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  const [profile, setProfile] = useState<any>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [selectedContact, setSelectedContact] = useState<any | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Profile Edit fields
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');
  const [experienceYears, setExperienceYears] = useState(1);
  const [skills, setSkills] = useState('');
  const [dailyRate, setDailyRate] = useState(500);
  const [bio, setBio] = useState('');

  // Availability state
  const [availabilityList, setAvailabilityList] = useState<string[]>([]);
  const [newAvailabilityDate, setNewAvailabilityDate] = useState('');

  // Sitter Verification state
  const [verification, setVerification] = useState<any>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selfiePhoto, setSelfiePhoto] = useState<File | null>(null);
  const [barangayClearance, setBarangayClearance] = useState<File | null>(null);
  const [nbiClearance, setNbiClearance] = useState<File | null>(null);
  const [referencesText, setReferencesText] = useState('');
  const [submittingVerif, setSubmittingVerif] = useState(false);

  // Safety log form state
  const [safetyLogBookingId, setSafetyLogBookingId] = useState<number | string>('');
  const [feedingNotes, setFeedingNotes] = useState('');
  const [medicationLogs, setMedicationLogs] = useState('');
  const [appetite, setAppetite] = useState('Normal');
  const [activityLevel, setActivityLevel] = useState('Active');
  const [mood, setMood] = useState('Happy');
  const [medicationStatus, setMedicationStatus] = useState('None');
  const [healthObservation, setHealthObservation] = useState('Healthy');
  const [safetyNotes, setSafetyNotes] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [submittingLog, setSubmittingLog] = useState(false);

  const fetchSitterData = async () => {
    setLoading(true);
    try {
      const profRes = await api.get('/sitter/profile');
      const p = profRes.data;
      setProfile(p);
      setFullName(p.fullName || '');
      setContactNumber(p.contactNumber || '');
      setAddress(p.address || '');
      setExperienceYears(p.experienceYears || 1);
      setSkills(p.skills || '');
      setDailyRate(p.dailyRate || 500);
      setBio(p.bio || 'Passionate pet sitter with hands-on experience caring for dogs, cats, and other companion animals. I treat every pet as my own.');
      const parsedAvailability = JSON.parse(p.availabilitySchedule || '[]');
      setAvailabilityList(parsedAvailability);

      const bookingsRes = await api.get('/booking');
      setBookings(bookingsRes.data);

      try {
        const verifRes = await api.get('/sitter/verification');
        setVerification(verifRes.data);
      } catch (err) {
        console.error('Error fetching verification status:', err);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingVerif(true);
    try {
      const formData = new FormData();
      if (selfiePhoto) formData.append('selfiePhoto', selfiePhoto);
      if (barangayClearance) formData.append('barangayClearance', barangayClearance);
      if (nbiClearance) formData.append('nbiClearance', nbiClearance);
      if (referencesText) formData.append('references', referencesText);

      await api.put('/sitter/verification/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert('Verification documents uploaded successfully!');
      setShowUploadModal(false);
      fetchSitterData();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to upload verification documents.');
    } finally {
      setSubmittingVerif(false);
    }
  };

  const handleSafetyLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!safetyLogBookingId) {
      alert('Please select a booking.');
      return;
    }
    setSubmittingLog(true);
    try {
      const formData = new FormData();
      formData.append('bookingId', safetyLogBookingId.toString());
      if (photoFile) formData.append('photo', photoFile);
      if (videoFile) formData.append('video', videoFile);
      formData.append('feedingNotes', feedingNotes);
      formData.append('medicationLogs', medicationLogs);
      formData.append('appetite', appetite);
      formData.append('activityLevel', activityLevel);
      formData.append('mood', mood);
      formData.append('medicationStatus', medicationStatus);
      formData.append('healthObservation', healthObservation);
      formData.append('notes', safetyNotes);

      await api.post('/sitter/updates', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      alert('Safety status report submitted successfully!');
      setSafetyLogBookingId('');
      setFeedingNotes('');
      setMedicationLogs('');
      setAppetite('Normal');
      setActivityLevel('Active');
      setMood('Happy');
      setMedicationStatus('None');
      setHealthObservation('Healthy');
      setSafetyNotes('');
      setPhotoFile(null);
      setVideoFile(null);
      fetchSitterData();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to submit safety report.');
    } finally {
      setSubmittingLog(false);
    }
  };

  useEffect(() => { fetchSitterData(); }, [currentPath]);

  const fetchContactsAndMessages = async () => {
    try {
      const contactsRes = await api.get('/message/contacts');
      setContacts(contactsRes.data);
      if (selectedContact) {
        const msgRes = await api.get(`/message/${selectedContact.id}`);
        setMessages(msgRes.data);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (currentPath === '/sitter/messages') {
      fetchContactsAndMessages();
      
      // Start SignalR
      signalRService.startConnection();

      // Listen for incoming messages
      const handleIncomingMessage = (message: any) => {
        setMessages((prev) => {
          if (selectedContact && (message.senderId === selectedContact.id || message.receiverId === selectedContact.id)) {
            if (!prev.find(m => m.id === message.id)) {
              return [...prev, message];
            }
          }
          return prev;
        });
        fetchContactsAndMessages();
      };

      signalRService.addMessageListener(handleIncomingMessage);

      return () => {
        signalRService.removeMessageListener(handleIncomingMessage);
        signalRService.stopConnection();
      };
    }
  }, [currentPath, selectedContact]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedContact) return;
    try {
      const newMsg = { id: Date.now(), senderId: profile?.id, receiverId: selectedContact.id, content: chatInput, createdAt: new Date().toISOString() };
      setMessages(prev => [...prev, newMsg]);
      setChatInput('');
    } catch (err) { console.error(err); }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put('/sitter/profile', { fullName, contactNumber, address, experienceYears, skills, dailyRate });
      alert('Profile updated successfully!');
      fetchSitterData();
    } catch (err) { console.error(err); alert('Failed to update profile.'); }
  };

  const handleAddAvailability = async () => {
    if (!newAvailabilityDate) return;
    if (availabilityList.includes(newAvailabilityDate)) { alert('Date already added.'); return; }
    const updated = [...availabilityList, newAvailabilityDate].sort();
    setAvailabilityList(updated);
    setNewAvailabilityDate('');
    await saveAvailability(updated);
  };

  const handleRemoveAvailability = async (date: string) => {
    const updated = availabilityList.filter(d => d !== date);
    setAvailabilityList(updated);
    await saveAvailability(updated);
  };

  const saveAvailability = async (list: string[]) => {
    try {
      await api.put('/sitter/availability', { availabilitySchedule: JSON.stringify(list) });
    } catch (err) { console.error(err); }
  };

  const handleBookingAction = async (id: number, status: string) => {
    try {
      await api.put(`/booking/${id}/status`, { status });
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    } catch (err) { console.error(err); }
  };

  const loggedUser = (() => {
    try { return JSON.parse(localStorage.getItem('smartpaw_user') || '{}'); } catch { return {}; }
  })();

  const myBookings = bookings; // In real app would filter by sitterId

  if (loading && !profile) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-amber-500 border-t-transparent"></div>
    </div>
  );

  return (
    <div className="space-y-6">

      {/* ── DASHBOARD OVERVIEW ── */}
      {currentPath === '/sitter/dashboard' && (
        <>
          {/* Trust Verification Progress Wizard */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                  <Award className="text-amber-500" size={24} />
                  <span>Sitter Trust & Verification Progress</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">Complete the stages below to raise your Sitter Verification Score (SVS) and earn verified status badges.</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className={`px-3 py-1 rounded-xl text-xs font-black border uppercase ${
                  verification?.verificationBadge === 'Fully Verified Professional Sitter' 
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                    : verification?.verificationBadge === 'Verified Sitter'
                      ? 'bg-blue-100 text-blue-800 border-blue-200'
                      : verification?.verificationBadge === 'Conditional Verification'
                        ? 'bg-amber-100 text-amber-800 border-amber-200'
                        : 'bg-rose-100 text-rose-800 border-rose-200'
                }`}>
                  {verification?.verificationBadge || 'Not Verified'}
                </span>
                <span className="text-xs font-bold text-slate-500">SVS Score: <strong className="text-slate-800 font-black">{verification?.svsScore ?? 0}/100</strong></span>
              </div>
            </div>

            {/* Stages Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
              {/* Stage 1 */}
              {(() => {
                const hasSelfie = !!verification?.selfieUrl;
                const hasGovId = !!profile?.idDocumentUrl;
                const hasContactInfo = !!profile?.contactNumber && !!profile?.address;
                const complied = hasSelfie && hasGovId && hasContactInfo;
                return (
                  <div className={`p-4 rounded-2xl border ${complied ? 'bg-emerald-50/40 border-emerald-100' : 'bg-slate-50/50 border-slate-100'} space-y-2`}>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-slate-400">Stage 1</span>
                      {complied ? <CheckCircle2 className="text-emerald-500" size={16} /> : <AlertTriangle className="text-amber-500" size={16} />}
                    </div>
                    <h4 className="text-xs font-black text-slate-700">Identity Compliance</h4>
                    <ul className="text-[10px] text-slate-500 space-y-1">
                      <li className="flex items-center gap-1"><span>{hasSelfie ? '✅' : '❌'}</span> Selfie Photo</li>
                      <li className="flex items-center gap-1"><span>{hasGovId ? '✅' : '❌'}</span> Government ID</li>
                      <li className="flex items-center gap-1"><span>{hasContactInfo ? '✅' : '❌'}</span> Contact Details</li>
                    </ul>
                  </div>
                );
              })()}

              {/* Stage 2 */}
              {(() => {
                const hasBarangay = !!verification?.barangayClearanceUrl;
                const hasPolice = !!verification?.policeClearanceUrl || !!profile?.clearanceDocumentUrl;
                const hasNbi = !!verification?.nbiClearanceUrl;
                const hasReferences = !!verification?.references;
                const complied = hasBarangay && hasPolice && hasNbi && hasReferences;
                return (
                  <div className={`p-4 rounded-2xl border ${complied ? 'bg-emerald-50/40 border-emerald-100' : 'bg-slate-50/50 border-slate-100'} space-y-2`}>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-slate-400">Stage 2</span>
                      {complied ? <CheckCircle2 className="text-emerald-500" size={16} /> : <AlertTriangle className="text-amber-500" size={16} />}
                    </div>
                    <h4 className="text-xs font-black text-slate-700">Clearance & Trust</h4>
                    <ul className="text-[10px] text-slate-500 space-y-1">
                      <li className="flex items-center gap-1"><span>{hasBarangay ? '✅' : '❌'}</span> Barangay</li>
                      <li className="flex items-center gap-1"><span>{hasPolice ? '✅' : '❌'}</span> Police Clearance</li>
                      <li className="flex items-center gap-1"><span>{hasNbi ? '✅' : '❌'}</span> NBI Clearance</li>
                      <li className="flex items-center gap-1"><span>{hasReferences ? '✅' : '❌'}</span> References</li>
                    </ul>
                  </div>
                );
              })()}

              {/* Stage 3 */}
              {(() => {
                const hasScores = (verification?.petHandlingScore ?? 0) > 0;
                const avg = hasScores ? ((verification.petHandlingScore + verification.feedingScore + verification.groomingScore + verification.medAssistScore + verification.emergencyCareScore) / 5) : 0;
                return (
                  <div className={`p-4 rounded-2xl border ${hasScores ? 'bg-emerald-50/40 border-emerald-100' : 'bg-slate-50/50 border-slate-100'} space-y-2`}>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-slate-400">Stage 3</span>
                      {hasScores ? <CheckCircle2 className="text-emerald-500" size={16} /> : <Clock className="text-slate-400" size={16} />}
                    </div>
                    <h4 className="text-xs font-black text-slate-700">Competency (30%)</h4>
                    {hasScores ? (
                      <div className="space-y-1 text-[10px] text-slate-500">
                        <p>Avg Score: <strong className="text-emerald-600 font-bold">{avg.toFixed(0)}%</strong></p>
                        <p className="text-[8px] leading-tight">Handling, Feeding, Grooming, Medication, Emergency Care graded by Admin</p>
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-400">Pending evaluation scores from Admin reviews.</p>
                    )}
                  </div>
                );
              })()}

              {/* Stage 4 */}
              {(() => {
                const hasScores = (verification?.interviewExpScore ?? 0) > 0;
                const avg = hasScores ? ((verification.interviewExpScore + verification.interviewCommScore + verification.interviewRelScore + verification.interviewProfScore) / 4) : 0;
                return (
                  <div className={`p-4 rounded-2xl border ${hasScores ? 'bg-emerald-50/40 border-emerald-100' : 'bg-slate-50/50 border-slate-100'} space-y-2`}>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-slate-400">Stage 4</span>
                      {hasScores ? <CheckCircle2 className="text-emerald-500" size={16} /> : <Clock className="text-slate-400" size={16} />}
                    </div>
                    <h4 className="text-xs font-black text-slate-700">Interview (30%)</h4>
                    {hasScores ? (
                      <div className="space-y-1 text-[10px] text-slate-500">
                        <p>Avg Score: <strong className="text-emerald-600 font-bold">{avg.toFixed(0)}%</strong></p>
                        <p className="text-[8px] leading-tight">Experience, Communication, Relationship, Professionalism graded by Admin</p>
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-400">Pending interview schedule and evaluation scores.</p>
                    )}
                  </div>
                );
              })()}

              {/* Stage 5 */}
              <div className="p-4 rounded-2xl border bg-slate-50 border-slate-100 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400">Stage 5</span>
                  <h4 className="text-xs font-black text-slate-700 mt-2">Active Status</h4>
                </div>
                <div className="text-[10px] text-slate-500 font-semibold mt-2">
                  {profile?.isVerified ? (
                    <p className="text-emerald-600 font-bold flex items-center gap-1"><ShieldCheck size={12}/> Search Visible</p>
                  ) : (
                    <p className="text-rose-500 flex items-center gap-1"><ShieldAlert size={12}/> Hidden from search</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setShowUploadModal(true)}
                className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1 cursor-pointer"
              >
                <FileText size={14} />
                <span>Upload Clearances & Documents</span>
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Pending Requests', value: myBookings.filter(b => b.status === 'Pending').length, color: 'bg-amber-100 text-amber-600', icon: <Clock size={22}/> },
              { label: 'Active Bookings', value: myBookings.filter(b => ['Approved','In Progress'].includes(b.status)).length, color: 'bg-emerald-100 text-emerald-600', icon: <CheckSquare size={22}/> },
              { label: 'Completed Jobs', value: myBookings.filter(b => b.status === 'Completed').length, color: 'bg-violet-100 text-violet-600', icon: <Award size={22}/> },
              { label: 'Reviews Received', value: myBookings.filter(b => b.review).length, color: 'bg-blue-100 text-blue-600', icon: <Star size={22}/> },
            ].map(c => (
              <div key={c.label} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className={`${c.color} p-3.5 rounded-2xl`}>{c.icon}</div>
                <div><p className="text-xs text-slate-500 font-semibold">{c.label}</p><h3 className="text-2xl font-black text-slate-800">{c.value}</h3></div>
              </div>
            ))}
          </div>

          {/* Earnings Summary */}
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6 rounded-3xl text-white flex items-center justify-between shadow-lg">
            <div>
              <p className="text-sm font-bold opacity-80">Total Earnings (Completed)</p>
              <h2 className="text-4xl font-black mt-1">₱{myBookings.filter(b => b.status === 'Completed').reduce((s, b) => s + b.totalPrice, 0).toLocaleString()}</h2>
            </div>
            <DollarSign size={56} className="opacity-20" />
          </div>

          {/* Active Bookings List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-4">Pending Requests</h3>
              {myBookings.filter(b => b.status === 'Pending').length === 0
                ? <p className="text-center py-6 text-slate-400 text-sm">No pending requests.</p>
                : <div className="divide-y divide-slate-100">
                  {myBookings.filter(b => b.status === 'Pending').slice(0, 4).map(b => (
                    <div key={b.id} className="py-3.5 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{b.petName} ({b.petSpecies})</p>
                        <p className="text-xs text-slate-400">{b.ownerName} • {new Date(b.startDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleBookingAction(b.id, 'Approved')} className="bg-emerald-500 hover:bg-emerald-600 text-white p-1.5 rounded-lg"><Check size={14}/></button>
                        <button onClick={() => handleBookingAction(b.id, 'Cancelled')} className="bg-rose-500 hover:bg-rose-600 text-white p-1.5 rounded-lg"><X size={14}/></button>
                      </div>
                    </div>
                  ))}
                </div>
              }
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-4">Active & In-Progress Bookings</h3>
              {myBookings.filter(b => ['Approved','In Progress'].includes(b.status)).length === 0
                ? <p className="text-center py-6 text-slate-400 text-sm">No active bookings at this time.</p>
                : <div className="divide-y divide-slate-100">
                  {myBookings.filter(b => ['Approved','In Progress'].includes(b.status)).slice(0, 4).map(b => (
                    <div key={b.id} className="py-3.5 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{b.petName} for {b.ownerName}</p>
                        <p className="text-xs text-slate-400">{new Date(b.startDate).toLocaleDateString()} – {new Date(b.endDate).toLocaleDateString()}</p>
                      </div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[b.status]}`}>{b.status}</span>
                    </div>
                  ))}
                </div>
              }
            </div>
          </div>

          {/* Recent Reviews */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 mb-4">Recent Reviews</h3>
            {myBookings.filter(b => b.review).length === 0
              ? <p className="text-center py-6 text-slate-400 text-sm">No reviews yet.</p>
              : <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myBookings.filter(b => b.review).slice(0, 4).map(b => (
                  <div key={b.id} className="bg-slate-50 p-4 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-800">{b.ownerName}</p>
                      <div className="flex items-center gap-1 text-amber-500">
                        {[...Array(b.review!.rating)].map((_, i) => <Star key={i} size={12} className="fill-amber-500"/>)}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 italic">"{b.review!.comment}"</p>
                  </div>
                ))}
              </div>
            }
          </div>
        </>
      )}

      {/* ── PROFILE TAB ── */}
      {currentPath === '/sitter/profile' && (
        <div className="space-y-6">
          {/* Profile Header Card */}
          <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 rounded-3xl text-white">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-amber-500 flex items-center justify-center text-3xl font-black text-white shrink-0">
                {(profile?.fullName || fullName || 'S').charAt(0)}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-black">{profile?.fullName || fullName || 'Sitter Name'}</h2>
                <p className="text-slate-400 text-sm mt-0.5">{profile?.skills || skills || 'Pet Sitter'}</p>
                <div className="flex flex-wrap gap-3 mt-3 text-xs">
                  <span className="flex items-center gap-1.5 text-slate-300"><MapPin size={13}/>{profile?.address || address || 'Davao City'}</span>
                  <span className="flex items-center gap-1.5 text-slate-300"><Phone size={13}/>{profile?.contactNumber || contactNumber}</span>
                  <span className="flex items-center gap-1.5 text-slate-300"><Briefcase size={13}/>{profile?.experienceYears || experienceYears} yrs experience</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 items-end">
                <span className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 ${profile?.isVerified ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                  {profile?.isVerified ? <ShieldCheck size={14}/> : <ShieldAlert size={14}/>}
                  {profile?.isVerified ? 'Verified Sitter' : 'Pending Verification'}
                </span>
                <span className="text-sm font-black text-amber-400">₱{profile?.dailyRate || dailyRate}/day</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Edit Profile Form */}
            <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h3 className="text-base font-bold text-slate-800 mb-5">Edit Profile Information</h3>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Full Name</label>
                    <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Contact Number</label>
                    <input type="text" required value={contactNumber} onChange={e => setContactNumber(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"/>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Address / Location</label>
                  <input type="text" required value={address} onChange={e => setAddress(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"/>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Years of Experience</label>
                    <input type="number" min="0" required value={experienceYears} onChange={e => setExperienceYears(Number(e.target.value))}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Daily Rate (₱)</label>
                    <input type="number" min="1" required value={dailyRate} onChange={e => setDailyRate(Number(e.target.value))}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"/>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Specializations / Skills (comma-separated)</label>
                  <input type="text" required value={skills} onChange={e => setSkills(e.target.value)}
                    placeholder="e.g. Dog Specialist, Senior Pet Care, Medical Assistance"
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Bio / About Me</label>
                  <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"/>
                </div>
                <button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm py-3 rounded-2xl shadow-sm transition-colors">
                  Save Changes
                </button>
              </form>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* Stats Summary */}
              <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800">Sitter Statistics</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Total Bookings', value: myBookings.length, icon: <CheckSquare size={15} className="text-amber-500"/> },
                    { label: 'Completed Jobs', value: myBookings.filter(b => b.status === 'Completed').length, icon: <Award size={15} className="text-violet-500"/> },
                    { label: 'Reviews', value: myBookings.filter(b => b.review).length, icon: <Star size={15} className="text-amber-500"/> },
                    { label: 'Avg Rating', value: myBookings.filter(b => b.review).length > 0
                      ? (myBookings.filter(b => b.review).reduce((s, b) => s + (b.review?.rating || 0), 0) / myBookings.filter(b => b.review).length).toFixed(1) + ' ★'
                      : 'N/A', icon: <TrendingUp size={15} className="text-emerald-500"/> },
                    { label: 'Total Earnings', value: '₱' + myBookings.filter(b => b.status === 'Completed').reduce((s, b) => s + b.totalPrice, 0).toLocaleString(), icon: <DollarSign size={15} className="text-emerald-500"/> },
                  ].map(s => (
                    <div key={s.label} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                      <span className="flex items-center gap-2 text-xs text-slate-500 font-semibold">{s.icon}{s.label}</span>
                      <span className="text-sm font-bold text-slate-800">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verification Documents */}
              <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800">Verification Documents</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Government ID', url: profile?.idDocumentUrl },
                    { label: 'Police Clearance', url: profile?.clearanceDocumentUrl },
                  ].map(doc => (
                    <div key={doc.label} className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl">
                      <div>
                        <p className="text-xs font-bold text-slate-700">{doc.label}</p>
                        {doc.url
                          ? <a href={doc.url} target="_blank" rel="noreferrer" className="text-[10px] text-amber-500 hover:underline flex items-center gap-1">View File <ExternalLink size={10}/></a>
                          : <p className="text-[10px] text-slate-400">Not uploaded</p>}
                      </div>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${profile?.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {profile?.isVerified ? 'Verified' : 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-50 p-3 rounded-xl">
                  Verified sitters receive a green badge and appear first in owner searches.
                </p>
              </div>

              {/* Skills Tags */}
              <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-3">Specializations</h3>
                <div className="flex flex-wrap gap-2">
                  {(skills || profile?.skills || '').split(',').map((s: string) => s.trim()).filter(Boolean).map((s: string) => (
                    <span key={s} className="px-3 py-1.5 bg-amber-50 text-amber-700 text-xs font-bold rounded-full border border-amber-100">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── AVAILABILITY SCHEDULE ── */}
      {currentPath === '/sitter/availability' && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Availability Schedule</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <h4 className="text-sm font-bold text-slate-700">Add Available Date</h4>
              <p className="text-xs text-slate-500">Mark the dates when you're available to accept pet sitting requests.</p>
              <div className="flex items-center gap-3">
                <input type="date" value={newAvailabilityDate} onChange={e => setNewAvailabilityDate(e.target.value)}
                  className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-amber-400"/>
                <button onClick={handleAddAvailability} className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer transition-colors">
                  Add
                </button>
              </div>

              <div className="pt-2 border-t border-slate-50">
                <h4 className="font-bold text-slate-700 text-sm mb-3">Your Available Dates ({availabilityList.length})</h4>
                {availabilityList.length === 0
                  ? <p className="text-xs text-slate-400 text-center py-4">No dates added yet.</p>
                  : <div className="flex flex-wrap gap-2 max-h-52 overflow-y-auto">
                    {availabilityList.map(date => (
                      <span key={date} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-800 text-xs font-bold rounded-full border border-amber-100">
                        <CalendarDays size={11}/>
                        {new Date(date + 'T12:00:00').toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
                        <button onClick={() => handleRemoveAvailability(date)} className="text-amber-400 hover:text-red-500 font-bold ml-0.5">×</button>
                      </span>
                    ))}
                  </div>
                }
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-3">
              <h4 className="text-sm font-bold text-slate-700">Booking Overview</h4>
              <p className="text-xs text-slate-500">Upcoming booked dates are shown below.</p>
              <div className="divide-y divide-slate-100">
                {myBookings.filter(b => ['Approved', 'In Progress'].includes(b.status)).length === 0
                  ? <p className="text-xs text-slate-400 text-center py-6">No upcoming bookings.</p>
                  : myBookings.filter(b => ['Approved', 'In Progress'].includes(b.status)).map(b => (
                    <div key={b.id} className="py-3.5 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{b.petName} — {b.ownerName}</p>
                        <p className="text-xs text-slate-400">{new Date(b.startDate).toLocaleDateString('en-PH', {dateStyle:'medium'})} → {new Date(b.endDate).toLocaleDateString('en-PH', {dateStyle:'medium'})}</p>
                      </div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[b.status]}`}>{b.status}</span>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── BOOKING REQUESTS ── */}
      {currentPath === '/sitter/requests' && (
        <div className="space-y-5">
          <h3 className="text-xl font-bold text-slate-800">Booking Requests</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Pending', value: myBookings.filter(b => b.status === 'Pending').length, color: 'bg-amber-500 text-white' },
              { label: 'Approved', value: myBookings.filter(b => b.status === 'Approved').length, color: 'bg-emerald-500 text-white' },
              { label: 'In Progress', value: myBookings.filter(b => b.status === 'In Progress').length, color: 'bg-blue-500 text-white' },
              { label: 'Completed', value: myBookings.filter(b => b.status === 'Completed').length, color: 'bg-violet-500 text-white' },
            ].map(c => (
              <div key={c.label} className={`${c.color} p-4 rounded-2xl`}>
                <h3 className="text-2xl font-black">{c.value}</h3>
                <p className="text-xs font-bold opacity-80 mt-1">{c.label}</p>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {myBookings.length === 0
              ? <div className="bg-white p-10 rounded-3xl border border-slate-100 shadow-sm text-center text-slate-400">
                  <CheckSquare size={48} className="mx-auto mb-2 text-slate-300"/>
                  <p className="text-sm">No booking requests yet.</p>
                </div>
              : myBookings.map(b => (
                <div key={b.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex flex-col sm:flex-row justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <h4 className="font-black text-slate-800">{b.petName} <span className="font-normal text-slate-400 text-sm">({b.petSpecies})</span></h4>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[b.status] || 'bg-slate-100 text-slate-600'}`}>{b.status}</span>
                      </div>
                      <p className="text-xs text-slate-500">Owner: <span className="font-bold text-slate-700">{b.ownerName}</span></p>
                      {b.serviceType && <p className="text-xs text-slate-500">Service: <span className="font-bold text-slate-700">{b.serviceType}</span></p>}
                      <p className="text-xs text-slate-500">
                        {new Date(b.startDate).toLocaleDateString('en-PH', {dateStyle:'medium'})} → {new Date(b.endDate).toLocaleDateString('en-PH', {dateStyle:'medium'})}
                      </p>
                      <p className="text-sm font-black text-amber-600">₱{b.totalPrice.toLocaleString()}</p>
                      {b.notes && <p className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl mt-1">📝 {b.notes}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2 items-start">
                      {b.status === 'Pending' && <>
                        <button onClick={() => handleBookingAction(b.id, 'Approved')} className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl">Accept</button>
                        <button onClick={() => handleBookingAction(b.id, 'Cancelled')} className="px-3 py-1.5 border border-rose-200 text-rose-500 hover:bg-rose-50 text-xs font-bold rounded-xl">Reject</button>
                      </>}
                      {b.status === 'Approved' && (
                        <button onClick={() => handleBookingAction(b.id, 'In Progress')} className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold rounded-xl">Mark In Progress</button>
                      )}
                      {b.status === 'In Progress' && (
                        <button onClick={() => handleBookingAction(b.id, 'Completed')} className="px-3 py-1.5 bg-violet-500 hover:bg-violet-600 text-white text-xs font-bold rounded-xl">Mark Completed</button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
      )}

      {/* ── ASSIGNED PETS ── */}
      {currentPath === '/sitter/assigned-pets' && (
        <div className="space-y-5">
          <h3 className="text-xl font-bold text-slate-800">Assigned Pets</h3>
          {myBookings.filter(b => ['Approved', 'In Progress', 'Completed'].includes(b.status)).length === 0
            ? <div className="bg-white p-10 rounded-3xl border border-slate-100 shadow-sm text-center text-slate-400">
                <PawPrint size={48} className="mx-auto mb-2 text-slate-300"/>
                <p className="text-sm">No pets assigned yet. Accept bookings to see them here.</p>
              </div>
            : <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {myBookings.filter(b => ['Approved', 'In Progress', 'Completed'].includes(b.status)).map(b => (
                <div key={b.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600">
                        <PawPrint size={22}/>
                      </div>
                      <div>
                        <h4 className="font-black text-slate-800 text-lg">{b.petName}</h4>
                        <p className="text-xs text-slate-400 uppercase font-semibold">{b.petSpecies}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-black px-2.5 py-1 rounded-full ${STATUS_COLORS[b.status] || 'bg-slate-100 text-slate-600'}`}>{b.status}</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl space-y-2 text-xs text-slate-600 mb-4">
                    <p><span className="font-bold text-slate-700">Owner:</span> {b.ownerName}</p>
                    {b.serviceType && <p><span className="font-bold text-slate-700">Service:</span> {b.serviceType}</p>}
                    <p><span className="font-bold text-slate-700">Dates:</span> {new Date(b.startDate).toLocaleDateString('en-PH', {dateStyle:'medium'})} → {new Date(b.endDate).toLocaleDateString('en-PH', {dateStyle:'medium'})}</p>
                    <p><span className="font-bold text-slate-700">Payout:</span> <span className="text-emerald-600 font-black">₱{b.totalPrice.toLocaleString()}</span></p>
                    {b.notes && <p><span className="font-bold text-slate-700">Notes:</span> {b.notes}</p>}
                  </div>
                  <button onClick={() => { setSelectedContact({ id: b.ownerId, fullName: b.ownerName }); navigate('/sitter/messages'); }}
                    className="w-full flex items-center justify-center gap-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold py-2.5 rounded-xl transition-colors">
                    <MessageSquare size={14}/> Contact Owner
                  </button>
                </div>
              ))}
            </div>
          }
        </div>
      )}

      {/* ── MESSAGES ── */}
      {currentPath === '/sitter/messages' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm h-[600px] flex overflow-hidden">
          <div className="w-64 border-r border-slate-100 flex flex-col shrink-0">
            <div className="p-4 border-b border-slate-100">
              <p className="font-bold text-slate-800 text-sm">Conversations</p>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
              {contacts.length === 0
                ? <p className="p-4 text-xs text-slate-400 text-center">No contacts yet.</p>
                : contacts.map(c => (
                  <button key={c.id} onClick={() => setSelectedContact(c)}
                    className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${selectedContact?.id === c.id ? 'bg-amber-50 border-r-2 border-amber-500' : ''}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600 font-black text-sm shrink-0">
                        {c.fullName?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-800">{c.fullName}</p>
                        <p className="text-xs text-slate-400">{c.role || 'Pet Owner'}</p>
                      </div>
                    </div>
                  </button>
                ))
              }
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            {selectedContact ? (
              <>
                <div className="h-14 bg-white border-b border-slate-100 px-5 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600 font-black text-sm">
                    {selectedContact.fullName?.charAt(0)}
                  </div>
                  <span className="font-bold text-slate-800 text-sm">{selectedContact.fullName}</span>
                </div>
                <div className="flex-1 p-5 overflow-y-auto space-y-3 bg-slate-50/40">
                  {messages.map((m, i) => {
                    const isMine = m.senderId === loggedUser.id || m.senderId === profile?.id;
                    return (
                      <div key={i} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-sm px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${isMine ? 'bg-amber-500 text-white rounded-tr-none' : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none shadow-sm'}`}>
                          <p>{m.content}</p>
                          <span className={`block text-[10px] text-right mt-1 ${isMine ? 'text-amber-100' : 'text-slate-400'}`}>
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex items-center gap-3">
                  <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)}
                    placeholder="Type your message..." className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"/>
                  <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-white p-2.5 rounded-xl transition-colors">
                    <Send size={16}/>
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2">
                <MessageSquare size={48} className="text-slate-200"/>
                <p className="text-sm">Select a contact to start chatting.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── REVIEWS ── */}
      {currentPath === '/sitter/reviews' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-800">Your Ratings & Reviews</h3>
            {myBookings.filter(b => b.review).length > 0 && (
              <div className="bg-amber-50 border border-amber-100 px-4 py-2 rounded-2xl flex items-center gap-2">
                <Star size={16} className="fill-amber-500 text-amber-500"/>
                <span className="font-black text-slate-800">
                  {(myBookings.filter(b => b.review).reduce((s, b) => s + (b.review?.rating || 0), 0) / myBookings.filter(b => b.review).length).toFixed(1)}
                </span>
                <span className="text-xs text-slate-500">avg rating</span>
              </div>
            )}
          </div>

          {/* Rating Breakdown */}
          {myBookings.filter(b => b.review).length > 0 && (
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
              <h4 className="text-sm font-bold text-slate-700 mb-4">Rating Breakdown</h4>
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map(rating => {
                  const count = myBookings.filter(b => b.review?.rating === rating).length;
                  const total = myBookings.filter(b => b.review).length;
                  const pct = total > 0 ? (count / total) * 100 : 0;
                  return (
                    <div key={rating} className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1 text-amber-600 font-bold w-8">{rating}<Star size={10} className="fill-amber-500"/></span>
                      <div className="flex-1 bg-slate-100 rounded-full h-2">
                        <div className="bg-amber-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }}></div>
                      </div>
                      <span className="text-slate-400 w-6 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myBookings.filter(b => b.review).map(b => (
              <div key={b.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{b.ownerName}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Sat {b.petName} ({b.petSpecies}) • {b.serviceType || 'Pet Sitting'}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={13} className={i < (b.review?.rating || 0) ? 'fill-amber-500 text-amber-500' : 'text-slate-200'}/>
                    ))}
                  </div>
                </div>
                <p className="text-slate-600 text-sm italic bg-slate-50 p-3.5 rounded-2xl">"{b.review?.comment}"</p>
                <p className="text-[10px] text-slate-400">{new Date(b.createdAt).toLocaleDateString('en-PH', {dateStyle:'medium'})}</p>
              </div>
            ))}
            {myBookings.filter(b => b.review).length === 0 && (
              <div className="bg-white p-10 rounded-3xl border border-slate-100 shadow-sm text-center text-slate-400 col-span-2">
                <Star size={48} className="mx-auto mb-2 text-slate-200"/>
                <p className="text-sm">No reviews received yet. Complete bookings to earn reviews.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── SETTINGS ── */}
      {currentPath === '/sitter/settings' && (
        <div className="space-y-5 max-w-lg">
          <h3 className="text-xl font-bold text-slate-800">Settings</h3>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <div className="w-14 h-14 rounded-2xl bg-amber-500 flex items-center justify-center text-2xl font-black text-white">
                {(profile?.fullName || 'S').charAt(0)}
              </div>
              <div>
                <h4 className="font-black text-slate-800">{profile?.fullName || fullName}</h4>
                <p className="text-xs text-slate-500">{profile?.email || loggedUser.email}</p>
              </div>
            </div>
            {[
              ['Role', 'Pet Sitter'],
              ['Verification', profile?.isVerified ? '✅ Verified' : '⏳ Pending Verification'],
              ['Daily Rate', `₱${profile?.dailyRate || dailyRate}`],
              ['Experience', `${profile?.experienceYears || experienceYears} years`],
              ['Platform Build', 'v2.0.0-PRO'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2 border-b border-slate-50 last:border-0 text-sm">
                <span className="text-slate-400 font-semibold">{k}</span>
                <span className="font-bold text-slate-800">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SAFETY LOGS & REPORTS ── */}
      {currentPath === '/sitter/safety-logs' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm max-w-xl space-y-4">
            <h3 className="text-lg font-black text-slate-800 flex items-center space-x-2">
              <ShieldCheck className="text-amber-500" size={24} />
              <span>Pet Safety Logs & Observation Reports</span>
            </h3>
            <p className="text-sm text-slate-500">
              Select an active booking to log daily feeding, medication logs, and upload proof of care for pet owners.
            </p>

            <form onSubmit={handleSafetyLogSubmit} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Select Active Booking</label>
                <select
                  required
                  value={safetyLogBookingId}
                  onChange={(e) => setSafetyLogBookingId(e.target.value)}
                  className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm bg-white"
                >
                  <option value="">-- Choose Booking --</option>
                  {bookings.filter(b => ['Approved', 'In Progress'].includes(b.status)).map(b => (
                    <option key={b.id} value={b.id}>
                      {b.petName} ({b.petSpecies}) — Owned by {b.ownerName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Appetite</label>
                  <select
                    value={appetite}
                    onChange={(e) => setAppetite(e.target.value)}
                    className="w-full mt-1.5 border border-slate-200 rounded-xl p-2 bg-white text-xs"
                  >
                    <option value="Excellent">Excellent</option>
                    <option value="Normal">Normal</option>
                    <option value="Poor">Poor</option>
                    <option value="Refused Food">Refused Food</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Activity Level</label>
                  <select
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value)}
                    className="w-full mt-1.5 border border-slate-200 rounded-xl p-2 bg-white text-xs"
                  >
                    <option value="Active">Active</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Lethargic">Lethargic</option>
                    <option value="Resting">Resting</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Mood</label>
                  <select
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                    className="w-full mt-1.5 border border-slate-200 rounded-xl p-2 bg-white text-xs"
                  >
                    <option value="Happy">Happy</option>
                    <option value="Calm">Calm</option>
                    <option value="Playful">Playful</option>
                    <option value="Anxious">Anxious</option>
                    <option value="Aggressive">Aggressive</option>
                    <option value="Shy">Shy</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Feeding Logs & Notes</label>
                <textarea
                  required
                  value={feedingNotes}
                  onChange={(e) => setFeedingNotes(e.target.value)}
                  placeholder="e.g. Fed 1.5 cups of dry kibble. Drank water normally."
                  className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Medication Status</label>
                  <select
                    value={medicationStatus}
                    onChange={(e) => setMedicationStatus(e.target.value)}
                    className="w-full mt-1.5 border border-slate-200 rounded-xl p-2 bg-white text-xs"
                  >
                    <option value="None">None</option>
                    <option value="Administered">Administered</option>
                    <option value="Missed">Missed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Health Observations</label>
                  <input
                    type="text"
                    required
                    value={healthObservation}
                    onChange={(e) => setHealthObservation(e.target.value)}
                    placeholder="e.g. Clean coat, active tail wagging."
                    className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm"
                  />
                </div>
              </div>

              {medicationStatus !== 'None' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Medication Administration Notes</label>
                  <textarea
                    required={medicationStatus !== 'None'}
                    value={medicationLogs}
                    onChange={(e) => setMedicationLogs(e.target.value)}
                    placeholder="e.g. Administered arthritis meds with wet food at 8 AM."
                    className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm"
                    rows={2}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Care Observations & Notes</label>
                <textarea
                  value={safetyNotes}
                  onChange={(e) => setSafetyNotes(e.target.value)}
                  placeholder="Describe daily activities, walks, socialization observations..."
                  className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Evidence Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhotoFile(e.target.files ? e.target.files[0] : null)}
                    className="w-full mt-1.5 border border-slate-200 rounded-xl p-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Evidence Video</label>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => setVideoFile(e.target.files ? e.target.files[0] : null)}
                    className="w-full mt-1.5 border border-slate-200 rounded-xl p-2 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingLog}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-sm py-3 rounded-2xl shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                {submittingLog ? 'Submitting status report logs...' : 'Submit Safety Update Report'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── UPLOAD VERIFICATION DOCUMENTS MODAL ── */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl overflow-hidden animate-zoom-in" onClick={e => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white p-6">
              <h4 className="text-lg font-bold">Submit Trust & Verification Documents</h4>
              <p className="text-xs opacity-90 mt-1">Upload files to verify identity, clearances, and professional background.</p>
            </div>
            <form onSubmit={handleVerificationSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Selfie Verification Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelfiePhoto(e.target.files ? e.target.files[0] : null)}
                  className="w-full border border-slate-200 rounded-xl p-2 text-xs font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Barangay Clearance Document</label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setBarangayClearance(e.target.files ? e.target.files[0] : null)}
                  className="w-full border border-slate-200 rounded-xl p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">NBI / Police Clearance Document</label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setNbiClearance(e.target.files ? e.target.files[0] : null)}
                  className="w-full border border-slate-200 rounded-xl p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Professional Character References</label>
                <textarea
                  required
                  value={referencesText}
                  onChange={(e) => setReferencesText(e.target.value)}
                  placeholder='e.g. [{"name": "Jane Smith", "contact": "0917-111-2222"}]'
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-mono"
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2.5 border border-slate-200 rounded-xl text-slate-600 font-semibold text-xs hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingVerif}
                  className="px-5 py-2.5 bg-amber-500 text-white rounded-xl font-bold text-xs hover:bg-amber-600 shadow-md shadow-amber-500/10 disabled:opacity-50"
                >
                  {submittingVerif ? 'Uploading...' : 'Submit Documents'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
