import { getOptimizedCollection, invalidateCache } from '../lib/db-service';
import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth-context';
import { logout, db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  Wallet, 
  BookOpen, 
  Settings,
  LogOut,
  Menu,
  X,
  Building2,
  FileText,
  CalendarDays,
  LineChart,
  Bell,
  Award,
  Building,
  UserPlus,
  Files,
  ArrowLeft,
  Search,
  Activity
} from 'lucide-react';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'motion/react';

export function Layout() {
  const { userData, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ type: string, id: string, name: string, subtitle: string, url: string }[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleSearch = async (qText: string) => {
    const queryLower = qText.toLowerCase().trim();
    if (!queryLower) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }
    setIsSearching(true);
    setShowDropdown(true);

    try {
      const results: { type: string, id: string, name: string, subtitle: string, url: string }[] = [];
      
      const students = await getOptimizedCollection('students', []);
      students.forEach(data => {
        const searchableText = `${data.name || ''} ${data.nisn || ''} ${data.nis || ''} ${data.unit || ''} ${data.id}`.toLowerCase();
        if (searchableText.includes(queryLower)) {
          results.push({ type: 'Siswa', id: data.id, name: data.name || 'Tanpa Nama', subtitle: `NISN: ${data.nisn || '-'} | Unit: ${data.unit || '-'}`, url: '/siswa' });
        }
      });

      const staffList = await getOptimizedCollection('staff', []);
      staffList.forEach(data => {
        const searchableText = `${data.name || ''} ${data.nip || ''} ${data.unit || ''} ${data.role || ''} ${data.id}`.toLowerCase();
        if (searchableText.includes(queryLower)) {
          results.push({ type: 'Staf/Guru', id: data.id, name: data.name || 'Tanpa Nama', subtitle: `NIP: ${data.nip || '-'} | Unit: ${data.unit || '-'}`, url: '/staff' });
        }
      });

      const assets = await getOptimizedCollection('assets', []);
      assets.forEach(data => {
        const searchableText = `${data.name || ''} ${data.category || ''} ${data.location || ''} ${data.id || ''} ${data.id}`.toLowerCase();
        if (searchableText.includes(queryLower)) {
          results.push({ type: 'Aset', id: data.id, name: data.name || 'Tanpa Nama', subtitle: `ID: ${data.id || data.id.substring(0,8)} | Kategori: ${data.category || '-'}`, url: '/aset' });
        }
      });

      setSearchResults(results.slice(0, 15));
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  const navGroups = [
    {
      title: null,
      items: [
        { name: 'Dashboard', href: '/', icon: LayoutDashboard },
        { name: 'Pengumuman', href: '/pengumuman', icon: Bell },
      ]
    },
    {
      title: 'AKADEMIK',
      items: [
        { name: 'Siswa', href: '/siswa', icon: Users },
        { name: 'Guru & Staff', href: '/staff', icon: GraduationCap },
        { name: 'Alumni', href: '/alumni', icon: Award },
        { name: 'PSB Online', href: '/psb', icon: UserPlus },
        { name: 'Jadwal & Absensi', href: '/akademik', icon: CalendarDays },
      ]
    },
    {
      title: 'LAYANAN',
      items: [
        { name: 'Administrasi', href: '/administrasi', icon: Files },
      ]
    },
    {
      title: 'KEUANGAN',
      items: [
        { name: 'Transaksi', href: '/keuangan', icon: Wallet },
        { name: 'Laporan', href: '/laporan', icon: LineChart },
        { name: 'Inventaris Aset', href: '/aset', icon: Building2 },
      ]
    },
    {
      title: 'SISTEM',
      items: [
        { name: 'Unit Pendidikan', href: '/unit-pendidikan', icon: Building },
        { name: 'Log Aktivitas', href: '/activity-log', icon: Activity },
        { name: 'Pengaturan', href: '/settings', icon: Settings },
      ]
    }
  ];

  if (!user) return <Outlet />;

  return (
    <div className="h-screen bg-slate-50/50 font-sans flex text-slate-800 relative overflow-hidden">
      {/* Background Islamic pattern glassmorphism */}
      <div className="absolute inset-0 z-0 pointer-events-none" style={{
              }}></div>
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-blue-500/5 via-transparent to-indigo-600/10 pointer-events-none"></div>
      
      <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-[#1E3A8A]/15 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-500/15 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '1.5s' }}></div>
      <div className="absolute top-[30%] left-[30%] w-[30%] h-[30%] bg-blue-400/5 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '3s' }}></div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
            onClick={() => setIsSidebarOpen(false)} 
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed lg:relative top-0 h-full w-64 lg:w-20 lg:hover:w-64 bg-[#1E3A8A]/95 flex flex-col z-50 transition-all duration-300 ease-in-out overflow-y-auto overflow-x-hidden no-scrollbar group/sidebar shadow-2xl lg:shadow-none backdrop-blur-2xl border-r border-white/10 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="p-6 lg:p-4 lg:group-hover/sidebar:p-6 flex items-center justify-between transition-all duration-300">
          <div className="flex items-center gap-3 w-max">
             <div className="w-12 h-12 lg:w-10 lg:h-10 shrink-0 bg-white/10 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-sm border border-white/20 transition-all duration-300">
                <BookOpen className="w-6 h-6 lg:w-5 lg:h-5" />
             </div>
             <div className="opacity-100 lg:opacity-0 lg:group-hover/sidebar:opacity-100 transition-opacity duration-300 whitespace-nowrap overflow-hidden">
               <h1 className="font-bold text-sm tracking-wide leading-tight text-white mb-0.5">Yayasan Tanwiriyyah</h1>
               <p className="text-[10px] text-blue-200 uppercase tracking-widest">Management System</p>
             </div>
          </div>
          <button className="lg:hidden text-blue-200 p-1" onClick={() => setIsSidebarOpen(false)}>
            <X className="w-6 h-6"/>
          </button>
        </div>

        <div className="flex-1 px-4 lg:px-2 lg:group-hover/sidebar:px-4 py-2 space-y-6 transition-all duration-300">
          {navGroups.map((group, idx) => (
            <div key={idx}>
              {group.title && (
                <h3 className="px-3 lg:px-0 lg:group-hover/sidebar:px-3 mb-2 text-[11px] font-bold text-blue-300 uppercase tracking-wider opacity-100 lg:opacity-0 lg:group-hover/sidebar:opacity-100 transition-opacity duration-300 whitespace-nowrap overflow-hidden lg:h-0 lg:group-hover/sidebar:h-auto">
                  {group.title}
                </h3>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setIsSidebarOpen(false)}
                      className={`flex items-center gap-3 lg:justify-center lg:group-hover/sidebar:justify-start px-3 lg:px-2 lg:group-hover/sidebar:px-3 py-3 lg:py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                        isActive 
                          ? 'bg-gradient-to-r from-amber-400/20 to-blue-500/10 text-amber-500 font-semibold border border-amber-400/30 shadow-[0_0_15px_rgba(251,191,36,0.15)]' 
                          : 'text-blue-100/70 hover:bg-white/5 hover:text-amber-300 border border-transparent'
                      }`}
                      title={item.name}
                    >
                      <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-amber-400' : 'text-blue-200/50 group-hover:text-amber-400'}`} />
                      <span className="opacity-100 lg:opacity-0 lg:group-hover/sidebar:opacity-100 transition-opacity duration-300 whitespace-nowrap overflow-hidden lg:w-0 lg:group-hover/sidebar:w-auto">
                        {item.name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 lg:p-2 lg:group-hover/sidebar:p-4 mt-auto border-t border-[#1e40af]/50 bg-blue-950/50 transition-all duration-300">
          <div className="flex items-center gap-3 w-max lg:justify-center lg:group-hover/sidebar:justify-start">
            <div className="w-10 h-10 shrink-0 rounded-full bg-[#1e40af] flex items-center justify-center text-amber-400 font-bold uppercase text-sm border border-[#1E3A8A]">
              {userData?.name?.charAt(0) || user.email?.charAt(0) || 'A'}
            </div>
            <div className="opacity-100 lg:opacity-0 lg:group-hover/sidebar:opacity-100 transition-opacity duration-300 lg:w-0 lg:group-hover/sidebar:w-auto overflow-hidden whitespace-nowrap">
              <p className="text-sm font-semibold text-white truncate w-32">{userData?.name || 'Admin Pusat'}</p>
              <p className="text-[11px] text-blue-300 truncate w-32">{user.email}</p>
            </div>
            <button onClick={logout} className="p-2 lg:hidden lg:group-hover/sidebar:block text-blue-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-auto" title="Log Out">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full min-w-0 p-6 lg:p-8 overflow-y-auto relative z-10 backdrop-blur-[2px]">
        <header className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <button className="p-2 -ml-2 text-slate-600 hover:bg-slate-200 rounded-md lg:hidden" onClick={() => setIsSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            <div>
               <h2 className="text-xl font-bold text-[#1E3A8A] hidden md:block">Sistem Manajemen Tanwiriyyah</h2>
               <h2 className="text-xl font-bold text-[#1E3A8A] block md:hidden">SMT</h2>
            </div>
          </div>
          
          <div className="flex-1 max-w-md ml-auto relative" ref={searchRef}>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Cari siswa, staf, atau aset..."
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  
                  if (searchTimeoutRef.current) {
                    clearTimeout(searchTimeoutRef.current);
                  }
                  
                  if (val.trim() === '') {
                    setShowDropdown(false);
                    setSearchResults([]);
                  } else {
                    searchTimeoutRef.current = setTimeout(() => {
                      handleSearch(val);
                    }, 300);
                  }
                }}
                className="block w-full pl-10 pr-3 py-2 border border-slate-200/60 rounded-xl leading-5 bg-white/60 backdrop-blur-md placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm shadow-sm transition-all duration-300"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
                    handleSearch(e.currentTarget.value);
                  }
                }}
              />

              {showDropdown && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-50 max-h-[80vh] overflow-y-auto">
                  <div className="p-3 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl sticky top-0 z-10 backdrop-blur-sm">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Hasil Pencarian</span>
                    <button onClick={() => setShowDropdown(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-200 transition-colors"><X className="w-4 h-4" /></button>
                  </div>
                  {isSearching ? (
                    <div className="p-8 text-center text-sm text-slate-500 flex flex-col items-center justify-center">
                      <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                      Mencari data...
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="p-2 space-y-1">
                      {searchResults.map((res, i) => (
                        <div key={i} onClick={() => { setShowDropdown(false); navigate(res.url); }} className="p-3 hover:bg-blue-50/50 rounded-lg cursor-pointer transition-colors group">
                           <div className="flex justify-between items-start mb-1">
                              <span className="font-semibold text-sm text-slate-800 group-hover:text-blue-700">{res.name}</span>
                              <span className="text-[10px] font-bold px-2 py-0.5 bg-white border border-slate-200 text-slate-600 rounded shadow-sm">{res.type}</span>
                           </div>
                           <p className="text-xs text-slate-500 font-mono">{res.subtitle}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-sm text-slate-500">
                       <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                       Tidak ada hasil ditemukan.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>
        
        <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col">
          {location.pathname !== '/' && (
            <button 
              onClick={() => navigate(-1)}
              className="group flex items-center w-max gap-2 text-sm font-medium text-slate-500 hover:text-blue-600 mb-6 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm group-hover:border-blue-200 group-hover:bg-blue-50 transition-all">
                <ArrowLeft className="w-4 h-4" />
              </div>
              Kembali
            </button>
          )}
          <Outlet />
        </div>
      </main>
    </div>
  );
}
