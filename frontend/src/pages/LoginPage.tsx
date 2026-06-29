import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { PawPrint, Lock, Mail, AlertCircle, User, Briefcase, UserPlus, LogIn, ShieldAlert } from 'lucide-react';
import api from '../services/api';

type UserRole = 'Owner' | 'Sitter';
type AuthPhase = 'LOGIN' | 'REGISTER';

export default function LoginPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<UserRole>('Owner');
  const [phase, setPhase] = useState<AuthPhase>('LOGIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [experienceYears, setExperienceYears] = useState('0');
  const [skills, setSkills] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');

  const theme = {
    owner: {
      text: 'text-[#f47c00]',
      bg: 'bg-[#f47c00]',
      hoverBg: 'hover:bg-[#e67300]',
      focusRing: 'focus:ring-[#f47c00]/20 focus:border-[#f47c00]',
      shadow: 'shadow-[#f47c00]/20',
      groupFocus: 'group-focus-within:text-[#f47c00]'
    },
    sitter: {
      text: 'text-[#0284c7]',
      bg: 'bg-[#0284c7]',
      hoverBg: 'hover:bg-[#0369a1]',
      focusRing: 'focus:ring-[#0284c7]/20 focus:border-[#0284c7]',
      shadow: 'shadow-[#0284c7]/20',
      groupFocus: 'group-focus-within:text-[#0284c7]'
    }
  };
  
  const currentTheme = role === 'Owner' ? theme.owner : theme.sitter;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (phase === 'LOGIN') {
        const response = await api.post('/auth/login', { email, password, rememberMe, role });
        const { token, user } = response.data;
        
        if (user.role !== role && user.role !== 'Admin') {
          throw new Error(`Account found, but it is registered as a ${user.role}. Please select the correct portal.`);
        }
        
        localStorage.setItem('smartpaw_token', token);
        localStorage.setItem('smartpaw_user', JSON.stringify(user));

        if (user.role === 'Admin') navigate('/admin/dashboard');
        else if (user.role === 'Sitter') navigate('/sitter/dashboard');
        else navigate('/owner/dashboard');
      } else {
        // Actual Registration
        if (role === 'Owner') {
          await api.post('/auth/register/owner', {
            fullName,
            email,
            password,
            contactNumber: contactNumber || 'Not Provided',
            address: address || 'Not Provided'
          });
        } else if (role === 'Sitter') {
          const formData = new FormData();
          formData.append('fullName', fullName);
          formData.append('email', email);
          formData.append('password', password);
          formData.append('contactNumber', contactNumber || 'Not Provided');
          formData.append('address', address || 'Not Provided');
          formData.append('experienceYears', experienceYears || '0');
          formData.append('skills', skills || 'Pet sitting');
          
          await api.post('/auth/register/sitter', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
        }
        
        alert(`Successfully registered ${role} account for ${email}! You can now log in.`);
        setPhase('LOGIN');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || err.response?.data?.message || 'Authentication failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  const fillPreset = (selectedRole: UserRole | 'Admin') => {
    if (selectedRole === 'Admin') {
      setRole('Owner');
      setEmail('admin@smartpawtel.com');
      setPassword('Admin123!');
    } else {
      setRole(selectedRole);
      if (selectedRole === 'Sitter') {
        setEmail('jane@sitter.com');
        setPassword('sitter123');
      } else {
        setEmail('maria@gmail.com');
        setPassword('owner123');
      }
    }
  };

  return (
    <div 
      className="min-h-screen w-full font-sans selection:bg-amber-200"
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
      <div className="absolute inset-0 bg-white/20 backdrop-blur-[1px] pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-md px-4 sm:px-0">
        <div className="text-center mb-6">
          <Link to="/" className={`inline-flex items-center space-x-3 text-slate-800 hover:${currentTheme.text} transition-colors bg-white/60 px-4 py-2 rounded-full backdrop-blur-md shadow-sm`}>
            <PawPrint size={24} className={currentTheme.text} />
            <span className="text-xl font-black tracking-tight">SmartPaw-Tel</span>
          </Link>
        </div>

        {/* Center Frosted Glass Card */}
        <div 
          className="p-8 sm:p-10 w-full relative overflow-hidden transition-all duration-300"
          style={{
            background: 'rgba(255, 255, 255, 0.92)',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 15px 35px rgba(0,0,0,0.08)',
            borderRadius: '20px'
          }}
        >
          {/* Role Toggle Pill */}
          <div className="bg-slate-100/80 p-1.5 rounded-2xl flex items-center justify-between shadow-inner mb-8">
            <button
              type="button"
              onClick={() => { setRole('Owner'); setError(null); }}
              className={`flex-1 py-2.5 px-2 text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all ${role === 'Owner' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <User size={16} className={role === 'Owner' ? currentTheme.text : ''} />
              <span>Pet Owner Portal</span>
            </button>
            <button
              type="button"
              onClick={() => { setRole('Sitter'); setError(null); }}
              className={`flex-1 py-2.5 px-2 text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all ${role === 'Sitter' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Briefcase size={16} className={role === 'Sitter' ? currentTheme.text : ''} />
              <span>Sitter Portal</span>
            </button>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-slate-900">
              {phase === 'LOGIN' ? 'Welcome Back' : 'Create an Account'}
            </h2>
            <p className="text-sm font-medium text-slate-500 mt-1">
              {phase === 'LOGIN' 
                ? `Log in to your ${role} dashboard` 
                : `Join as a new ${role}`
              }
            </p>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-100 text-rose-600 px-4 py-3 rounded-2xl flex items-start space-x-3 text-sm font-medium mb-6 animate-shake">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {phase === 'REGISTER' && role === 'Sitter' && (
            <div className="bg-blue-50 border border-blue-100 text-blue-800 px-4 py-3 rounded-2xl flex items-start space-x-3 text-sm font-medium mb-6">
              <ShieldAlert size={20} className="shrink-0 mt-0.5 text-blue-600" />
              <span>
                <strong>Note:</strong> Account creation will immediately forward you to Stage 1 of the administrative verification and accreditation workflow. You must provide clearance documents.
              </span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {phase === 'REGISTER' && (
              <div className="group">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Full Name</label>
                <div className="relative rounded-2xl shadow-sm group-focus-within:shadow-md transition-shadow">
                  <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 ${currentTheme.groupFocus} transition-colors`}>
                    <User size={18} />
                  </div>
                  <input
                    type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)}
                    className={`block w-full pl-11 pr-4 py-3.5 bg-white/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:bg-white text-slate-800 placeholder-slate-400 text-sm font-medium transition-all ${currentTheme.focusRing}`}
                    placeholder="Juan Dela Cruz"
                  />
                </div>
              </div>
            )}

            <div className="group">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
              <div className="relative rounded-2xl shadow-sm group-focus-within:shadow-md transition-shadow">
                <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 ${currentTheme.groupFocus} transition-colors`}>
                  <Mail size={18} />
                </div>
                <input
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className={`block w-full pl-11 pr-4 py-3.5 bg-white/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:bg-white text-slate-800 placeholder-slate-400 text-sm font-medium transition-all ${currentTheme.focusRing}`}
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div className="group">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Password</label>
              <div className="relative rounded-2xl shadow-sm group-focus-within:shadow-md transition-shadow">
                <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 ${currentTheme.groupFocus} transition-colors`}>
                  <Lock size={18} />
                </div>
                <input
                  type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  className={`block w-full pl-11 pr-4 py-3.5 bg-white/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:bg-white text-slate-800 placeholder-slate-400 text-sm font-medium transition-all ${currentTheme.focusRing}`}
                  placeholder="••••••••"
                />
              </div>
            </div>

            {phase === 'REGISTER' && (
              <>
                <div className="group">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Contact Number</label>
                  <div className="relative rounded-2xl shadow-sm group-focus-within:shadow-md transition-shadow">
                    <input
                      type="text" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)}
                      className={`block w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:bg-white text-slate-800 placeholder-slate-400 text-sm font-medium transition-all ${currentTheme.focusRing}`}
                      placeholder="+63 900 000 0000"
                    />
                  </div>
                </div>

                <div className="group">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Address</label>
                  <div className="relative rounded-2xl shadow-sm group-focus-within:shadow-md transition-shadow">
                    <input
                      type="text" value={address} onChange={(e) => setAddress(e.target.value)}
                      className={`block w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:bg-white text-slate-800 placeholder-slate-400 text-sm font-medium transition-all ${currentTheme.focusRing}`}
                      placeholder="Your Full Address"
                    />
                  </div>
                </div>
              </>
            )}

            {phase === 'REGISTER' && role === 'Sitter' && (
              <div className="flex gap-4">
                <div className="group flex-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Experience (Years)</label>
                  <div className="relative rounded-2xl shadow-sm group-focus-within:shadow-md transition-shadow">
                    <input
                      type="number" min="0" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)}
                      className={`block w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:bg-white text-slate-800 placeholder-slate-400 text-sm font-medium transition-all ${currentTheme.focusRing}`}
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="group flex-[2]">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Skills</label>
                  <div className="relative rounded-2xl shadow-sm group-focus-within:shadow-md transition-shadow">
                    <input
                      type="text" value={skills} onChange={(e) => setSkills(e.target.value)}
                      className={`block w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:bg-white text-slate-800 placeholder-slate-400 text-sm font-medium transition-all ${currentTheme.focusRing}`}
                      placeholder="e.g. Dog walking, Grooming"
                    />
                  </div>
                </div>
              </div>
            )}

            {phase === 'LOGIN' && (
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center">
                  <input
                    id="remember-me" type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)}
                    className={`h-4 w-4 border-slate-300 rounded ${currentTheme.text} ${currentTheme.focusRing} transition-colors cursor-pointer`}
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600 font-medium cursor-pointer">Remember me</label>
                </div>
                <button type="button" className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">
                  Forgot password?
                </button>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className={`w-full flex justify-center items-center space-x-2 py-4 px-4 rounded-2xl shadow-lg ${currentTheme.shadow} text-sm font-black text-white ${currentTheme.bg} ${currentTheme.hoverBg} disabled:opacity-70 hover:-translate-y-0.5 transition-all cursor-pointer`}
              >
                {loading ? (
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <>
                    {phase === 'LOGIN' ? <LogIn size={18} /> : <UserPlus size={18} />}
                    <span>{phase === 'LOGIN' ? 'Secure Log In' : 'Register Account'}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            {phase === 'LOGIN' ? (
              <p className="text-sm text-slate-600 font-medium">
                New to the platform?{' '}
                <button onClick={() => setPhase('REGISTER')} className={`${currentTheme.text} font-bold hover:underline cursor-pointer`}>
                  Register here.
                </button>
              </p>
            ) : (
              <p className="text-sm text-slate-600 font-medium">
                Already have an account?{' '}
                <button onClick={() => setPhase('LOGIN')} className={`${currentTheme.text} font-bold hover:underline cursor-pointer`}>
                  Log in instead.
                </button>
              </p>
            )}
          </div>

          {/* Quick Login Section (Dev Only) */}
          {phase === 'LOGIN' && (
            <div className="mt-8 pt-6 border-t border-slate-100/60">
              <div className="flex justify-center gap-2">
                <button onClick={() => fillPreset('Owner')} className={`px-3 py-1.5 bg-white border border-slate-200 hover:border-[#f47c00] text-slate-600 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer`}>
                  Fill Owner
                </button>
                <button onClick={() => fillPreset('Sitter')} className={`px-3 py-1.5 bg-white border border-slate-200 hover:border-[#0284c7] text-slate-600 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer`}>
                  Fill Sitter
                </button>
                <button onClick={() => fillPreset('Admin')} className="px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-400 text-slate-600 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer">
                  Fill Admin
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
