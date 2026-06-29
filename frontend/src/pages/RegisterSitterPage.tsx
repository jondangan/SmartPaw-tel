import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { PawPrint, User, Phone, MapPin, Mail, Lock, Briefcase, Award, FileText, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function RegisterSitterPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [experienceYears, setExperienceYears] = useState(1);
  const [skills, setSkills] = useState('');
  const [dailyRate, setDailyRate] = useState(30);

  const [idDocument, setIdDocument] = useState<File | null>(null);
  const [clearanceDocument, setClearanceDocument] = useState<File | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!idDocument || !clearanceDocument) {
      setError('Please upload both a Valid ID and a Police Clearance document.');
      return;
    }

    setLoading(true);

    try {
      // Setup simulated coordinates based on address
      let latitude = 14.5995;
      let longitude = 120.9842;
      
      if (address.toLowerCase().includes("quezon")) {
        latitude = 14.6760;
        longitude = 121.0437;
      } else if (address.toLowerCase().includes("makati")) {
        latitude = 14.5547;
        longitude = 121.0244;
      } else if (address.toLowerCase().includes("pasig")) {
        latitude = 14.5764;
        longitude = 121.0851;
      }

      // Vary coordinates slightly for sitters to make distance testing interesting
      latitude += (Math.random() - 0.5) * 0.05;
      longitude += (Math.random() - 0.5) * 0.05;

      const formData = new FormData();
      formData.append('fullName', fullName);
      formData.append('email', email);
      formData.append('contactNumber', contactNumber);
      formData.append('address', address);
      formData.append('password', password);
      formData.append('experienceYears', experienceYears.toString());
      formData.append('skills', skills);
      formData.append('dailyRate', dailyRate.toString());
      formData.append('latitude', latitude.toString());
      formData.append('longitude', longitude.toString());
      formData.append('idDocument', idDocument);
      formData.append('clearanceDocument', clearanceDocument);

      await api.post('/auth/register/sitter', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      alert('Sitter application submitted successfully! Your account will be available once the admin verifies your uploaded documents.');
      navigate('/login');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center">
        <Link to="/" className="inline-flex items-center space-x-2 text-amber-500 hover:text-amber-600 transition-colors">
          <div className="bg-amber-500 p-2 rounded-xl text-white">
            <PawPrint size={28} />
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-800">SmartPaw-tel</span>
        </Link>
        <h2 className="mt-6 text-3xl font-extrabold text-slate-900">Join as a Pet Home Sitter</h2>
        <p className="mt-2 text-sm text-slate-600">
          Or{' '}
          <Link to="/register/owner" className="font-semibold text-amber-600 hover:text-amber-500">
            register as a Pet Owner
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-4 shadow-xl rounded-3xl sm:px-10 border border-slate-100">
          <form className="space-y-5" onSubmit={handleRegister}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm">
                <AlertCircle size={18} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700">Full Name</label>
                <div className="mt-1 relative rounded-2xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-slate-800 text-sm"
                    placeholder="Jane Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">Contact Number</label>
                <div className="mt-1 relative rounded-2xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Phone size={18} />
                  </div>
                  <input
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-slate-800 text-sm"
                    placeholder="0917-000-0000"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">Address</label>
              <div className="mt-1 relative rounded-2xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <MapPin size={18} />
                </div>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-slate-800 text-sm"
                  placeholder="e.g. Quezon City, Metro Manila"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700">Years of Experience</label>
                <div className="mt-1 relative rounded-2xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Briefcase size={18} />
                  </div>
                  <input
                    type="number"
                    min="0"
                    required
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(parseInt(e.target.value))}
                    className="block w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-slate-800 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">Daily Rate ($)</label>
                <div className="mt-1 relative rounded-2xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Award size={18} />
                  </div>
                  <input
                    type="number"
                    min="1"
                    required
                    value={dailyRate}
                    onChange={(e) => setDailyRate(parseFloat(e.target.value))}
                    className="block w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-slate-800 text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">Special Skills (comma separated)</label>
              <input
                type="text"
                required
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="block w-full mt-1 px-4 py-2.5 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-slate-800 text-sm"
                placeholder="e.g. Dog, Cat, Medical Care, Active Play, Grooming"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">Email Address</label>
              <div className="mt-1 relative rounded-2xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-slate-800 text-sm"
                  placeholder="jane@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">Password</label>
              <div className="mt-1 relative rounded-2xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-slate-800 text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <div>
                <label className="block text-sm font-semibold text-slate-700">Upload Valid ID (Image/PDF)</label>
                <div className="mt-1 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl py-3 px-4 bg-slate-50 cursor-pointer hover:bg-slate-100/50">
                  <input
                    type="file"
                    required
                    accept="image/*,application/pdf"
                    onChange={(e) => {
                      if (e.target.files) setIdDocument(e.target.files[0]);
                    }}
                    className="w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-700 file:cursor-pointer"
                  />
                </div>
                {idDocument && <p className="text-xs text-emerald-600 mt-1">Selected: {idDocument.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">Upload Police Clearance</label>
                <div className="mt-1 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl py-3 px-4 bg-slate-50 cursor-pointer hover:bg-slate-100/50">
                  <input
                    type="file"
                    required
                    accept="image/*,application/pdf"
                    onChange={(e) => {
                      if (e.target.files) setClearanceDocument(e.target.files[0]);
                    }}
                    className="w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-700 file:cursor-pointer"
                  />
                </div>
                {clearanceDocument && <p className="text-xs text-emerald-600 mt-1">Selected: {clearanceDocument.name}</p>}
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-2xl shadow-md text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50 transition-all cursor-pointer"
              >
                {loading ? 'Submitting Application...' : 'Apply as Home Sitter'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
