import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { PawPrint, Lock, Mail, Shield, AlertCircle, KeyRound, LogIn } from 'lucide-react';
import api from '../services/api';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password || !passcode) {
      setError('All fields are required for administrative access.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/admin/login', { email, password, passcode });
      const { token, user } = response.data;

      localStorage.setItem('smartpaw_token', token);
      localStorage.setItem('smartpaw_user', JSON.stringify(user));

      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Administrative authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillAdminPreset = () => {
    setEmail('admin@smartpawtel.com');
    setPassword('Admin123!');
    setPasscode('000000');
  };

  return (
    <div
      className="min-h-screen w-full font-sans selection:bg-orange-200"
      style={{
        backgroundImage: "url('/images/image_a493c1.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div className="absolute inset-0 bg-slate-950/30 backdrop-blur-[2px] pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-md px-4 sm:px-0">
        {/* Logo */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center space-x-3 text-white hover:text-[#f47c00] transition-colors bg-slate-900/60 px-5 py-2.5 rounded-full backdrop-blur-md shadow-lg border border-slate-700/40">
            <PawPrint size={24} className="text-[#f47c00]" />
            <span className="text-xl font-black tracking-tight">SmartPaw-Tel</span>
          </Link>
        </div>

        {/* Admin Login Card */}
        <div
          className="p-8 sm:p-10 w-full relative overflow-hidden animate-zoom-in"
          style={{
            background: 'linear-gradient(135deg, #0b132b 0%, #1c2541 50%, #0b132b 100%)',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 25px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(244, 124, 0, 0.15)',
            borderRadius: '24px'
          }}
        >
          {/* Security Badge */}
          <div className="absolute top-0 right-0 bg-[#f47c00] text-white text-[10px] font-black uppercase tracking-wider px-4 py-1.5 rounded-bl-2xl">
            Restricted Access
          </div>

          {/* Decorative Shield */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="bg-[#f47c00]/10 p-4 rounded-2xl border border-[#f47c00]/20">
                <Shield size={36} className="text-[#f47c00]" />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full animate-pulse border-2 border-[#0b132b]"></div>
            </div>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-white">
              Administrative Portal
            </h2>
            <p className="text-sm font-medium text-slate-400 mt-1.5">
              Two-factor authentication required
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded-2xl flex items-start space-x-3 text-sm font-medium mb-6">
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Email */}
            <div className="group">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Admin Email</label>
              <div className="relative rounded-2xl shadow-sm group-focus-within:shadow-md transition-shadow">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-[#f47c00] transition-colors">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#f47c00]/30 focus:border-[#f47c00] text-white placeholder-slate-500 text-sm font-medium transition-all"
                  placeholder="admin@smartpawtel.com"
                />
              </div>
            </div>

            {/* Password */}
            <div className="group">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Password</label>
              <div className="relative rounded-2xl shadow-sm group-focus-within:shadow-md transition-shadow">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-[#f47c00] transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#f47c00]/30 focus:border-[#f47c00] text-white placeholder-slate-500 text-sm font-medium transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* 2FA Passcode */}
            <div className="group">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">
                2FA Passcode
                <span className="text-[#f47c00] ml-1">(Authenticator)</span>
              </label>
              <div className="relative rounded-2xl shadow-sm group-focus-within:shadow-md transition-shadow">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-[#f47c00] transition-colors">
                  <KeyRound size={18} />
                </div>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="block w-full pl-11 pr-4 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#f47c00]/30 focus:border-[#f47c00] text-white placeholder-slate-500 text-sm font-medium tracking-[0.4em] text-center transition-all"
                  placeholder="0 0 0 0 0 0"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center space-x-2 py-4 px-4 rounded-2xl shadow-lg shadow-[#f47c00]/20 text-sm font-black text-white bg-[#f47c00] hover:bg-[#e67300] disabled:opacity-70 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                {loading ? (
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <>
                    <LogIn size={18} />
                    <span>Authenticate & Enter</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Return Link */}
          <div className="mt-6 text-center">
            <Link to="/login" className="text-sm text-slate-400 hover:text-[#f47c00] font-semibold transition-colors">
              ← Back to User Login
            </Link>
          </div>

          {/* Dev Quick Fill */}
          <div className="mt-6 pt-4 border-t border-slate-700/40">
            <div className="flex justify-center">
              <button
                onClick={fillAdminPreset}
                className="px-4 py-1.5 bg-slate-800 border border-slate-700/50 hover:border-[#f47c00]/50 text-slate-400 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer hover:text-[#f47c00]"
              >
                Fill Admin Credentials
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
