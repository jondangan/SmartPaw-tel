import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { 
  PawPrint, 
  Calendar, 
  AlertTriangle, 
  Search, 
  Plus, 
  Cpu, 
  ShieldAlert, 
  MessageSquare, 
  Star, 
  Settings as SettingsIcon,
  Info,
  Send,
  ShieldCheck,
  ExternalLink,
  Check,
  Clock,
  Hotel,
  MapPin,
  ChevronRight,
  Heart
} from 'lucide-react';
import api from '../../services/api';
import { signalRService } from '../../services/signalrService';

interface Pet {
  id: number;
  name: string;
  species: string;
  breed: string;
  age: number;
  temperament: string;
  medicalNeeds: string;
  bloodType: string;
  isDonor: boolean;
  locationName: string;
}

interface Sitter {
  id: number;
  fullName: string;
  email: string;
  contactNumber: string;
  address: string;
  latitude: number;
  longitude: number;
  experienceYears: number;
  skills: string;
  dailyRate: number;
  availabilitySchedule: string;
  verificationBadge?: string;
  svsScore?: number;
}

interface Booking {
  id: number;
  ownerId: number;
  ownerName: string;
  sitterId: number;
  sitterName: string;
  petId: number;
  petName: string;
  petSpecies: string;
  startDate: string;
  endDate: string;
  status: string;
  totalPrice: number;
  createdAt: string;
  review?: { id: number; rating: number; comment: string };
}

export default function OwnerDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  // Global State
  const [pets, setPets] = useState<Pet[]>([]);
  const [sitters, setSitters] = useState<Sitter[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [selectedContact, setSelectedContact] = useState<any | null>(null);
  const [chatInput, setChatInput] = useState('');
  
  // Tab states and form states
  const [loading, setLoading] = useState(false);
  const [showAddPet, setShowAddPet] = useState(false);
  const [newPet, setNewPet] = useState({
    name: '', species: 'Dog', breed: '', age: 2, temperament: 'Friendly', medicalNeeds: '', bloodType: 'DEA 1.1 Positive', isDonor: false, locationName: '', gender: 'Male', weight: 10, specialCareNeeds: ''
  });
  const [petPhoto, setPetPhoto] = useState<File | null>(null);

  // Booking states
  const [selectedSitterForBooking, setSelectedSitterForBooking] = useState<Sitter | null>(null);
  const [bookingPetId, setBookingPetId] = useState<number | string>('');
  const [bookingStartDate, setBookingStartDate] = useState('');
  const [bookingEndDate, setBookingEndDate] = useState('');

  // AI Matching States
  const [matchPetId, setMatchPetId] = useState<number | string>('');
  const [matchSitterId, setMatchSitterId] = useState<number | string>('');
  const [matchResult, setMatchResult] = useState<any | null>(null);
  const [calculatingMatch, setCalculatingMatch] = useState(false);

  // Emergency States
  const [emergencyPetId, setEmergencyPetId] = useState<number | string>('');
  const [emergencyLocation, setEmergencyLocation] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [emergencyBloodType, setEmergencyBloodType] = useState('');
  const [emergencyResults, setEmergencyResults] = useState<any | null>(null);
  const [emergencyRequestsList, setEmergencyRequestsList] = useState<any[]>([]);

  // Review state
  const [reviewBookingId, setReviewBookingId] = useState<number | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Safety Update timeline states
  const [selectedSafetyBookingId, setSelectedSafetyBookingId] = useState<number | string>('');
  const [safetyUpdates, setSafetyUpdates] = useState<any[]>([]);
  const [loadingSafety, setLoadingSafety] = useState(false);

  // Pet Hotels state for trending
  const [petHotels, setPetHotels] = useState<any[]>([]);
  const trendingRef = useRef<HTMLDivElement>(null);

  const fetchSafetyUpdates = async (bookingId: number) => {
    setLoadingSafety(true);
    try {
      const res = await api.get(`/booking/${bookingId}/updates`);
      setSafetyUpdates(res.data);
    } catch (err) {
      console.error('Error fetching safety updates:', err);
    } finally {
      setLoadingSafety(false);
    }
  };

  const handleReviewUpdate = async (updateId: number) => {
    try {
      await api.put(`/booking/updates/${updateId}/review`);
      if (selectedSafetyBookingId) {
        fetchSafetyUpdates(Number(selectedSafetyBookingId));
      }
      alert('Safety log marked as reviewed!');
    } catch (err) {
      console.error(err);
      alert('Failed to mark update as reviewed.');
    }
  };

  useEffect(() => {
    if (selectedSafetyBookingId) {
      fetchSafetyUpdates(Number(selectedSafetyBookingId));
    } else {
      setSafetyUpdates([]);
    }
  }, [selectedSafetyBookingId]);

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const petsRes = await api.get('/pet');
      setPets(petsRes.data);

      const sittersRes = await api.get('/sitter/search');
      setSitters(sittersRes.data);

      const bookingsRes = await api.get('/booking');
      setBookings(bookingsRes.data);

      const reqsRes = await api.get('/matching/emergency-requests');
      setEmergencyRequestsList(reqsRes.data);

      const hotelsRes = await api.get('/hotels');
      setPetHotels(hotelsRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPath]);

  // Messages Fetching
  const fetchContactsAndMessages = async () => {
    try {
      const contactsRes = await api.get('/message/contacts');
      setContacts(contactsRes.data);
      if (selectedContact) {
        const msgRes = await api.get(`/message/${selectedContact.id}`);
        setMessages(msgRes.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (currentPath === '/owner/messages') {
      fetchContactsAndMessages();
      
      // Start SignalR
      signalRService.startConnection();

      // Listen for incoming messages
      const handleIncomingMessage = (message: any) => {
        setMessages((prev) => {
          // Add if it belongs to current conversation
          if (selectedContact && (message.senderId === selectedContact.id || message.receiverId === selectedContact.id)) {
            // prevent duplicates
            if (!prev.find(m => m.id === message.id)) {
              return [...prev, message];
            }
          }
          return prev;
        });
        
        // Refresh contacts to update any read/unread logic if needed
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
      const res = await api.post('/message', {
        receiverId: selectedContact.id,
        content: chatInput
      });
      setMessages([...messages, res.data]);
      setChatInput('');
    } catch (err) {
      console.error(err);
    }
  };

  // Create Pet
  const handleAddPet = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/pet', newPet);
      const createdPet = res.data;

      // Upload photo if selected
      if (petPhoto) {
        const formData = new FormData();
        formData.append('photo', petPhoto);
        try {
          await api.post(`/pet/${createdPet.id}/upload-image`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
        } catch (uploadErr) {
          console.error('Failed to upload pet photo:', uploadErr);
        }
      }

      setShowAddPet(false);
      setNewPet({ name: '', species: 'Dog', breed: '', age: 2, temperament: 'Friendly', medicalNeeds: '', bloodType: 'DEA 1.1 Positive', isDonor: false, locationName: '', gender: 'Male', weight: 10, specialCareNeeds: '' });
      setPetPhoto(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Failed to add pet.');
    }
  };

  // Submit Booking
  const handleBookSitter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingPetId || !selectedSitterForBooking) return;

    try {
      await api.post('/booking', {
        sitterId: selectedSitterForBooking.id,
        petId: Number(bookingPetId),
        startDate: bookingStartDate,
        endDate: bookingEndDate
      });
      alert('Booking request submitted successfully!');
      setSelectedSitterForBooking(null);
      setBookingPetId('');
      setBookingStartDate('');
      setBookingEndDate('');
      fetchData();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to request booking.');
    }
  };

  // Calculate compatibility
  const calculateCompatibility = async (petId: number, sitterId: number) => {
    setCalculatingMatch(true);
    try {
      const res = await api.get(`/matching/compatibility?petId=${petId}&sitterId=${sitterId}`);
      setMatchResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setCalculatingMatch(false);
    }
  };

  // Emergency Request Submission
  const handleEmergencyRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emergencyPetId || !emergencyBloodType || !emergencyLocation || !emergencyContact) {
      alert('Please fill out all emergency fields.');
      return;
    }

    try {
      const res = await api.post('/matching/emergency', {
        requestorPetId: Number(emergencyPetId),
        neededBloodType: emergencyBloodType,
        location: emergencyLocation,
        contactNumber: emergencyContact
      });
      setEmergencyResults(res.data);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Failed to request blood donors.');
    }
  };

  // Resolve Emergency Request
  const handleResolveEmergency = async (id: number) => {
    try {
      await api.put(`/matching/emergency-requests/${id}/resolve`);
      alert('Emergency blood request marked as resolved.');
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewBookingId === null) return;

    try {
      await api.post(`/booking/${reviewBookingId}/review`, {
        rating: reviewRating,
        comment: reviewComment
      });
      alert('Review submitted successfully!');
      setReviewBookingId(null);
      setReviewComment('');
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Failed to submit review.');
    }
  };

  // Auto-fill blood type on emergency form when pet is selected
  const handleEmergencyPetChange = (idStr: string) => {
    setEmergencyPetId(idStr);
    const pet = pets.find(p => p.id === Number(idStr));
    if (pet) {
      setEmergencyBloodType(pet.bloodType);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. OVERVIEW / DASHBOARD TAB */}
      {currentPath === '/owner/dashboard' && (
        <>
          {/* Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-4">
              <div className="bg-amber-100 p-4 rounded-2xl text-amber-600">
                <PawPrint size={24} />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-semibold">Total Pets</p>
                <h3 className="text-2xl font-black text-slate-800">{pets.length}</h3>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-4">
              <div className="bg-blue-100 p-4 rounded-2xl text-blue-600">
                <Calendar size={24} />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-semibold">Active Bookings</p>
                <h3 className="text-2xl font-black text-slate-800">
                  {bookings.filter(b => b.status === 'Accepted').length}
                </h3>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-4">
              <div className="bg-purple-100 p-4 rounded-2xl text-purple-600">
                <Calendar size={24} />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-semibold">Upcoming Services</p>
                <h3 className="text-2xl font-black text-slate-800">
                  {bookings.filter(b => b.status === 'Pending').length}
                </h3>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-4">
              <div className="bg-rose-100 p-4 rounded-2xl text-rose-600">
                <AlertTriangle size={24} />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-semibold">Emergency Requests</p>
                <h3 className="text-2xl font-black text-slate-800">
                  {emergencyRequestsList.filter(r => r.status === 'Pending').length}
                </h3>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              to="/owner/marketplace"
              className="group bg-gradient-to-br from-[#f47c00] to-orange-600 p-5 rounded-3xl text-white shadow-lg shadow-[#f47c00]/20 hover:-translate-y-1 hover:shadow-xl transition-all flex items-center justify-between"
            >
              <div>
                <h4 className="text-base font-black">Book Care</h4>
                <p className="text-xs text-white/80 mt-0.5">Browse sitters & pet hotels</p>
              </div>
              <div className="bg-white/20 p-3 rounded-2xl group-hover:bg-white/30 transition-colors">
                <Hotel size={24} />
              </div>
            </Link>
            <Link
              to="/owner/emergency"
              className="group bg-gradient-to-br from-rose-500 to-red-600 p-5 rounded-3xl text-white shadow-lg shadow-rose-500/20 hover:-translate-y-1 hover:shadow-xl transition-all flex items-center justify-between"
            >
              <div>
                <h4 className="text-base font-black">🚨 Emergency Blood Donor</h4>
                <p className="text-xs text-white/80 mt-0.5">Find urgent blood donors</p>
              </div>
              <div className="bg-white/20 p-3 rounded-2xl group-hover:bg-white/30 transition-colors">
                <Heart size={24} />
              </div>
            </Link>
          </div>

          {/* Trending Pet Hotels */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">🔥 Trending Pet Hotels in Davao City</h3>
                <p className="text-xs text-slate-400 mt-0.5">Most booked this week</p>
              </div>
              <Link to="/owner/marketplace" className="text-xs font-bold text-[#f47c00] hover:text-[#e67300] flex items-center gap-1 transition-colors">
                View All <ChevronRight size={14} />
              </Link>
            </div>
            <div
              ref={trendingRef}
              className="flex gap-5 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
            >
              {[...petHotels].sort((a, b) => (b.weeklyBookings || 0) - (a.weeklyBookings || 0)).map((hotel, idx) => (
                <div
                  key={hotel.id}
                  className="min-w-[280px] max-w-[300px] snap-start bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 shrink-0"
                >
                  {/* Gradient Top */}
                  <div className={`h-24 relative flex items-end p-4 ${
                    idx === 0 ? 'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500'
                    : idx === 1 ? 'bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500'
                    : idx === 2 ? 'bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500'
                    : 'bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800'
                  }`}>
                    {/* Rank Badge */}
                    {idx < 3 && (
                      <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-xl shadow-sm">
                        <span className="text-xs font-black text-slate-800">#{idx + 1}</span>
                      </div>
                    )}
                    {/* Rating */}
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-xl flex items-center gap-1 shadow-sm">
                      <Star size={10} className="text-amber-500 fill-amber-500" />
                      <span className="text-[10px] font-black text-slate-800">{hotel.rating}</span>
                    </div>
                    <h4 className="text-sm font-black text-white drop-shadow-sm leading-tight">{hotel.name}</h4>
                  </div>

                  <div className="p-4 space-y-3">
                    {/* Location */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin size={12} className="text-[#f47c00]" />
                      <span className="font-medium">{hotel.address}</span>
                    </div>

                    {/* Engagement Stats */}
                    <div className="bg-[#f47c00]/5 border border-[#f47c00]/10 rounded-xl p-2.5 flex items-center justify-between">
                      <div className="text-center">
                        <p className="text-lg font-black text-[#f47c00]">{hotel.weeklyBookings || 0}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase">Booked this week</p>
                      </div>
                      <div className="h-8 w-px bg-slate-200"></div>
                      <div className="text-center">
                        <p className="text-lg font-black text-emerald-600">{hotel.engagementScore || 0}%</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase">Engagement</p>
                      </div>
                    </div>

                    {/* District Badge */}
                    <div className="flex items-center justify-between">
                      <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">
                        📍 {hotel.address?.split(',')[0]}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">{hotel.capacity} capacity</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* My Pets Snapshot */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-800">My Pets</h3>
                <Link to="/owner/pets" className="text-amber-500 hover:text-amber-600 text-sm font-bold">View All</Link>
              </div>
              {pets.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">No pets registered. Go to My Pets tab to register!</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {pets.slice(0, 3).map(pet => (
                    <div key={pet.id} className="py-3.5 flex justify-between items-center">
                      <div className="flex items-center space-x-3">
                        <div className="bg-amber-50 p-2 rounded-xl text-amber-500 font-black">
                          <PawPrint size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{pet.name}</p>
                          <p className="text-xs text-slate-500">{pet.species} • {pet.breed}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${pet.isDonor ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'}`}>
                        {pet.isDonor ? 'Blood Donor' : 'Not Donor'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Bookings Snapshot */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-800">Upcoming Services</h3>
                <Link to="/owner/bookings" className="text-amber-500 hover:text-amber-600 text-sm font-bold">View All</Link>
              </div>
              {bookings.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">No services requested yet. Search sitters to book!</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {bookings.slice(0, 3).map(b => (
                    <div key={b.id} className="py-3.5 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-bold text-slate-800">Sitting for {b.petName} by {b.sitterName}</p>
                        <p className="text-xs text-slate-500">{new Date(b.startDate).toLocaleDateString()} to {new Date(b.endDate).toLocaleDateString()}</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        b.status === 'Accepted' ? 'bg-emerald-100 text-emerald-700' : b.status === 'Pending' ? 'bg-amber-100 text-amber-700' : b.status === 'Completed' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 2. MY PETS TAB */}
      {currentPath === '/owner/pets' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-slate-800">My Pet Profiles</h3>
            <button 
              onClick={() => setShowAddPet(!showAddPet)}
              className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl flex items-center space-x-1.5 shadow-md shadow-amber-500/10 cursor-pointer"
            >
              <Plus size={16} />
              <span>Add Pet Profile</span>
            </button>
          </div>

          {showAddPet && (
            <form onSubmit={handleAddPet} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm max-w-xl space-y-4">
              <h4 className="font-bold text-slate-800 text-base">New Pet Details</h4>
              
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Pet Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPetPhoto(e.target.files?.[0] || null)}
                  className="w-full mt-1 border border-slate-200 rounded-xl p-2 text-sm bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Pet Name</label>
                  <input
                    type="text"
                    required
                    value={newPet.name}
                    onChange={(e) => setNewPet({ ...newPet, name: e.target.value })}
                    className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-sm"
                    placeholder="e.g. Max"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Species</label>
                  <select
                    value={newPet.species}
                    onChange={(e) => setNewPet({ ...newPet, species: e.target.value, bloodType: e.target.value === 'Dog' ? 'DEA 1.1 Positive' : 'Type A' })}
                    className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-sm bg-white"
                  >
                    <option value="Dog">Dog</option>
                    <option value="Cat">Cat</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Breed</label>
                  <input
                    type="text"
                    required
                    value={newPet.breed}
                    onChange={(e) => setNewPet({ ...newPet, breed: e.target.value })}
                    className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-sm"
                    placeholder="e.g. Golden Retriever"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Age (years)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newPet.age}
                    onChange={(e) => setNewPet({ ...newPet, age: Number(e.target.value) })}
                    className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Temperament</label>
                  <select
                    value={newPet.temperament}
                    onChange={(e) => setNewPet({ ...newPet, temperament: e.target.value })}
                    className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-sm bg-white"
                  >
                    <option value="Friendly">Friendly</option>
                    <option value="Aggressive">Aggressive</option>
                    <option value="Shy">Shy</option>
                    <option value="High Energy">High Energy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Location Name</label>
                  <input
                    type="text"
                    required
                    value={newPet.locationName}
                    onChange={(e) => setNewPet({ ...newPet, locationName: e.target.value })}
                    className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-sm"
                    placeholder="e.g. Makati"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Medical Needs / Description</label>
                <input
                  type="text"
                  value={newPet.medicalNeeds}
                  onChange={(e) => setNewPet({ ...newPet, medicalNeeds: e.target.value })}
                  className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-sm"
                  placeholder="e.g. Needs daily insulin injections (leave empty if none)"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Gender</label>
                  <select
                    value={newPet.gender}
                    onChange={(e) => setNewPet({ ...newPet, gender: e.target.value })}
                    className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-sm bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={newPet.weight}
                    onChange={(e) => setNewPet({ ...newPet, weight: Number(e.target.value) })}
                    className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase">Special Care Needs</label>
                <textarea
                  value={newPet.specialCareNeeds}
                  onChange={(e) => setNewPet({ ...newPet, specialCareNeeds: e.target.value })}
                  className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-sm"
                  placeholder="e.g. Sensitive stomach, needs leash during feeding, etc."
                  rows={2}
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isDonor"
                    checked={newPet.isDonor}
                    onChange={(e) => setNewPet({ ...newPet, isDonor: e.target.checked })}
                    className="h-4 w-4 text-red-600 border-slate-300 rounded"
                  />
                  <label htmlFor="isDonor" className="text-sm font-semibold text-red-600">Register as Emergency Blood Donor</label>
                </div>

                {newPet.isDonor && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Blood Type</label>
                    <select
                      value={newPet.bloodType}
                      onChange={(e) => setNewPet({ ...newPet, bloodType: e.target.value })}
                      className="mt-1 border border-slate-200 rounded-xl p-2 text-xs bg-white"
                    >
                      {newPet.species === 'Dog' ? (
                        <>
                          <option value="DEA 1.1 Positive">DEA 1.1 Positive</option>
                          <option value="DEA 1.1 Negative">DEA 1.1 Negative (Universal)</option>
                          <option value="DEA 1.2">DEA 1.2</option>
                        </>
                      ) : (
                        <>
                          <option value="Type A">Type A</option>
                          <option value="Type B">Type B</option>
                          <option value="Type AB">Type AB (Universal Recipient)</option>
                        </>
                      )}
                    </select>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddPet(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 font-semibold text-sm hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 text-white rounded-xl font-bold text-sm hover:bg-amber-600 shadow-md shadow-amber-500/10"
                >
                  Save Profile
                </button>
              </div>
            </form>
          )}

          {pets.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl border border-dashed border-slate-200 text-center text-slate-400">
              <PawPrint size={48} className="mx-auto mb-3 text-slate-300" />
              <p className="text-sm">You haven't registered any pets yet. Click the button above to add your first pet!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pets.map(pet => (
                <div key={pet.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
                  {pet.isDonor && (
                    <div className="absolute top-0 right-0 bg-red-500 text-white text-xs font-black px-3 py-1 rounded-bl-2xl">
                      Donor: {pet.bloodType}
                    </div>
                  )}
                  {/* Prototype Image Addition */}
                  <div className="w-full h-32 mb-4 rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center">
                      <img 
                          src={`https://loremflickr.com/320/240/${pet.species.toLowerCase()}`} 
                          alt={`${pet.name} the ${pet.breed}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x200?text=Pet+Image';
                          }}
                      />
                  </div>
                  <h4 className="text-lg font-black text-slate-800">{pet.name}</h4>
                  <p className="text-xs text-slate-500 mt-1 uppercase font-bold">{pet.species} • {pet.breed}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mt-4 text-sm bg-slate-50 p-3.5 rounded-2xl">
                    <div>
                      <span className="block text-slate-400 text-xs font-bold uppercase">Age</span>
                      <span className="font-semibold text-slate-700">{pet.age} Years</span>
                    </div>
                    <div>
                      <span className="block text-slate-400 text-xs font-bold uppercase">Temperament</span>
                      <span className="font-semibold text-slate-700">{pet.temperament}</span>
                    </div>
                  </div>

                  {pet.medicalNeeds && (
                    <div className="mt-4 p-3 bg-amber-50 border border-amber-100 text-amber-800 text-xs rounded-xl flex items-start space-x-1.5">
                      <Info size={16} className="shrink-0 text-amber-500 mt-0.5" />
                      <span>{pet.medicalNeeds}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. FIND SITTERS TAB */}
      {currentPath === '/owner/search' && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Verified Home Sitters</h3>

          {/* Sitter Details & Booking Form Modal */}
          {selectedSitterForBooking && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
              <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl overflow-hidden animate-zoom-in">
                <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white p-6">
                  <h4 className="text-lg font-bold">Request Sitter Booking</h4>
                  <p className="text-xs opacity-90 mt-1">Book a session with {selectedSitterForBooking.fullName}</p>
                </div>
                <form onSubmit={handleBookSitter} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700">Select Pet</label>
                    <select
                      required
                      value={bookingPetId}
                      onChange={(e) => setBookingPetId(e.target.value)}
                      className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm bg-white"
                    >
                      <option value="">-- Choose Pet --</option>
                      {pets.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.species})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">Start Date</label>
                      <input
                        type="date"
                        required
                        value={bookingStartDate}
                        onChange={(e) => setBookingStartDate(e.target.value)}
                        className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">End Date</label>
                      <input
                        type="date"
                        required
                        value={bookingEndDate}
                        onChange={(e) => setBookingEndDate(e.target.value)}
                        className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl flex justify-between items-center text-sm">
                    <span className="text-slate-500 font-semibold">Sitter Daily Rate:</span>
                    <span className="font-black text-slate-800">${selectedSitterForBooking.dailyRate}/day</span>
                  </div>

                  <div className="flex justify-end space-x-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedSitterForBooking(null)}
                      className="px-4 py-2.5 border border-slate-200 rounded-xl text-slate-600 font-semibold text-sm hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-amber-500 text-white rounded-xl font-bold text-sm hover:bg-amber-600 shadow-md shadow-amber-500/10"
                    >
                      Submit Booking
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {sitters.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center text-slate-400">
              <Search size={48} className="mx-auto mb-3 text-slate-300" />
              <p className="text-sm">No home sitters found in this area. Sitters will appear once verified by the admin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sitters.map(s => (
                <div key={s.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
                  <div>
                    {/* Prototype Image Addition for Sitter */}
                    <div className="w-full h-32 mb-4 rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center relative">
                        <img 
                            src={`https://loremflickr.com/320/240/portrait,person?random=${s.id}`} 
                            alt={`Sitter ${s.fullName}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x200?text=Sitter+Profile';
                            }}
                        />
                        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-xl text-xs font-black text-amber-600 shadow-sm">
                          ${s.dailyRate}/day
                        </div>
                    </div>

                    <div className="flex flex-col">
                      <h4 className="text-base font-black text-slate-800">{s.fullName}</h4>
                      {s.verificationBadge && s.verificationBadge !== 'Not Verified' && (
                        <span className={`inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-[9px] font-black border uppercase w-fit ${
                          s.verificationBadge === 'Fully Verified Professional Sitter' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                            : s.verificationBadge === 'Verified Sitter'
                              ? 'bg-blue-50 text-blue-700 border-blue-100'
                              : 'bg-amber-50 text-amber-700 border-amber-100'
                        }`}>
                          <span>{s.verificationBadge}</span>
                          <span className="font-bold">({s.svsScore} SVS)</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{s.address}</p>

                    <div className="mt-4 grid grid-cols-2 gap-4 text-xs bg-slate-50 p-3 rounded-xl">
                      <div>
                        <span className="block text-slate-400 font-bold uppercase">Experience</span>
                        <span className="font-semibold text-slate-700">{s.experienceYears} Years</span>
                      </div>
                      <div>
                        <span className="block text-slate-400 font-bold uppercase">Skills</span>
                        <span className="font-semibold text-slate-700 truncate block">{s.skills || 'General Care'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => {
                        setSelectedContact({ id: s.id, fullName: s.fullName });
                        navigate('/owner/messages');
                      }}
                      className="text-slate-500 hover:text-amber-500 text-sm font-semibold transition-colors flex items-center space-x-1"
                    >
                      <MessageSquare size={16} />
                      <span>Chat</span>
                    </button>

                    <button
                      onClick={() => setSelectedSitterForBooking(s)}
                      className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-sm"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. BOOKINGS TAB */}
      {currentPath === '/owner/bookings' && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">My Sitter Bookings</h3>

          {/* Add Review Dialog Modal */}
          {reviewBookingId !== null && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
              <div className="bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden animate-zoom-in">
                <div className="bg-amber-500 text-white p-6">
                  <h4 className="text-lg font-bold">Write Sitter Review</h4>
                  <p className="text-xs opacity-90 mt-1">Rate and comment on your sitting experience</p>
                </div>
                <form onSubmit={handleSubmitReview} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700">Rating (1 to 5 Stars)</label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm bg-white"
                    >
                      <option value="5">5 Stars (Excellent)</option>
                      <option value="4">4 Stars (Good)</option>
                      <option value="3">3 Stars (Average)</option>
                      <option value="2">2 Stars (Poor)</option>
                      <option value="1">1 Star (Terrible)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700">Comments</label>
                    <textarea
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm"
                      placeholder="Jane was amazing with Max! Kept me updated..."
                      rows={3}
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setReviewBookingId(null)}
                      className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 text-sm font-semibold hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-amber-500 text-white rounded-xl font-bold text-sm hover:bg-amber-600 shadow-md shadow-amber-500/10"
                    >
                      Submit Review
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {bookings.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center text-slate-400">
              <Calendar size={48} className="mx-auto mb-3 text-slate-300" />
              <p className="text-sm">You haven't requested any home sitter bookings yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                    <tr>
                      <th className="px-6 py-4">Sitter Name</th>
                      <th className="px-6 py-4">Pet Name</th>
                      <th className="px-6 py-4">Dates</th>
                      <th className="px-6 py-4">Total Cost</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {bookings.map(b => (
                      <tr key={b.id}>
                        <td className="px-6 py-4.5 font-bold text-slate-800">{b.sitterName}</td>
                        <td className="px-6 py-4.5">{b.petName} ({b.petSpecies})</td>
                        <td className="px-6 py-4.5">
                          {new Date(b.startDate).toLocaleDateString()} - {new Date(b.endDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4.5 font-semibold text-slate-800">${b.totalPrice}</td>
                        <td className="px-6 py-4.5">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-black ${
                            b.status === 'Accepted' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : b.status === 'Pending' ? 'bg-amber-50 text-amber-700 border border-amber-100' : b.status === 'Completed' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-red-50 text-red-700 border border-red-100'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="px-6 py-4.5">
                          {b.status === 'Completed' && !b.review && (
                            <button
                              onClick={() => setReviewBookingId(b.id)}
                              className="text-amber-500 hover:text-amber-600 font-bold text-xs"
                            >
                              Rate & Review
                            </button>
                          )}
                          {b.review && (
                            <span className="text-xs text-slate-400 font-semibold flex items-center space-x-0.5">
                              <Star size={12} className="fill-amber-400 stroke-amber-400" />
                              <span>{b.review.rating} Star Reviewed</span>
                            </span>
                          )}
                          {b.status !== 'Completed' && <span className="text-xs text-slate-400">-</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. AI COMPATIBILITY MATCHES TAB */}
      {currentPath === '/owner/compatibility' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm max-w-xl space-y-4">
            <h3 className="text-lg font-black text-slate-800 flex items-center space-x-2">
              <Cpu size={22} className="text-amber-500" />
              <span>AI Compatibility Match Engine</span>
            </h3>
            <p className="text-sm text-slate-500">
              Select a pet profile and a verified home sitter to calculate their compatibility percentage and generate a detailed algorithmic explanation report.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Select Pet</label>
                <select
                  value={matchPetId}
                  onChange={(e) => { setMatchPetId(e.target.value); setMatchResult(null); }}
                  className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm bg-white"
                >
                  <option value="">-- Choose Pet --</option>
                  {pets.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.species})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Select Sitter</label>
                <select
                  value={matchSitterId}
                  onChange={(e) => { setMatchSitterId(e.target.value); setMatchResult(null); }}
                  className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm bg-white"
                >
                  <option value="">-- Choose Sitter --</option>
                  {sitters.map(s => (
                    <option key={s.id} value={s.id}>{s.fullName}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={() => calculateCompatibility(Number(matchPetId), Number(matchSitterId))}
              disabled={!matchPetId || !matchSitterId || calculatingMatch}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-sm py-3 rounded-2xl shadow-md transition-all disabled:opacity-50 cursor-pointer"
            >
              {calculatingMatch ? 'Analyzing compatibility profiles...' : 'Calculate AI Match Score'}
            </button>
          </div>

          {matchResult && (
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm max-w-xl animate-zoom-in space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-slate-800 text-base">Compatibility Results</h4>
                <div className="text-right">
                  <span className={`text-3xl font-black ${
                    matchResult.matchPercentage >= 80 ? 'text-emerald-500' : matchResult.matchPercentage >= 50 ? 'text-amber-500' : 'text-rose-500'
                  }`}>
                    {matchResult.matchPercentage}%
                  </span>
                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Match Score</p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl">
                <h5 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-2">Detailed Compatibility Report</h5>
                <p className="text-sm text-slate-700 leading-relaxed">{matchResult.explanation}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 gap-2">
                <span>Geographical Distance: <strong>{matchResult.distanceKm} km</strong></span>
                <span>Sitter Daily Rate: <strong>${sitters.find(s => s.id === Number(matchSitterId))?.dailyRate}/day</strong></span>
                {(() => {
                  const s = sitters.find(s => s.id === Number(matchSitterId));
                  if (!s || !s.verificationBadge || s.verificationBadge === 'Not Verified') return null;
                  return (
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black border uppercase ${
                      s.verificationBadge === 'Fully Verified Professional Sitter' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                        : s.verificationBadge === 'Verified Sitter'
                          ? 'bg-blue-50 text-blue-700 border-blue-100'
                          : 'bg-amber-50 text-amber-700 border-amber-100'
                    }`}>
                      {s.verificationBadge}
                    </span>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. EMERGENCY BLOOD DONORS TAB */}
      {currentPath === '/owner/emergency' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Form */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm lg:col-span-5 space-y-4">
              <h3 className="text-lg font-black text-rose-600 flex items-center space-x-2">
                <ShieldAlert size={22} />
                <span>Request Emergency Blood Donors</span>
              </h3>
              <p className="text-sm text-slate-500">
                Facing a medical emergency? Register a request to find compatible blood donors. Our system matches species and blood types, sorting donors by distance.
              </p>

              <form onSubmit={handleEmergencyRequest} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Select Pet in Need</label>
                  <select
                    required
                    value={emergencyPetId}
                    onChange={(e) => handleEmergencyPetChange(e.target.value)}
                    className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm bg-white"
                  >
                    <option value="">-- Choose Pet --</option>
                    {pets.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.species})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Target Location / Area</label>
                  <input
                    type="text"
                    required
                    value={emergencyLocation}
                    onChange={(e) => setEmergencyLocation(e.target.value)}
                    className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm"
                    placeholder="e.g. Makati Medical Center"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase">Emergency Contact</label>
                    <input
                      type="tel"
                      required
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm"
                      placeholder="0917-xxx-xxxx"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase">Needed Blood Type</label>
                    <input
                      type="text"
                      required
                      value={emergencyBloodType}
                      onChange={(e) => setEmergencyBloodType(e.target.value)}
                      className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm bg-slate-50 font-bold text-slate-700"
                      readOnly
                      placeholder="Auto-detected"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm py-3 rounded-2xl shadow-md transition-all cursor-pointer"
                >
                  Match Emergency Donors
                </button>
              </form>
            </div>

            {/* Right Column: Search Results */}
            <div className="lg:col-span-7 space-y-6">
              {emergencyResults && (
                <div className="bg-white p-6 rounded-3xl border border-rose-200 shadow-sm animate-zoom-in space-y-4">
                  <h4 className="font-black text-rose-600 text-base">Donors Found ({emergencyResults.donorsFound})</h4>
                  
                  {emergencyResults.donors.length === 0 ? (
                    <p className="text-sm text-slate-400">No compatible blood donors found in the immediate area. Keep trying or expand your search range.</p>
                  ) : (
                    <div className="space-y-3">
                      {emergencyResults.donors.map((donor: any) => (
                        <div key={donor.petId} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex justify-between items-center">
                          <div>
                            <h5 className="font-bold text-slate-800 text-sm">{donor.petName} ({donor.breed})</h5>
                            <p className="text-xs text-slate-400 mt-0.5">Owner: {donor.ownerName} • Loc: {donor.location}</p>
                            <p className="text-xs font-bold text-rose-500 mt-2">Owner Contact: {donor.ownerContact}</p>
                          </div>
                          <div className="text-right">
                            <span className="bg-red-100 text-red-700 font-bold text-xs px-2 py-0.5 rounded-full block w-fit ml-auto">
                              {donor.bloodType}
                            </span>
                            <span className="text-slate-500 text-xs font-semibold mt-2 block">
                              {donor.distanceKm} km away
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* History of Requests */}
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                <h4 className="font-bold text-slate-800 text-base">Your Active Emergency Requests</h4>
                {emergencyRequestsList.filter(r => r.isMine).length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-4">You have no active emergency requests.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {emergencyRequestsList.filter(r => r.isMine).map((req: any) => (
                      <div key={req.id} className="py-3.5 flex justify-between items-center">
                        <div>
                          <p className="text-sm font-bold text-slate-800">Needed {req.neededBloodType} for {req.petName}</p>
                          <p className="text-xs text-slate-400">Area: {req.location} • {new Date(req.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            req.status === 'Resolved' ? 'bg-slate-100 text-slate-500' : 'bg-red-100 text-red-700 animate-pulse'
                          }`}>
                            {req.status}
                          </span>
                          {req.status === 'Pending' && (
                            <button
                              onClick={() => handleResolveEmergency(req.id)}
                              className="text-xs font-bold text-amber-500 hover:text-amber-600"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. MESSAGES TAB */}
      {currentPath === '/owner/messages' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm h-[600px] flex overflow-hidden">
          {/* Contacts Sidebar */}
          <div className="w-1/3 border-r border-slate-100 flex flex-col">
            <div className="p-4 border-b border-slate-100 font-bold text-slate-800">
              Active Conversations
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
              {contacts.length === 0 ? (
                <p className="p-4 text-xs text-slate-400 text-center">No active chats. Start a chat from the sitters list!</p>
              ) : (
                contacts.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedContact(c)}
                    className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${selectedContact?.id === c.id ? 'bg-amber-50/50' : ''}`}
                  >
                    <p className="font-bold text-sm text-slate-800">{c.fullName}</p>
                    <p className="text-xs text-slate-400 uppercase mt-0.5">{c.role}</p>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Pane */}
          <div className="flex-1 flex flex-col justify-between bg-slate-50/50">
            {selectedContact ? (
              <>
                {/* Chat Header */}
                <div className="h-14 bg-white border-b border-slate-100 px-6 flex items-center justify-between">
                  <span className="font-bold text-slate-800">{selectedContact.fullName}</span>
                </div>

                {/* Messages Body */}
                <div className="flex-1 p-6 overflow-y-auto space-y-3.5">
                  {messages.map((m, i) => {
                    const isMine = m.senderId === JSON.parse(localStorage.getItem('smartpaw_user') || '{}').id;
                    return (
                      <div key={i} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                          isMine ? 'bg-amber-500 text-white rounded-tr-none' : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'
                        }`}>
                          <p>{m.content}</p>
                          <span className={`block text-[10px] text-right mt-1.5 ${isMine ? 'text-amber-100' : 'text-slate-400'}`}>
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex items-center space-x-3">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <button
                    type="submit"
                    className="bg-amber-500 hover:bg-amber-600 text-white p-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                <MessageSquare size={48} className="text-slate-300 mb-2" />
                <p className="text-sm">Select a contact to begin messaging.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 8. REVIEWS TAB */}
      {currentPath === '/owner/reviews' && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Reviews & Ratings</h3>
          <p className="text-sm text-slate-500">View bookings that you have rated and commented on.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookings.filter(b => b.review).map(b => (
              <div key={b.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Sitter: {b.sitterName}</h4>
                    <p className="text-xs text-slate-400">Sitting for {b.petName} ({b.petSpecies}) • Completed</p>
                  </div>
                  <div className="flex items-center space-x-0.5 bg-amber-50 px-2 py-1 rounded-xl text-amber-600 font-bold text-xs">
                    <Star size={14} className="fill-amber-500 text-amber-500" />
                    <span>{b.review?.rating} Stars</span>
                  </div>
                </div>
                <p className="text-slate-600 text-sm italic bg-slate-50 p-3.5 rounded-2xl">
                  "{b.review?.comment}"
                </p>
              </div>
            ))}
            {bookings.filter(b => b.review).length === 0 && (
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center text-slate-400 col-span-2">
                <Star size={48} className="mx-auto mb-2 text-slate-300" />
                <p className="text-sm">No reviews submitted yet. Rate sitters under the Bookings tab after service completion.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 8.5. SAFETY UPDATES TAB */}
      {currentPath === '/owner/safety-updates' && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Pet Safety Logs</h3>
          <p className="text-sm text-slate-500">View real-time safety updates and monitor your pet's well-being during active bookings.</p>
          
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm max-w-xl space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase">Select Active Booking</label>
              <select
                value={selectedSafetyBookingId}
                onChange={(e) => setSelectedSafetyBookingId(e.target.value)}
                className="w-full mt-1.5 border border-slate-200 rounded-xl p-2.5 text-sm bg-white"
              >
                <option value="">-- Choose Booking --</option>
                {bookings.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.petName} with {b.sitterName} ({new Date(b.startDate).toLocaleDateString()})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedSafetyBookingId && (
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h4 className="font-bold text-slate-800 text-base mb-4">Safety Timeline</h4>
              
              {loadingSafety ? (
                <div className="text-center py-8 text-slate-400">Loading safety updates...</div>
              ) : safetyUpdates.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <ShieldCheck size={48} className="mx-auto mb-3 text-slate-300" />
                  <p className="text-sm">No safety logs posted yet for this booking.</p>
                </div>
              ) : (
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                  {safetyUpdates.map((update, index) => (
                    <div key={update.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-200 text-slate-500 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow sm:w-12 sm:h-12 z-10">
                         {update.reportType === 'Activity' ? <PawPrint size={20} /> : 
                          update.reportType === 'Feeding' ? <Check size={20} /> : 
                          update.reportType === 'Medical' ? <ShieldAlert size={20} className="text-rose-500" /> : <Info size={20} />}
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between space-x-2 mb-1">
                          <div className="font-bold text-slate-800 text-sm">{update.reportType}</div>
                          <time className="text-xs text-slate-400 font-medium">{new Date(update.loggedAt).toLocaleString()}</time>
                        </div>
                        <div className="text-sm text-slate-600 mb-3">{update.description}</div>
                        {update.photoUrl && (
                          <div className="w-full h-40 mb-3 rounded-xl overflow-hidden bg-slate-100">
                            <img src={update.photoUrl} alt="Safety Evidence" className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="flex justify-between items-center mt-2 pt-3 border-t border-slate-50">
                          <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${update.isReviewedByOwner ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                            {update.isReviewedByOwner ? 'Reviewed' : 'Pending Review'}
                          </span>
                          {!update.isReviewedByOwner && (
                            <button 
                              onClick={() => handleReviewUpdate(update.id)}
                              className="text-xs font-bold text-amber-500 hover:text-amber-600 flex items-center space-x-1"
                            >
                              <Check size={14} />
                              <span>Mark Reviewed</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 9. SETTINGS TAB */}
      {currentPath === '/owner/settings' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm max-w-md space-y-4">
          <h3 className="text-lg font-black text-slate-800 flex items-center space-x-2">
            <SettingsIcon size={22} className="text-slate-600" />
            <span>Profile Settings</span>
          </h3>
          <p className="text-sm text-slate-500">Your profile coordinates and contact information.</p>
          
          <div className="space-y-3.5 pt-2 text-sm">
            <div className="flex justify-between py-2 border-b border-slate-50">
              <span className="text-slate-400 font-semibold">User Role</span>
              <span className="font-bold text-slate-800">Pet Owner</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-50">
              <span className="text-slate-400 font-semibold">Demo Coordinates</span>
              <span className="font-mono text-slate-800">
                {JSON.parse(localStorage.getItem('smartpaw_user') || '{}').latitude || 14.5995}, 
                {JSON.parse(localStorage.getItem('smartpaw_user') || '{}').longitude || 120.9842}
              </span>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl text-xs text-slate-500 leading-relaxed">
              <strong>Tip:</strong> Sitter distance is calculated relative to your coordinates. To simulate different locations (e.g. Quezon, Makati, Pasig), you can register a new profile specifying these cities in your address!
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
