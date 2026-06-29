import React, { useState, useEffect } from 'react';
import { useNavigate, Link, Outlet, useLocation } from 'react-router-dom';
import { 
  PawPrint, 
  LayoutDashboard, 
  Heart, 
  Search, 
  Calendar, 
  CheckSquare, 
  MessageSquare, 
  Star, 
  Settings, 
  Users, 
  ShieldAlert, 
  FolderLock, 
  BarChart3, 
  UserSquare2, 
  CalendarDays, 
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Bell,
  Hotel,
  ClipboardList
} from 'lucide-react';

import api from '../services/api';

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  group?: string;
}

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const userDataStr = localStorage.getItem('smartpaw_user');
    if (!userDataStr) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(userDataStr));
    
    // Fetch notifications
    api.get('/notifications').then(res => {
      setNotifications(res.data);
    }).catch(console.error);
  }, [navigate]);

  if (!user) return null;

  const handleLogout = () => {
    localStorage.removeItem('smartpaw_token');
    localStorage.removeItem('smartpaw_user');
    navigate('/login');
  };

  const getOwnerSidebar = (): SidebarItem[] => [
    { name: 'Dashboard', path: '/owner/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'My Pets', path: '/owner/pets', icon: <PawPrint size={20} /> },
    { name: 'Find Sitters', path: '/owner/search', icon: <Search size={20} /> },
    { name: 'Marketplace', path: '/owner/marketplace', icon: <Hotel size={20} /> },
    { name: 'Bookings', path: '/owner/bookings', icon: <Calendar size={20} /> },
    { name: 'Booking Tracker', path: '/owner/booking-tracker', icon: <ClipboardList size={20} /> },
    { name: 'Pet Safety Updates', path: '/owner/safety-updates', icon: <ShieldCheck size={20} /> },
    { name: 'Compatibility Matches', path: '/owner/compatibility', icon: <Star size={20} /> },
    { name: 'Emergency Blood Donors', path: '/owner/emergency', icon: <ShieldAlert size={20} /> },
    { name: 'Messages', path: '/owner/messages', icon: <MessageSquare size={20} /> },
    { name: 'Reviews', path: '/owner/reviews', icon: <Star size={20} /> },
    { name: 'Settings', path: '/owner/settings', icon: <Settings size={20} /> },
  ];

  const getSitterSidebar = (): SidebarItem[] => [
    { name: 'Dashboard', path: '/sitter/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Profile', path: '/sitter/profile', icon: <UserSquare2 size={20} /> },
    { name: 'Availability', path: '/sitter/availability', icon: <CalendarDays size={20} /> },
    { name: 'Booking Requests', path: '/sitter/requests', icon: <CheckSquare size={20} /> },
    { name: 'Assigned Pets', path: '/sitter/assigned-pets', icon: <PawPrint size={20} /> },
    { name: 'Safety Logs & Reports', path: '/sitter/safety-logs', icon: <ShieldCheck size={20} /> },
    { name: 'Messages', path: '/sitter/messages', icon: <MessageSquare size={20} /> },
    { name: 'Reviews', path: '/sitter/reviews', icon: <Star size={20} /> },
    { name: 'Settings', path: '/sitter/settings', icon: <Settings size={20} /> },
  ];

  const getAdminSidebar = (): SidebarItem[] => [
    { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
    
    // Management
    { name: 'Pet Owners', path: '/admin/owners', icon: <Users size={20} />, group: 'Management' },
    { name: 'Pet Sitters', path: '/admin/sitters', icon: <Users size={20} />, group: 'Management' },
    { name: 'Pets', path: '/admin/pets', icon: <PawPrint size={20} />, group: 'Management' },
    { name: 'Pet Hotels', path: '/admin/hotels', icon: <Star size={20} />, group: 'Management' },
    { name: 'Blood Donors', path: '/admin/blood-donors', icon: <Heart size={20} />, group: 'Management' },
    { name: 'Verification Requests', path: '/admin/verifications', icon: <FolderLock size={20} />, group: 'Management' },
    
    // Transactions
    { name: 'Transaction Dashboard', path: '/admin/transactions-dashboard', icon: <BarChart3 size={20} />, group: 'Transactions' },
    { name: 'Booking Transactions', path: '/admin/bookings', icon: <Calendar size={20} />, group: 'Transactions' },
    { name: 'Payments', path: '/admin/payments', icon: <CheckSquare size={20} />, group: 'Transactions' },
    { name: 'Emergency Requests', path: '/admin/emergency', icon: <ShieldAlert size={20} />, group: 'Transactions' },
    { name: 'Hotel Reservations', path: '/admin/hotel-reservations', icon: <CalendarDays size={20} />, group: 'Transactions' },
    
    // Reports
    { name: 'Booking Reports', path: '/admin/reports/bookings', icon: <BarChart3 size={20} />, group: 'Reports' },
    { name: 'Revenue Reports', path: '/admin/reports/revenue', icon: <BarChart3 size={20} />, group: 'Reports' },
    { name: 'Emergency Reports', path: '/admin/reports/emergency', icon: <BarChart3 size={20} />, group: 'Reports' },
    
    { name: 'Settings', path: '/admin/settings', icon: <Settings size={20} /> },
  ];

  const getSidebarItems = (): SidebarItem[] => {
    if (user.role === 'Admin') return getAdminSidebar();
    if (user.role === 'Sitter') return getSitterSidebar();
    return getOwnerSidebar();
  };

  const menuItems = getSidebarItems();

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-slate-800 space-x-2">
          <div className="bg-amber-500 p-1.5 rounded-lg text-white">
            <PawPrint size={18} />
          </div>
          <span className="text-lg font-black tracking-tight text-white">SmartPaw-tel</span>
        </div>
        <nav className="flex-1 px-4 py-6 overflow-y-auto">
          {(() => {
            const groups: { [key: string]: SidebarItem[] } = { 'Ungrouped': [] };
            menuItems.forEach(item => {
              const group = item.group || 'Ungrouped';
              if (!groups[group]) groups[group] = [];
              groups[group].push(item);
            });

            return (
              <div className="space-y-6">
                {groups['Ungrouped'].map(item => (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      location.pathname === item.path 
                        ? 'bg-amber-500 text-white shadow-md shadow-amber-500/10' 
                        : 'hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </Link>
                ))}
                
                {Object.keys(groups).filter(k => k !== 'Ungrouped').map(groupName => (
                  <div key={groupName} className="space-y-1.5">
                    <h3 className="px-4 text-[10px] font-black tracking-wider text-slate-500 uppercase mb-2">{groupName}</h3>
                    {groups[groupName].map(item => (
                      <Link
                        key={item.name}
                        to={item.path}
                        className={`flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                          location.pathname === item.path 
                            ? 'bg-amber-500 text-white shadow-md shadow-amber-500/10' 
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        {item.icon}
                        <span>{item.name}</span>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            );
          })()}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-400 hover:bg-slate-800 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Sidebar - Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-slate-950/40 backdrop-blur-sm">
          <div className="w-64 bg-slate-900 text-slate-300 flex flex-col relative animate-slide-in">
            <button 
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X size={24} />
            </button>
            <div className="h-16 flex items-center px-6 border-b border-slate-800 space-x-2">
              <div className="bg-amber-500 p-1.5 rounded-lg text-white">
                <PawPrint size={18} />
              </div>
              <span className="text-lg font-black tracking-tight text-white">SmartPaw-tel</span>
            </div>
            <nav className="flex-1 px-4 py-6 overflow-y-auto">
              {(() => {
                const groups: { [key: string]: SidebarItem[] } = { 'Ungrouped': [] };
                menuItems.forEach(item => {
                  const group = item.group || 'Ungrouped';
                  if (!groups[group]) groups[group] = [];
                  groups[group].push(item);
                });

                return (
                  <div className="space-y-6">
                    {groups['Ungrouped'].map(item => (
                      <Link
                        key={item.name}
                        to={item.path}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                          location.pathname === item.path 
                            ? 'bg-amber-500 text-white shadow-md' 
                            : 'hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        {item.icon}
                        <span>{item.name}</span>
                      </Link>
                    ))}
                    
                    {Object.keys(groups).filter(k => k !== 'Ungrouped').map(groupName => (
                      <div key={groupName} className="space-y-1.5">
                        <h3 className="px-4 text-[10px] font-black tracking-wider text-slate-500 uppercase mb-2">{groupName}</h3>
                        {groups[groupName].map(item => (
                          <Link
                            key={item.name}
                            to={item.path}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                              location.pathname === item.path 
                                ? 'bg-amber-500 text-white shadow-md' 
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`}
                          >
                            {item.icon}
                            <span>{item.name}</span>
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </nav>
            <div className="p-4 border-t border-slate-800">
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-400 hover:bg-slate-800 hover:text-rose-300 transition-colors cursor-pointer"
              >
                <LogOut size={20} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200/80 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-slate-600 hover:text-slate-900"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg font-bold text-slate-800">
              {menuItems.find(m => m.path === location.pathname)?.name || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-800">{user.fullName}</p>
              <p className="text-xs text-slate-500 font-medium">{user.email}</p>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              user.role === 'Admin' 
                ? 'bg-purple-100 text-purple-700' 
                : user.role === 'Sitter' 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'bg-emerald-100 text-emerald-700'
            }`}>
              {user.role}
            </span>
            {user.role === 'Sitter' && (
              <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                user.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
              }`}>
                {user.isVerified ? <ShieldCheck size={14} /> : null}
                <span>{user.isVerified ? 'Verified' : 'Pending Verification'}</span>
              </span>
            )}
            
            {/* Notifications Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
              >
                <Bell size={20} />
                {notifications.filter(n => !n.isRead).length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
                )}
              </button>
              
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">
                  <div className="p-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-slate-800 text-sm">Notifications</h3>
                    <span className="text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                      {notifications.filter(n => !n.isRead).length} New
                    </span>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-sm text-slate-500">No notifications</div>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className={`p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors ${!n.isRead ? 'bg-amber-50/30' : ''}`}>
                          <p className="text-sm text-slate-700">{n.message}</p>
                          <p className="text-xs text-slate-400 mt-1">{new Date(n.createdAt).toLocaleDateString()} {new Date(n.createdAt).toLocaleTimeString()}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Pane */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
