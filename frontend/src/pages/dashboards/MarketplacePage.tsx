import { useState, useEffect } from 'react';
import { Hotel, Home, Sparkles, MapPin, Star, Shield, ShieldCheck, Phone, Filter, Search, Users, Waves, Scissors, Stethoscope, Video, Car, Dumbbell, ChevronDown } from 'lucide-react';
import api from '../../services/api';

type ViewMode = 'hotels' | 'sitters' | 'all';

const DAVAO_DISTRICTS = [
  'All Districts',
  'Agdao',
  'Bajada',
  'Buhangin',
  'Cabantian',
  'Lanang',
  'Maa',
  'Matina',
  'Talomo',
  'Toril'
];

const amenityIcons: Record<string, React.ReactNode> = {
  'AC Rooms': <Waves size={12} />,
  'Fan Rooms': <Waves size={12} />,
  'Grooming': <Scissors size={12} />,
  'Vet On-Call': <Stethoscope size={12} />,
  'Swimming Pool': <Waves size={12} />,
  'CCTV': <Video size={12} />,
  'Playgrounds': <Dumbbell size={12} />,
  'Pet Spa': <Sparkles size={12} />,
  'Pet Taxi': <Car size={12} />,
  'Training Area': <Dumbbell size={12} />,
};

function getSvsBadgeStyle(score: number) {
  if (score >= 90) return { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', label: 'Elite' };
  if (score >= 75) return { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', label: 'Verified' };
  if (score >= 60) return { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', label: 'Conditional' };
  return { bg: 'bg-slate-100', text: 'text-slate-500', border: 'border-slate-200', label: 'Pending' };
}

export default function MarketplacePage() {
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [district, setDistrict] = useState('All Districts');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [hotels, setHotels] = useState<any[]>([]);
  const [sitters, setSitters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDefaultData = async () => {
    setLoading(true);
    try {
      const [hotelsRes, sittersRes] = await Promise.all([
        api.get('/hotels'),
        api.get('/sitter/search')
      ]);
      setHotels(hotelsRes.data);
      setSitters(sittersRes.data);
    } catch (err) {
      console.error('Error fetching marketplace data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDefaultData();
  }, []);

  const handleSearchNearMe = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }
    
    setIsSearchingLocation(true);
    setLoading(true);
    
    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const radiusKm = 10; // Default 10km search radius
        
        // Search sitters
        const sittersRes = await api.get(`/sitter/search?lat=${lat}&lng=${lng}&radiusKm=${radiusKm}`);
        setSitters(sittersRes.data);
        
        // In a full implementation, we would also add geospatial search to Pet Hotels endpoint.
        // For now, we just reload all hotels, or filter them in-memory.
        const hotelsRes = await api.get('/hotels');
        setHotels(hotelsRes.data);
      } catch (err) {
        console.error('Error fetching location-based data:', err);
        alert('Failed to find sitters near you. Please try again.');
        fetchDefaultData();
      } finally {
        setIsSearchingLocation(false);
        setLoading(false);
      }
    }, () => {
      alert('Unable to retrieve your location');
      setIsSearchingLocation(false);
      setLoading(false);
      fetchDefaultData();
    });
  };

  const filterByDistrict = (address: string) => {
    if (district === 'All Districts') return true;
    return address.toLowerCase().includes(district.toLowerCase());
  };

  const filterBySearch = (name: string, address: string, skills?: string) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return name.toLowerCase().includes(q) || address.toLowerCase().includes(q) || (skills && skills.toLowerCase().includes(q));
  };

  const filteredHotels = hotels.filter(h => filterByDistrict(h.address) && filterBySearch(h.name, h.address));
  const filteredSitters = sitters.filter(s => filterByDistrict(s.address) && filterBySearch(s.fullName, s.address, s.skills));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-800">Marketplace Discovery</h2>
        <p className="text-sm text-slate-500 mt-1">Browse Pet Hotels and Accredited Sitters in Davao City</p>
      </div>

      {/* Toggle Tabs */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2 flex items-center gap-2">
        <button
          onClick={() => setViewMode('hotels')}
          className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            viewMode === 'hotels' ? 'bg-[#f47c00] text-white shadow-md shadow-[#f47c00]/20' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
          }`}
        >
          <Hotel size={18} />
          <span>🏨 View Pet Hotels</span>
        </button>
        <button
          onClick={() => setViewMode('sitters')}
          className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            viewMode === 'sitters' ? 'bg-[#f47c00] text-white shadow-md shadow-[#f47c00]/20' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
          }`}
        >
          <Home size={18} />
          <span>🏡 View Pet Sitters</span>
        </button>
        <button
          onClick={() => setViewMode('all')}
          className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            viewMode === 'all' ? 'bg-[#f47c00] text-white shadow-md shadow-[#f47c00]/20' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
          }`}
        >
          <Sparkles size={18} />
          <span>🌟 Show All</span>
        </button>
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, location, or skills..."
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#f47c00]/20 focus:border-[#f47c00]"
          />
        </div>
        {/* District Filter */}
        <div className="relative">
          <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="pl-8 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#f47c00]/20 focus:border-[#f47c00] appearance-none cursor-pointer"
          >
            {DAVAO_DISTRICTS.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
        {/* Search Near Me Button */}
        <button
          onClick={handleSearchNearMe}
          disabled={isSearchingLocation}
          className="bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          {isSearchingLocation ? <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full" /> : <MapPin size={16} />}
          Search Near Me (10km)
        </button>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white rounded-3xl border border-slate-100 p-6 h-64 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-2/3 mb-4"></div>
              <div className="h-3 bg-slate-100 rounded w-1/2 mb-3"></div>
              <div className="h-24 bg-slate-100 rounded-2xl"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Pet Hotels Section */}
          {(viewMode === 'hotels' || viewMode === 'all') && (
            <div>
              {viewMode === 'all' && (
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Hotel size={20} className="text-[#f47c00]" /> Pet Hotels
                  <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{filteredHotels.length}</span>
                </h3>
              )}
              {filteredHotels.length === 0 ? (
                <div className="bg-white p-8 rounded-3xl border border-slate-100 text-center text-slate-400 text-sm">No pet hotels found for this filter.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredHotels.map(hotel => (
                    <div key={hotel.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                      {/* Hotel Header Gradient */}
                      <div className="h-28 bg-gradient-to-br from-[#f47c00] via-orange-500 to-amber-500 relative flex items-end p-4">
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-sm">
                          <Star size={12} className="text-amber-500 fill-amber-500" />
                          <span className="text-xs font-black text-slate-800">{hotel.rating}</span>
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-white drop-shadow-sm">{hotel.name}</h4>
                          <div className="flex items-center gap-1 text-white/80 text-xs font-medium">
                            <MapPin size={12} />
                            <span>{hotel.address}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-5 space-y-4">
                        {/* Capacity Bar */}
                        <div>
                          <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1.5">
                            <span>Capacity</span>
                            <span className="text-slate-800">{hotel.currentOccupancy}/{hotel.capacity} occupied</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-emerald-400 to-emerald-500 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${(hotel.currentOccupancy / hotel.capacity) * 100}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Amenities */}
                        <div className="flex flex-wrap gap-1.5">
                          {hotel.amenities?.map((a: string) => (
                            <span key={a} className="inline-flex items-center gap-1 px-2 py-1 bg-slate-50 border border-slate-100 rounded-lg text-[10px] font-bold text-slate-600 uppercase">
                              {amenityIcons[a] || <Sparkles size={10} />}
                              {a}
                            </span>
                          ))}
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Phone size={12} />
                            <span className="font-medium">{hotel.contactNumber}</span>
                          </div>
                          <span className="bg-[#f47c00]/10 text-[#f47c00] text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
                            {hotel.weeklyBookings}x this week
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Sitters Section */}
          {(viewMode === 'sitters' || viewMode === 'all') && (
            <div>
              {viewMode === 'all' && (
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Home size={20} className="text-[#f47c00]" /> Accredited Pet Sitters
                  <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{filteredSitters.length}</span>
                </h3>
              )}
              {filteredSitters.length === 0 ? (
                <div className="bg-white p-8 rounded-3xl border border-slate-100 text-center text-slate-400 text-sm">No sitters found for this filter.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredSitters.map(sitter => {
                    const badge = getSvsBadgeStyle(sitter.svsScore || 0);
                    return (
                      <div key={sitter.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                        {/* Sitter Header */}
                        <div className="h-28 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 relative flex items-end p-4">
                          {/* SVS Badge */}
                          <div className={`absolute top-3 right-3 ${badge.bg} ${badge.text} px-3 py-1.5 rounded-xl border ${badge.border} flex items-center gap-1.5 shadow-sm`}>
                            <ShieldCheck size={14} />
                            <span className="text-xs font-black">SVS: {sitter.svsScore || 'N/A'}</span>
                          </div>
                          <div>
                            <h4 className="text-lg font-black text-white drop-shadow-sm">{sitter.fullName}</h4>
                            <div className="flex items-center gap-1 text-slate-300 text-xs font-medium">
                              <MapPin size={12} />
                              <span>{sitter.address}</span>
                            </div>
                          </div>
                        </div>

                        <div className="p-5 space-y-4">
                          {/* Verification Badge */}
                          <div className="flex items-center justify-between">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${badge.bg} ${badge.text} border ${badge.border}`}>
                              {sitter.isVerified ? <Shield size={12} /> : null}
                              {sitter.verificationBadge || badge.label}
                            </span>
                            <span className="text-[#f47c00] font-black text-sm">₱{sitter.dailyRate}/day</span>
                          </div>

                          {/* Stats */}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-slate-50 p-3 rounded-xl text-center">
                              <p className="text-xs text-slate-400 font-bold uppercase">Experience</p>
                              <p className="text-lg font-black text-slate-800">{sitter.experienceYears}<span className="text-xs font-medium text-slate-400 ml-1">yrs</span></p>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-xl text-center">
                              <p className="text-xs text-slate-400 font-bold uppercase">Badge</p>
                              <p className={`text-xs font-black ${badge.text} mt-1`}>{badge.label}</p>
                            </div>
                          </div>

                          {/* Skills */}
                          <div className="flex flex-wrap gap-1.5">
                            {sitter.skills?.split(', ').map((skill: string) => (
                              <span key={skill} className="px-2 py-1 bg-blue-50 border border-blue-100 rounded-lg text-[10px] font-bold text-blue-700 uppercase">
                                {skill}
                              </span>
                            ))}
                          </div>

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <Users size={12} />
                              <span className="font-medium">{sitter.contactNumber}</span>
                            </div>
                            {sitter.isVerified && (
                              <span className="text-emerald-600 text-[10px] font-black flex items-center gap-1">
                                <ShieldCheck size={12} /> Accredited
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
